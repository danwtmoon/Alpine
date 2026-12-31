import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { createMapPage } from './mapPage';
import type { ResortPack } from './types';

export default function MapView({ pack }: { pack: ResortPack }) {
  const html = useMemo(() => createMapPage(pack), [pack]);
  return <View style={styles.frame}>
    <iframe title="Interactive resort map" srcDoc={html} sandbox="allow-scripts allow-same-origin" style={{ width:'100%',height:'100%',border:0,background:'#172831',display:'block' }} />
  </View>;
}
const styles=StyleSheet.create({frame:{flex:1,borderRadius:16,overflow:'hidden',backgroundColor:'#172831'}});
