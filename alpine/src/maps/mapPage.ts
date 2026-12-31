import { runtime } from './generated/runtime';
import { difficultyColors, type ResortPack } from './types';

// All values, including untrusted OSM names, are serialized as data; no external code, fonts or tiles.
function scriptData(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function createMapPage(pack: ResortPack) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; worker-src blob:; child-src blob:; img-src data: blob:; connect-src blob: data:; font-src data:; base-uri 'none'; form-action 'none'">
<style>${runtime.css}</style><style>
:root {color-scheme:dark; font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif; color:#f4f8fa; background:#10202a; font-size:14px}
*{box-sizing:border-box} html, body {margin:0;width:100%;height:100%;overflow:hidden} button,input{font:inherit;color:inherit}
#map{position:absolute;inset:0;background:#142630} .maplibregl-ctrl-logo{display:none!important} .maplibregl-ctrl-scale{background:#14212be8;color:#e9f0f4;border-color:#b8cad5;font-size:10px}
#tools{position:absolute;top:12px;left:12px;right:12px;z-index:3;display:flex;flex-direction:column;gap:7px;pointer-events:none}
#search-wrap,#layers,#results{pointer-events:auto} #search-wrap{display:flex;align-items:center;gap:8px;background:#0c151eee;border:1px solid #42545e;border-radius:12px;padding:0 10px;box-shadow:0 4px 18px #0005}
#search-wrap svg{width:19px;flex:none;stroke:#7ce4c6} #search{width:100%;background:transparent;border:0;outline:none;min-height:44px;font-size:16px;min-width:0}
#search::placeholder{color:#a8bac7} #clear-search{border:0;background:transparent;font-size:20px;min-width:32px;min-height:44px;visibility:hidden}
#layers{display:flex;gap:6px;align-items:center;max-width:100%;overflow-x:auto;scrollbar-width:none} .chip{background:#0c151ef2;border:1px solid #42545e;min-height:42px;border-radius:9px;padding:0 12px;font-weight:650;white-space:nowrap;font-size:13px}
.chip[aria-pressed=true]{background:#7ce4c6;color:#10231f;border-color:#7ce4c6}
#results{background:#101d27;border:1px solid #42545e;border-radius:12px;overflow:auto;max-height:220px;box-shadow:0 8px 30px #0008}
.result{display:block;text-align:left;width:100%;background:transparent;border:0;border-bottom:1px solid #283a45;padding:10px 12px;min-height:48px}
.result:last-child{border-bottom:0}.result span{display:block;color:#a8bac7;font-size:12px;margin-top:3px}
#empty-results{margin:12px;color:#b6c5cf}
#zoom{position:absolute;right:12px;top:118px;display:flex;flex-direction:column;gap:6px;z-index:2}
#zoom button{width:44px;height:44px;background:#0c151eed;border:1px solid #42545e;border-radius:10px;font-size:24px;display:grid;place-items:center}
#zoom button:last-child{margin-top:3px;font-size:20px}
#bottom{position:absolute;bottom:12px;left:12px;right:12px;z-index:2;pointer-events:none;display:flex;flex-direction:column;gap:7px}
#legend,#detail{pointer-events:auto;background:#0c151ef0;border:1px solid #42545e;border-radius:12px;box-shadow:0 4px 18px #0004}
#legend{padding:9px 10px;align-self:flex-end;display:flex;flex-wrap:wrap;justify-content:center;gap:7px 10px;max-width:100%;font-size:11px;color:#d6e1e9}
.key{display:flex;align-items:center;gap:4px;white-space:nowrap}.line{width:16px;height:3px;border-radius:3px}.dash{border-top:2px dashed #edc67b;width:16px;height:0}.dot{width:7px;height:7px;background:#7ce4c6;border-radius:100%}.black{background:#12181e!important;border:1px solid #e7ecf3;height:5px}
#detail{padding:12px 14px;} #detail-title{font-size:20px;font-weight:750;line-height:1.2;margin:0;max-width:88%;overflow-wrap:anywhere}
#detail-kind{font-size:12px;font-weight:700;color:#7ce4c6;margin-bottom:4px;text-transform:uppercase;letter-spacing:.06em}
#detail-info{color:#d7e1e7;font-size:13px;margin:7px 0 0;line-height:1.4}
#detail-warning{color:#f3cd8b;margin:6px 0 0;font-size:12px;line-height:1.4}
#detail-close{float:right;width:36px;height:36px;margin-top:-6px;border:0;background:transparent;font-size:23px;color:#c4d2dc}
#status{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#d7e1e7;z-index:5;pointer-events:none;background:#142630}
#status.failed{pointer-events:auto} #status button{background:#7ce4c6;color:#10231f;border:0;border-radius:8px;padding:12px 20px;margin:12px auto 0;font-weight:700}
[hidden]{display:none!important}
@media(max-width:340px){.chip{padding:0 9px;font-size:12px}#legend{font-size:10px;gap:5px 8px}#tools,#bottom{left:8px;right:8px}#zoom{right:8px}}
</style></head>
<body>
<div id="map" aria-label="Interactive geographic piste and lift map"></div>
<div id="tools">
  <div id="search-wrap"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="search" type="search" autocomplete="off" placeholder="Find a piste, lift or place" aria-label="Find a piste, lift or place"><button id="clear-search" aria-label="Clear search">×</button></div>
  <div id="layers" role="group" aria-label="Map layers">
    <button class="chip" data-layer="all" aria-pressed="true">All</button><button class="chip" data-layer="piste" aria-pressed="false">Pistes</button><button class="chip" data-layer="lift" aria-pressed="false">Lifts</button><button class="chip" data-layer="marker" aria-pressed="false">Places</button>
  </div>
  <div id="results" hidden aria-label="Search results"></div>
</div>
<div id="zoom" role="group" aria-label="Map zoom">
  <button id="zoom-in" aria-label="Zoom in">+</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="reset" aria-label="Reset resort view">⌂</button>
</div>
<div id="bottom">
  <section id="detail" hidden aria-live="polite"><button id="detail-close" aria-label="Close feature details">×</button><div id="detail-kind"></div><h2 id="detail-title"></h2><p id="detail-info"></p><p id="detail-warning"></p></section>
  <div id="legend" aria-label="Piste difficulty legend">
    <span class="key"><i class="line" style="background:#39D98A"></i>Green</span><span class="key"><i class="line" style="background:#4BA7FF"></i>Blue</span><span class="key"><i class="line" style="background:#FF6868"></i>Red</span><span class="key"><i class="line black"></i>Black</span><span class="key"><i class="line" style="background:#C9A9FF"></i>Expert</span><span class="key"><i class="line" style="background:#FFB86F"></i>Freeride</span><span class="key"><i class="line" style="background:#9CA9B6"></i>Unknown</span><span class="key"><i class="dash"></i>Lift</span><span class="key"><i class="dot"></i>Place</span>
  </div>
</div>
<div id="status" role="status">Loading the bundled resort map…</div>
<script type="module">
const pack = ${scriptData(pack)};
const libs = ${scriptData({js:runtime.js,worker:runtime.worker})};
const palette = ${scriptData(difficultyColors)};
const status = document.getElementById('status');
const $ = id => document.getElementById(id);
const features=pack.geojson.features;
const selectable=features.filter(f=>['piste','lift','marker'].includes(f.properties.kind));
const lookup=new Map(selectable.map(f=>[f.properties.id,f]));
const empty={type:'FeatureCollection',features:[]};
const labels={novice:'Green · beginner',easy:'Blue · easy',intermediate:'Red · intermediate',advanced:'Black · advanced',expert:'Expert · verify locally',extreme:'Extreme · verify locally',freeride:'Freeride · not a marked route guarantee',unknown:'Difficulty not recorded',cable_car:'Cable car',gondola:'Gondola',chair_lift:'Chairlift',mixed_lift:'Mixed lift',drag_lift:'Drag lift','t-bar':'T-bar','j-bar':'J-bar',platter:'Platter',rope_tow:'Rope tow',magic_carpet:'Magic carpet',funicular:'Funicular',station:'Lift station',restaurant:'Restaurant',cafe:'Café',fast_food:'Food',toilets:'Toilets',shelter:'Shelter',first_aid:'First aid marker',parking:'Parking',hospital:'Hospital',clinic:'Clinic',pharmacy:'Pharmacy',alpine_hut:'Alpine hut',information:'Information',viewpoint:'Viewpoint',village:'Settlement',peak:'Summit'};
const title = f=>f.properties.name || (f.properties.kind==='piste'?'Unnamed piste':f.properties.kind==='lift'?'Unnamed lift':labels[f.properties.subtype] || 'Mapped place');
const subtitle=f=>labels[f.properties.subtype] || 'Unclassified';
const matchColor=['match',['get','subtype'],...Object.entries(palette).flat(),'#9CA9B6'];
const kindFilter=k=>['==',['get','kind'],k];
const typeFilter=(k,s)=>['all',kindFilter(k),['==',['get','subtype'],s]];
const textFilter=k=>['all',kindFilter(k),['!=',['get','name'],'']];
let map, layer='all', active=null;
function fail(err) {
  console.error(err); status.classList.add('failed'); status.hidden=false;
  status.textContent='The map renderer could not start on this device.';
  const retry=document.createElement('button');retry.textContent='Retry map';retry.onclick=()=>location.reload();status.append(document.createElement('br'),retry);
}
window.addEventListener('error',e=>{ if(!map) fail(e.error||e.message); });
window.addEventListener('unhandledrejection',e=>{ if(!map) fail(e.reason); });
try {
  const codeUrl=URL.createObjectURL(new Blob([libs.js],{type:'text/javascript'}));
  const workerUrl=URL.createObjectURL(new Blob([libs.worker],{type:'text/javascript'}));
  const ml=await import(codeUrl);
  ml.setWorkerUrl(workerUrl);
  ml.setWorkerCount(1);
  const style={version:8,sources:{resort:{type:'geojson',data:pack.geojson,attribution:'© OpenStreetMap contributors (ODbL)'},selected:{type:'geojson',data:empty}},layers:[
    {id:'background',type:'background',paint:{'background-color':'#172831'}},
    {id:'forest',source:'resort',type:'fill',filter:typeFilter('area','wood'),paint:{'fill-color':'#213d36','fill-opacity':0.83}},
    {id:'ice',source:'resort',type:'fill',filter:typeFilter('area','glacier'),paint:{'fill-color':'#516675','fill-opacity':0.63}},
    {id:'water',source:'resort',type:'fill',filter:typeFilter('area','water'),paint:{'fill-color':'#19455f','fill-outline-color':'#3b6a85'}},
    {id:'streams',source:'resort',type:'line',filter:typeFilter('context','waterway'),paint:{'line-color':'#3e6d83','line-width':['interpolate',['linear'],['zoom'],10,.45,15,1.4],'line-opacity':0.65}},
    {id:'roads',source:'resort',type:'line',filter:typeFilter('context','road'),paint:{'line-color':'#5f6970','line-width':['interpolate',['linear'],['zoom'],10,.65,15,2.2],'line-opacity':0.6}},
    {id:'piste-shadow',source:'resort',type:'line',filter:kindFilter('piste'),layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':['case',['==',['get','subtype'],'advanced'],'#e7ecf3','#111b21'],'line-width':['interpolate',['linear'],['zoom'],10,3.1,14,6,17,9]}},
    {id:'piste',source:'resort',type:'line',filter:kindFilter('piste'),layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':['case',['==',['get','subtype'],'advanced'],'#12181e',matchColor],'line-width':['interpolate',['linear'],['zoom'],10,1.65,14,3.8,17,6.5]}},
    {id:'lift',source:'resort',type:'line',filter:kindFilter('lift'),paint:{'line-color':'#edc67b','line-width':['interpolate',['linear'],['zoom'],10,1.5,14,3.4,17,5],'line-dasharray':[2,1.6]}},
    {id:'place-major',source:'resort',type:'circle',filter:['all',kindFilter('marker'),['in',['get','subtype'],['literal',['village','station','peak']]]],paint:{'circle-radius':['interpolate',['linear'],['zoom'],10,2,14,5.5],'circle-color':['match',['get','subtype'],'peak','#a6b8c9','station','#edc67b','#7ce4c6'],'circle-stroke-color':'#101b22','circle-stroke-width':1}},
    {id:'place',source:'resort',type:'circle',minzoom:12.3,filter:['all',kindFilter('marker'),['!',['in',['get','subtype'],['literal',['village','station','peak']]]]],paint:{'circle-radius':4,'circle-color':'#7ce4c6','circle-stroke-color':'#101b22','circle-stroke-width':1.2}},
    {id:'village-label',source:'resort',type:'symbol',filter:['all',typeFilter('marker','village'),['!=',['get','name'],'']],layout:{'text-field':['get','name'],'text-font':['Arial Bold'],'text-size':['interpolate',['linear'],['zoom'],10,12,14,16],'text-offset':[0,-1],'text-anchor':'bottom','text-padding':3},paint:{'text-color':'#f4f8fa','text-halo-color':'#15252f','text-halo-width':2}},
    {id:'peak-label',source:'resort',type:'symbol',minzoom:11.5,filter:['all',typeFilter('marker','peak'),['!=',['get','name'],'']],layout:{'text-field':['get','name'],'text-font':['Arial'],'text-size':10,'text-anchor':'top','text-offset':[0,.7]},paint:{'text-color':'#a6b8c9','text-halo-color':'#15252f','text-halo-width':1.2}},
    {id:'piste-label',source:'resort',type:'symbol',minzoom:12.6,filter:textFilter('piste'),layout:{'symbol-placement':'line','text-field':['get','name'],'text-font':['Arial Bold'],'text-size':11,'symbol-spacing':220,'text-padding':4},paint:{'text-color':matchColor,'text-halo-color':'#111c24','text-halo-width':1.6}},
    {id:'lift-label',source:'resort',type:'symbol',minzoom:12.5,filter:textFilter('lift'),layout:{'symbol-placement':'line','text-field':['get','name'],'text-font':['Arial'],'text-size':10,'symbol-spacing':240,'text-padding':4},paint:{'text-color':'#f0d39a','text-halo-color':'#111c24','text-halo-width':1.5}},
    {id:'place-label',source:'resort',type:'symbol',minzoom:14,filter:['all',kindFilter('marker'),['!=',['get','name'],''],['!',['in',['get','subtype'],['literal',['village','peak']]]]],layout:{'text-field':['get','name'],'text-font':['Arial'],'text-size':11,'text-offset':[0,0.8],'text-anchor':'top','text-padding':3},paint:{'text-color':'#dbe9e7','text-halo-color':'#14232d','text-halo-width':1.4}},
    {id:'selected-outline',source:'selected',type:'line',filter:['!=',['geometry-type'],'Point'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#111b21','line-width':10}},
    {id:'selected-line',source:'selected',type:'line',filter:['!=',['geometry-type'],'Point'],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#7ce4c6','line-width':5}},
    {id:'selected-point',source:'selected',type:'circle',filter:['==',['geometry-type'],'Point'],paint:{'circle-radius':9,'circle-color':'#7ce4c6','circle-stroke-color':'#fff','circle-stroke-width':2}}
  ]};
  map=new ml.Map({container:'map',style,center:[6.95,45.455],zoom:11,minZoom:10,maxZoom:18,maxBounds:[[pack.resort.bounds[0]-.025,pack.resort.bounds[1]-.025],[pack.resort.bounds[2]+.025,pack.resort.bounds[3]+.025]],attributionControl:false,dragRotate:false,pitchWithRotate:false,keyboard:true,fadeDuration:0,refreshExpiredTiles:false,renderWorldCopies:false,cooperativeGestures:false});
  map.addControl(new ml.ScaleControl({maxWidth:90,unit:'metric'}),'bottom-left');
  map.touchZoomRotate.disableRotation();
  const bounds=pack.resort.viewBounds;
  const fit=()=>{map.fitBounds([[bounds[0],bounds[1]],[bounds[2],bounds[3]]],{padding:{top:118,right:24,bottom:88,left:24},duration:0});};
  function visibility() {
    for(const [key,ids] of Object.entries({piste:['piste','piste-shadow','piste-label'],lift:['lift','lift-label'],marker:['place','place-major','place-label','village-label','peak-label']})){
      for(const id of ids)map.setLayoutProperty(id,'visibility',layer==='all'||layer===key?'visible':'none');
    }
  }
  function clearSelection() {
    active=null;map.getSource('selected').setData(empty);$('detail').hidden=true;
  }
  function select(f,focus=false){
    if(!f)return;
    active=f;
    map.getSource('selected').setData({type:'FeatureCollection',features:[f]});
    const p=f.properties;
    $('detail-kind').textContent=p.kind==='piste'?'Piste':p.kind==='lift'?'Ski lift':'Resort marker';
    $('detail-title').textContent=title(f);
    const parts=[subtitle(f)];
    if(Number.isFinite(p.lengthM))parts.push('Mapped segment ≈ '+(p.lengthM>=1000?(p.lengthM/1000).toFixed(1)+' km':Math.round(p.lengthM/10)*10+' m'));
    if(Number.isFinite(p.elevationM))parts.push('Mapped elevation '+p.elevationM+' m');
    if(p.grooming)parts.push('Grooming: '+p.grooming.replaceAll('_',' '));
    if(p.approximate)parts.push('Approximate marker position');
    $('detail-info').textContent=parts.join('  ·  ');
    $('detail-warning').textContent= p.kind==='piste'||p.kind==='lift'?'Live opening status unknown. Follow resort signs.':'Mapped information only · availability unverified.';
    $('detail').hidden=false;
    if(focus){
      let pts=f.geometry.type==='Point'?[f.geometry.coordinates]:f.geometry.type==='LineString'?f.geometry.coordinates:f.geometry.coordinates.flat();
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      if(f.geometry.type==='Point')map.jumpTo({center:pts[0],zoom:Math.max(map.getZoom(),15)});
      else map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{padding:{top:130,right:40,bottom:185,left:30},maxZoom:15.5,duration:0});
    }
  }
  function search(){
    const value=$('search').value.trim().toLocaleLowerCase();
    $('clear-search').style.visibility=value?'visible':'hidden';$('results').replaceChildren();
    if(!value){$('results').hidden=true;return;}
    const list=selectable.filter(f=>(layer==='all'||f.properties.kind===layer)&&(title(f)+' '+subtitle(f)+' '+(f.properties.reference||'')).toLocaleLowerCase().includes(value))
      .sort((a,b)=>Number(!title(a).toLocaleLowerCase().startsWith(value))-Number(!title(b).toLocaleLowerCase().startsWith(value))||title(a).localeCompare(title(b)));
    const unique=new Set();
    for(const f of list){
      const key=f.properties.kind+'|'+title(f)+'|'+f.properties.subtype;
      if(unique.has(key))continue;
      unique.add(key);
      const button=document.createElement('button');button.className='result';button.textContent=title(f);
      const sub=document.createElement('span');sub.textContent=subtitle(f)+(f.properties.kind==='piste'?' · mapped segment':'');button.append(sub);
      button.onclick=()=>{$('search').value='';search();$('search').blur();select(f,true);};
      $('results').append(button);if(unique.size>=12)break;
    }
    if(!unique.size){const msg=document.createElement('p');msg.id='empty-results';msg.textContent='No matching mapped features in this layer.';$('results').append(msg)}
    $('results').hidden=false;
  }
  let loaded=false;
  const timeout=setTimeout(()=>{if(!loaded)fail('Map loading timed out');},20000);
  map.on('error',e=>{console.warn('MapLibre:',e.error?.message||e.message);});
  map.on('load',()=>{
    clearTimeout(timeout);loaded=true;fit();status.hidden=true;
    document.documentElement.dataset.mapReady='true';
    const clickable=['selected-point','place','place-major','piste','lift','selected-line'];
    map.on('click',e=>{
      const visible=clickable.filter(id=>map.getLayer(id)&&map.getLayoutProperty(id,'visibility')!=='none');
      const pad=10;
      const hits=map.queryRenderedFeatures([[e.point.x-pad,e.point.y-pad],[e.point.x+pad,e.point.y+pad]],{layers:visible});
      const found=hits.map(h=>lookup.get(h.properties.id)).find(Boolean);
      if(found)select(found);else clearSelection();
    });
    $('zoom-in').onclick=()=>map.jumpTo({zoom:Math.min(18,map.getZoom()+1)});
    $('zoom-out').onclick=()=>map.jumpTo({zoom:Math.max(10,map.getZoom()-1)});
    $('reset').onclick=()=>{clearSelection();fit()};
    $('detail-close').onclick=clearSelection;
    document.querySelectorAll('[data-layer]').forEach(btn=>btn.onclick=()=>{
      layer=btn.dataset.layer;document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      clearSelection();visibility();search();
    });
    $('search').addEventListener('input',search);
    $('clear-search').onclick=()=>{$('search').value='';search();$('search').focus();};
    $('search').addEventListener('keydown',e=>{if(e.key==='Escape'){$('search').value='';search();$('search').blur();}});
  });
}catch(err){fail(err)}
</script>
</body></html>`;
}
