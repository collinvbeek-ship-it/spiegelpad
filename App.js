import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Background from './src/components/Background.js';
import { preloadSounds } from './src/feedback.js';
import GameScreen from './src/screens/GameScreen.js';
import HomeScreen from './src/screens/HomeScreen.js';
import LevelsScreen from './src/screens/LevelsScreen.js';
import SettingsScreen from './src/screens/SettingsScreen.js';
import WorldsScreen from './src/screens/WorldsScreen.js';
import { ProgressProvider, useProgress } from './src/storage.js';
import { colors, worldColors } from './src/theme.js';

const SCREENS = {
  home: HomeScreen,
  worlds: WorldsScreen,
  levels: LevelsScreen,
  game: GameScreen,
  settings: SettingsScreen,
};

// Simpele stack-navigatie: vijf schermen hebben geen router nodig.
function Navigator() {
  const { loaded } = useProgress();
  const [stack, setStack] = useState([{ name: 'home', params: {} }]);

  const nav = useMemo(
    () => ({
      push: (name, params = {}) => setStack((s) => [...s, { name, params }]),
      replace: (name, params = {}) => setStack((s) => [...s.slice(0, -1), { name, params }]),
      back: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
    }),
    [],
  );

  const onHardwareBack = useCallback(() => {
    if (stack.length > 1) {
      nav.back();
      return true;
    }
    return false;
  }, [stack.length, nav]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', onHardwareBack);
    return () => sub.remove();
  }, [onHardwareBack]);

  if (!loaded) return <View style={styles.root} />;

  const top = stack[stack.length - 1];
  const Screen = SCREENS[top.name];
  const tint = worldColors[top.params.world] || colors.accent;
  return (
    <>
      <Background tint={tint} />
      <Screen key={`${stack.length}-${top.name}-${JSON.stringify(top.params)}`} params={top.params} nav={nav} />
    </>
  );
}

export default function App() {
  useEffect(() => {
    preloadSounds();
  }, []);

  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <View style={styles.root}>
          <StatusBar style="light" />
          <Navigator />
        </View>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
});
