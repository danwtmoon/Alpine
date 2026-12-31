import collections, io, json, re, subprocess, zipfile, gzip
from pathlib import Path

def git(*args):
    return subprocess.check_output(["git", *args])
patterns = {
    "token": rb"(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16}|sk-[A-Za-z0-9_-]{25,})",
    "private-key": rb"-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----",
    "credential-assignment": rb"(?im)^\\s*(?:export\\s+)?(?:EXPO_TOKEN|API_KEY|PASSWORD|SECRET_KEY)\\s*[:=]\\s*['\"]?[A-Za-z0-9_./+-]{16,}",
    "preview-link": rb"(?:exp://u\\.expo\\.dev/update/|qr\\.expo\\.dev/eas-update\\?updateId=)[a-fA-F0-9-]{36}",
    "email": rb"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",
}
counts = collections.Counter()
gaps = collections.Counter()
def scan(data, depth=0):
    if len(data)>32*1024*1024 or depth>3:
        gaps["size-or-depth"]+=1
        return
    for name, pattern in patterns.items():
        counts[name]+=len(re.findall(pattern,data))
    if data.startswith(b"PK\\x03\\x04"):
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                if sum(i.file_size for i in z.infolist())>64*1024*1024:
                    gaps["archive-size"]+=1
                    return
                for i in z.infolist():
                    if not i.is_dir():
                        counts["archive-members"]+=1
                        scan(z.read(i),depth+1)
        except Exception:
            gaps["zip-read"]+=1
    elif data.startswith(b"\\x1f\\x8b"):
        try:
            with gzip.GzipFile(fileobj=io.BytesIO(data)) as g:
                scan(g.read(32*1024*1024+1),depth+1)
        except Exception:
            gaps["gzip-read"]+=1
    elif b"\\0" in data:
        gaps["opaque-binary"]+=1
objects=git("rev-list","--objects","--all").splitlines()
for line in objects:
    oid=line.split(b" ",1)[0].decode("ascii")
    kind=git("cat-file","-t",oid).strip()
    if kind in (b"blob",b"commit",b"tag"):
        counts[kind.decode()]+=1
        if int(git("cat-file","-s",oid))>32*1024*1024:
            gaps["object-size"]+=1
        else:
            scan(git("cat-file",kind.decode(),oid))
lock=json.loads(Path("alpine/package-lock.json").read_text())
licenses=collections.Counter(p.get("license","unspecified") for p in lock["packages"].values())
print("Historical scan counts (matches are candidates, not confirmed leaks):",json.dumps(counts,sort_keys=True))
print("Coverage gaps:",json.dumps(gaps,sort_keys=True))
print("Declared dependency licences:",json.dumps(licenses,sort_keys=True))
if gaps or any(counts[k] for k in ("token","private-key","credential-assignment","preview-link")):
    raise SystemExit(1)
