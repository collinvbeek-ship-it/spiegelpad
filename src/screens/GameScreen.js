import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Arena from '../arena/Arena.js';
import { themeFor, themeForDate } from '../arena/themes.js';
import Board from '../components/Board.js';
import { Burst, NATIVE } from '../components/effects.js';
import IntroCard from '../components/IntroCard.js';
import { Button, Header, Star } from '../components/ui.js';
import { toggle, trace } from '../engine/board.js';
import { getDaily, getLevel, LEVELS_PER_WORLD, starsFor, WORLDS } from '../engine/levels.js';
import { hint as findHint } from '../engine/solver.js';
import { haptic, playSound } from '../feedback.js';
import { isWorldUnlocked, useProgress } from '../storage.js';
import { colors, worldColors } from '../theme.js';

const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

function dailyTitle(dateKey) {
  const [, m, d] = dateKey.split('-');
  return `Dagpuzzel ${Number(d)} ${MONTHS[Number(m) - 1]}`;
}

export default function GameScreen({ params, nav }) {
  const { mode } = params;
  const progress = useProgress();
  const { settings } = progress.data;
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();

  const level = useMemo(
    () => (mode === 'daily' ? getDaily(params.dateKey) : getLevel(params.world, params.level)),
    [mode, params.dateKey, params.world, params.level],
  );

  const [round, setRound] = useState(0); // verhogen = opnieuw beginnen
  const [state, setState] = useState(level.start);
  const [history, setHistory] = useState([]);
  const [moves, setMoves] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [hintIdx, setHintIdx] = useState(null);
  const [won, setWon] = useState(false);
  const [showWin, setShowWin] = useState(false);

  // Nieuw level of opnieuw: alles terugzetten.
  useEffect(() => {
    setState(level.start);
    setHistory([]);
    setMoves(0);
    setUsedHint(false);
    setHintIdx(null);
    setWon(false);
    setShowWin(false);
  }, [level, round]);

  const result = useMemo(() => trace(level, state), [level, state]);
  const litCount = result.lit.filter(Boolean).length;
  const prevLit = useRef(litCount);

  useEffect(() => {
    if (won) return;
    if (result.solved) {
      setWon(true);
      setHintIdx(null);
      playSound('win', settings.sound);
      haptic('success', settings.haptics);
      const stars = starsFor(moves, level.par, usedHint);
      if (mode === 'daily') progress.saveDaily(params.dateKey, stars);
      else progress.saveStars(params.world, params.level, stars);
      const t = setTimeout(() => setShowWin(true), 650);
      return () => clearTimeout(t);
    }
    if (litCount > prevLit.current) playSound('lit', settings.sound);
    prevLit.current = litCount;
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  useEffect(() => {
    prevLit.current = 0;
  }, [level, round]);

  const onToggle = useCallback(
    (i) => {
      if (won) return;
      playSound('tap', settings.sound);
      haptic('light', settings.haptics);
      setHistory((h) => [...h, i]);
      setMoves((n) => n + 1);
      setState((s) => {
        const next = s.slice();
        next[i] = toggle(next[i]);
        return next;
      });
      setHintIdx((h) => (h === i ? null : h));
    },
    [won, settings.sound, settings.haptics],
  );

  const undo = () => {
    if (!history.length || won) return;
    const i = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setMoves((n) => Math.max(0, n - 1));
    setState((s) => {
      const next = s.slice();
      next[i] = toggle(next[i]);
      return next;
    });
    haptic('light', settings.haptics);
  };

  const showHint = () => {
    if (won) return;
    const idx = findHint(level, state);
    setHintIdx(idx);
    setUsedHint(true);
    haptic('medium', settings.haptics);
  };

  const restart = () => {
    haptic('medium', settings.haptics);
    setRound((r) => r + 1);
  };

  // Volgende level bepalen.
  let next = null;
  if (mode === 'level') {
    if (params.level + 1 < LEVELS_PER_WORLD) next = { world: params.world, level: params.level + 1 };
    else if (params.world < WORLDS.length) next = { world: params.world + 1, level: 0 };
  }
  const nextUnlocked =
    next && (next.world === params.world || isWorldUnlocked(progress.data, next.world));

  const goNext = () => {
    if (next && nextUnlocked) nav.replace('game', { mode: 'level', ...next });
    else nav.back();
  };

  const title =
    mode === 'daily' ? dailyTitle(params.dateKey) : `Wereld ${params.world} · Level ${params.level + 1}`;
  const world = mode === 'level' ? WORLDS[params.world - 1] : null;
  const tip = world && world.id > 1 && params.level < 2 ? world.tip : null;

  // Tutorial: de eerste drie levels van wereld 1.
  const tutorial = mode === 'level' && params.world === 1 && params.level <= 2 ? params.level : null;
  const pointerIdx = useMemo(
    () => (tutorial != null && tutorial <= 1 && !won ? findHint(level, state) : null),
    [tutorial, won, level, state],
  );
  let coach = null;
  if (tutorial === 0) {
    coach = moves === 0
      ? 'Het licht komt uit de bron en kaatst op spiegels. Tik op de spiegel die oplicht.'
      : 'Zie je hoe het licht nu een andere kant op gaat?';
  } else if (tutorial === 1) {
    coach = 'Elke tik draait een spiegel een kwartslag. Volg het licht naar het doel.';
  } else if (tutorial === 2) {
    coach = 'Par is het kleinste aantal zetten. Haal je de par, dan krijg je 3 sterren. Lukt het zonder hulp?';
  }

  const [introOpen, setIntroOpen] = useState(
    mode === 'level' && params.world > 1 && params.level === 0 && !progress.data.seenTips[params.world],
  );
  const closeIntro = () => {
    setIntroOpen(false);
    progress.markTipSeen(params.world);
  };
  const accent = worldColors[params.world] || colors.accent;

  const boardWidth = Math.min(winW - 84, winH - insets.top - insets.bottom - 290, 500);
  const theme = mode === 'daily' ? themeForDate(params.dateKey) : themeFor(params.world);
  const [wrap, setWrap] = useState(null);
  const boardRect = useMemo(
    () =>
      wrap
        ? { x: wrap.x + (wrap.width - boardWidth) / 2, y: wrap.y + (wrap.height - boardWidth) / 2, size: boardWidth }
        : null,
    [wrap, boardWidth],
  );
  const finalStars = starsFor(moves, level.par, usedHint);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
      {boardRect ? (
        <Arena width={winW} height={winH} board={boardRect} theme={theme} seed={level.id} id="game" animated />
      ) : null}
      <Header title={title} onBack={nav.back} />

      <View style={styles.stats}>
        <Stat label="Zetten" value={moves} />
        <Stat label="Par" value={level.par} />
        <Stat label="Doelen" value={`${litCount}/${level.targets.length}`} />
      </View>

      <View style={styles.tipBox}>
        {coach ? (
          <View style={[styles.coach, { borderColor: accent + '66' }]}>
            <Text style={[styles.coachLabel, { color: accent }]}>UITLEG {tutorial + 1}/3</Text>
            <Text style={styles.coachText}>{coach}</Text>
          </View>
        ) : tip ? (
          <Text style={[styles.tip, { color: accent }]}>{tip}</Text>
        ) : null}
      </View>

      <View
        style={styles.boardWrap}
        onLayout={(e) => {
          const { x, y, width: w, height: h } = e.nativeEvent.layout;
          setWrap((prev) => (prev && prev.x === x && prev.y === y && prev.width === w && prev.height === h ? prev : { x, y, width: w, height: h }));
        }}
      >
        <Board
          key={`${level.id}-${round}`}
          level={level}
          state={state}
          result={result}
          width={boardWidth}
          onToggle={onToggle}
          hintIdx={hintIdx}
          pointerIdx={pointerIdx}
          disabled={won || introOpen}
          solved={won}
          theme={theme}
        />
      </View>

      <View style={styles.controls}>
        <Button small variant="ghost" label="Ongedaan" onPress={undo} disabled={!history.length || won} style={styles.ctrl} />
        <Button small variant="ghost" label="Hint" onPress={showHint} disabled={won} style={styles.ctrl} />
        <Button small variant="ghost" label="Opnieuw" onPress={restart} style={styles.ctrl} />
      </View>
      {usedHint && !won ? <Text style={styles.hintNote}>Met een hint haal je maximaal 2 sterren.</Text> : null}

      {showWin && (
        <WinOverlay
          stars={finalStars}
          moves={moves}
          par={level.par}
          daily={mode === 'daily'}
          hasNext={!!next && nextUnlocked}
          lockedNext={!!next && !nextUnlocked}
          onNext={goNext}
          onRetry={restart}
          onMenu={nav.back}
          accent={accent}
        />
      )}

      {introOpen && world ? <IntroCard world={world} accent={accent} onClose={closeIntro} /> : null}
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function WinOverlay({ stars, moves, par, daily, hasNext, lockedNext, onNext, onRetry, onMenu, accent }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 7, tension: 70, useNativeDriver: NATIVE }).start();
  }, [anim]);

  const msg =
    stars === 3 ? 'Binnen de par, drie sterren.' : moves <= par ? 'Opgelost met een hint.' : `Lukt het in ${par} zetten?`;

  return (
    <View style={styles.overlay}>
      <Animated.View
        style={[
          styles.winCard,
          { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] },
        ]}
      >
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Burst size={300} color={accent} delay={150} />
          <Text style={styles.winTitle}>{stars === 3 ? 'Perfect!' : 'Opgelost'}</Text>
        </View>
        <View style={{ marginVertical: 16, flexDirection: 'row', gap: 10 }}>
          {[0, 1, 2].map((i) => (
            <PopStar key={i} filled={i < stars} delay={250 + i * 180} />
          ))}
        </View>
        <Text style={styles.winText}>
          {moves} {moves === 1 ? 'zet' : 'zetten'} · par {par}
        </Text>
        <Text style={styles.winSub}>{msg}</Text>
        {lockedNext ? (
          <Text style={styles.winSub}>Haal 20 levels in deze wereld om de volgende te openen.</Text>
        ) : null}

        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 20 }}>
          {daily ? (
            <Button label="Terug naar menu" onPress={onMenu} />
          ) : (
            <Button label={hasNext ? 'Volgende level' : 'Naar overzicht'} onPress={onNext} />
          )}
          <Button variant="ghost" label="Nog een keer" onPress={onRetry} />
        </View>
      </Animated.View>
    </View>
  );
}

function PopStar({ filled, delay }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, delay, friction: 4, tension: 120, useNativeDriver: NATIVE }).start();
  }, [anim, delay]);
  return (
    <Animated.View
      style={{
        opacity: anim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
        transform: [
          { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
          { rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '0deg'] }) },
        ],
      }}
    >
      <Star filled={filled} size={46} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent' },
  stats: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 28,
    marginTop: 4,
    alignSelf: 'center',
    backgroundColor: 'rgba(6,9,17,0.55)',
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  stat: { alignItems: 'center', minWidth: 56 },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  statLabel: { color: colors.textDim, fontSize: 12, marginTop: 2, letterSpacing: 1, textTransform: 'uppercase' },
  tipBox: { minHeight: 64, justifyContent: 'center', paddingHorizontal: 16, alignItems: 'center' },
  coach: {
    backgroundColor: 'rgba(15,22,38,0.92)',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: 520,
    alignSelf: 'stretch',
  },
  coachLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginBottom: 3 },
  coachText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  tip: { color: colors.accent, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  boardWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  controls: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  ctrl: { flex: 1, maxWidth: 140 },
  hintNote: { color: colors.textFaint, fontSize: 12, textAlign: 'center', marginTop: 8 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4,7,14,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  winCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.bgElevated,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    alignItems: 'center',
  },
  winTitle: { color: colors.text, fontSize: 28, fontWeight: '800' },
  winText: { color: colors.text, fontSize: 17, fontWeight: '600' },
  winSub: { color: colors.textDim, fontSize: 14, marginTop: 6, textAlign: 'center' },
});
