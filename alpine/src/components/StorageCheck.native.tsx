import { useState } from 'react';
import { Button, Text } from 'react-native';
import { checkStorage } from '@/storage/acceptance';
import { openDatabase } from '@/storage/database';
import { resortPack } from '@/maps/resort';
import { Panel } from './Panel';
import { screenText } from './Screen';

export default function StorageCheck() {
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try {
      const code = await checkStorage(await openDatabase(), resortPack.resort.id);
      setResult('Storage checks passed · Map code ' + code);
    } catch {
      setResult('Storage check failed. Do not clear app data.');
    } finally {
      setBusy(false);
    }
  }
  return <Panel>
    <Button title={busy ? 'Checking…' : 'Check local storage'} disabled={busy} onPress={run} />
    {result && <Text accessibilityLiveRegion="polite" style={screenText.body}>{result}</Text>}
  </Panel>;
}
