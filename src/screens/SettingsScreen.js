import Constants from 'expo-constants';
import { Alert, Linking, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../components/ui.js';
import { useProgress } from '../storage.js';
import { colors } from '../theme.js';

// Pas dit aan als je privacybeleid ergens anders staat.
export const PRIVACY_URL = 'https://collinvbeek-ship-it.github.io/spiegelpad/privacy.html';

export default function SettingsScreen({ nav }) {
  const insets = useSafeAreaInsets();
  const { data, setSetting, resetProgress } = useProgress();
  const version = Constants.expoConfig?.version || '1.0.0';

  const confirmReset = () => {
    const doReset = () => resetProgress();
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (globalThis.confirm?.('Alle voortgang wissen?')) doReset();
      return;
    }
    Alert.alert('Voortgang wissen', 'Al je sterren en voortgang worden gewist. Dit kun je niet ongedaan maken.', [
      { text: 'Annuleren', style: 'cancel' },
      { text: 'Wissen', style: 'destructive', onPress: doReset },
    ]);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <Header title="Instellingen" onBack={nav.back} />
      <View style={styles.body}>
        <View style={styles.group}>
          <Row label="Geluid">
            <Switch
              value={data.settings.sound}
              onValueChange={(v) => setSetting('sound', v)}
              trackColor={{ true: colors.accent, false: colors.border }}
              thumbColor="#FFFFFF"
            />
          </Row>
          <View style={styles.sep} />
          <Row label="Trillen">
            <Switch
              value={data.settings.haptics}
              onValueChange={(v) => setSetting('haptics', v)}
              trackColor={{ true: colors.accent, false: colors.border }}
              thumbColor="#FFFFFF"
            />
          </Row>
        </View>

        <View style={styles.group}>
          <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} accessibilityRole="link">
            <Row label="Privacybeleid">
              <Text style={styles.chev}>›</Text>
            </Row>
          </Pressable>
          <View style={styles.sep} />
          <Pressable onPress={confirmReset} accessibilityRole="button">
            <Row label="Voortgang wissen" danger />
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Spiegelpad {version}
          {'\n'}Geen account, geen tracking. Je voortgang staat alleen op dit toestel.
        </Text>
      </View>
    </View>
  );
}

function Row({ label, children, danger }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, danger && { color: colors.danger }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent' },
  body: { padding: 16, gap: 20, maxWidth: 560, width: '100%', alignSelf: 'center' },
  group: { backgroundColor: colors.bgElevated, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  rowLabel: { color: colors.text, fontSize: 16 },
  chev: { color: colors.textDim, fontSize: 24 },
  sep: { height: 1, backgroundColor: colors.border, marginLeft: 18 },
  footer: { color: colors.textFaint, fontSize: 13, textAlign: 'center', lineHeight: 20, marginTop: 8 },
});
