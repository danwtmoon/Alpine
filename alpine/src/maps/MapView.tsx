import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { createMapPage } from './mapPage';
import type { ResortPack } from './types';

export default function MapView({ pack }: { pack: ResortPack }) {
  const html = useMemo(() => createMapPage(pack), [pack]);
  return <View style={styles.frame}>
    <WebView
      source={{ html, baseUrl: 'https://alpine.local/' }}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={request => request.url === 'about:blank' || request.url === 'https://alpine.local/' || request.url.startsWith('data:text/html')}
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      domStorageEnabled={false}
      setSupportMultipleWindows={false}
      allowFileAccess={false}
      showsVerticalScrollIndicator={false}
      style={styles.webview}
      accessibilityLabel="Interactive Tignes–Val d’Isère resort map"
    />
  </View>;
}
const styles=StyleSheet.create({frame:{flex:1,borderRadius:16,overflow:'hidden',backgroundColor:'#172831'},webview:{flex:1,backgroundColor:'#172831'}});
