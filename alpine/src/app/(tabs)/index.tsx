import Feather from '@expo/vector-icons/Feather';
import { Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView from '@/maps/MapView';
import { useOffline } from '@/components/OfflineProvider';
import { hasResortData, resortPack as bundled } from '@/maps/resort';
import { colors, spacing, radii } from '@/theme/tokens';

export default function MapScreen() {
  const { state, retry } = useOffline();
  const resortPack = state.status === 'ready' ? state.pack : bundled;
  const badge = state.status === 'ready' ? 'OFFLINE MAP' : 'BUNDLED MAP';
  const { height }=useWindowDimensions();
  const compact=height<760;
  const timestamp=resortPack.source.timestamp;
  const date=timestamp ? new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(timestamp)) : 'Not imported';
  return <SafeAreaView edges={['top','left','right']} style={styles.safe}>
    <View style={[styles.page,compact&&styles.compact]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.brand} accessibilityLabel="Alpine">ALPINE</Text>
          <View style={styles.badge}><Feather name={hasResortData?'database':'alert-circle'} color={hasResortData?colors.accent:colors.notice} size={13}/><Text style={styles.badgeText}>{hasResortData?badge:'DATA MISSING'}</Text></View>
        </View>
        <Text accessibilityRole="header" style={styles.resort}>{resortPack.resort.name}</Text>
        <Text style={styles.region}>{resortPack.resort.region} · Resort map</Text>
        {state.status === 'loading' && <Text style={styles.region}>Checking local storage…</Text>}
        {state.status === 'unsupported' && <Text style={styles.region}>Map preview · Session storage unavailable</Text>}
        {state.status === 'error' && (
          <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
            <Text style={styles.warning}>Local storage unavailable. Tap to retry.</Text>
          </Pressable>
        )}
        {state.status === 'ready' && state.session && (
          <Text style={styles.warning}>Recovered {state.session.state} session · Tracking is off</Text>
        )}
      </View>
      {hasResortData ? <MapView pack={resortPack}/> : <View style={styles.unavailable}>
        <Feather name="map" size={40} color={colors.muted}/>
        <Text accessibilityRole="header" style={styles.unavailableTitle}>Resort data unavailable</Text>
        <Text style={styles.notice}>The actual resort extract has not been imported. No sample map is shown.</Text>
      </View>}
      <View style={styles.footer}>
        <View style={styles.creditRow}>
          <Pressable accessibilityRole="link" accessibilityLabel="OpenStreetMap data copyright and licence" onPress={()=>Linking.openURL(resortPack.source.licenseUrl).catch(()=>{})}><Text style={styles.credit}>© OpenStreetMap contributors · ODbL</Text></Pressable>
          <Text style={styles.updated}>{date}</Text>
        </View>
        <Text style={styles.warning}>Mapping may be incomplete · live opening status unknown.</Text>
      </View>
    </View>
  </SafeAreaView>;
}

const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:colors.background},
  page:{flex:1,width:'100%',maxWidth:700,alignSelf:'center',paddingHorizontal:spacing.md,paddingTop:spacing.sm,paddingBottom:spacing.xs,gap:spacing.sm},
  compact:{paddingTop:spacing.xs,gap:spacing.xs},
  retry:{minHeight:44,justifyContent:'center'},
  header:{gap:2,paddingHorizontal:spacing.xs},
  titleRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
  brand:{color:colors.accent,fontSize:12,fontWeight:'800',letterSpacing:3},
  badge:{flexDirection:'row',alignItems:'center',gap:5,backgroundColor:colors.surface,paddingHorizontal:8,paddingVertical:5,borderRadius:radii.sm},
  badgeText:{fontSize:10,color:colors.muted,fontWeight:'700',letterSpacing:.45},
  resort:{color:colors.text,fontSize:25,fontWeight:'800',letterSpacing:-.6},
  region:{color:colors.muted,fontSize:12},
  footer:{paddingHorizontal:2,gap:3},
  creditRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:2},
  credit:{color:colors.muted,fontSize:10,textDecorationLine:'underline'},
  updated:{color:colors.muted,fontSize:10},
  warning:{color:colors.notice,fontSize:11,lineHeight:14},
  unavailable:{flex:1,justifyContent:'center',alignItems:'center',gap:spacing.md,backgroundColor:colors.surface,borderRadius:radii.md,padding:spacing.lg},
  unavailableTitle:{color:colors.text,fontSize:20,fontWeight:'700'},
  notice:{fontSize:14,color:colors.muted,textAlign:'center',lineHeight:21},
});
