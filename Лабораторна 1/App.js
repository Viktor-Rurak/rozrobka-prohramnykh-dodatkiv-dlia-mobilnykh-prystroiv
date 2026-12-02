import { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import TimerDisplay from './components/TimerDisplay';
import Controls from './components/Controls';
import DurationInput from './components/DurationInput';
import { vibrate } from './utils';

const DEFAULT_WORK_MIN = 25;
const DEFAULT_BREAK_MIN = 5;

const MODES = {
  work: { label: 'Робота', color: '#ff6b6b' },
  break: { label: 'Перерва', color: '#4ecdc4' },
};

// Перетворює введений рядок у секунди (мінімум 1 хвилина)
const toSeconds = (text, fallback) => {
  const minutes = parseInt(text, 10);
  return (Number.isFinite(minutes) && minutes > 0 ? minutes : fallback) * 60;
};

export default function App() {
  const [workInput, setWorkInput] = useState(String(DEFAULT_WORK_MIN));
  const [breakInput, setBreakInput] = useState(String(DEFAULT_BREAK_MIN));
  const [mode, setMode] = useState('work');
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_WORK_MIN * 60);
  const [completed, setCompleted] = useState(0);

  const workSeconds = toSeconds(workInput, DEFAULT_WORK_MIN);
  const breakSeconds = toSeconds(breakInput, DEFAULT_BREAK_MIN);
  const durationFor = useCallback(
    (m) => (m === 'work' ? workSeconds : breakSeconds),
    [workSeconds, breakSeconds]
  );

//mc від останнього пуску
  const endTimeRef = useRef(null);
  const modeRef = useRef(mode);
  const durationRef = useRef(durationFor);
  modeRef.current = mode;
  durationRef.current = durationFor;

  useEffect(() => {
    if (!isRunning) return undefined;

    const tick = () => {
      const remaining = (endTimeRef.current - Date.now()) / 1000;
      if (remaining > 0) {
        setSecondsLeft(remaining);
        return;
      }
      // Фаза закінчилась: сигнал і перемикання на наступну
      vibrate();
      const next = modeRef.current === 'work' ? 'break' : 'work';
      if (modeRef.current === 'work') setCompleted((c) => c + 1);
      const nextDuration = durationRef.current(next);
      endTimeRef.current = Date.now() + nextDuration * 1000;
      modeRef.current = next;
      setMode(next);
      setSecondsLeft(nextDuration);
    };

    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [isRunning]);

  const toggle = () => {
    if (isRunning) {
      setSecondsLeft(Math.max(0, (endTimeRef.current - Date.now()) / 1000));
      setIsRunning(false);
    } else {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
      setIsRunning(true);
    }
  };

  const reset = () => {
    setIsRunning(false);
    setMode('work');
    setSecondsLeft(workSeconds);
    setCompleted(0);
  };

  const skip = () => {
    const next = mode === 'work' ? 'break' : 'work';
    const nextDuration = durationFor(next);
    setMode(next);
    setSecondsLeft(nextDuration);
    endTimeRef.current = Date.now() + nextDuration * 1000;
  };

  // Зміна тривалості (лише коли таймер на паузі) одразу оновлює поточну фазу
  const changeWork = (text) => {
    setWorkInput(text);
    if (mode === 'work') setSecondsLeft(toSeconds(text, DEFAULT_WORK_MIN));
  };
  const changeBreak = (text) => {
    setBreakInput(text);
    if (mode === 'break') setSecondsLeft(toSeconds(text, DEFAULT_BREAK_MIN));
  };

  const { label, color } = MODES[mode];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Pomodoro</Text>

        <TimerDisplay
          secondsLeft={secondsLeft}
          totalSeconds={durationFor(mode)}
          color={color}
          label={label}
        />

        <Controls
          isRunning={isRunning}
          onToggle={toggle}
          onReset={reset}
          onSkip={skip}
          color={color}
        />

        <Text style={styles.counter}>Завершено помодоро: {completed}</Text>

        <View style={styles.settings}>
          <DurationInput
            label="Робота"
            value={workInput}
            onChange={changeWork}
            editable={!isRunning}
            color={MODES.work.color}
          />
          <DurationInput
            label="Перерва"
            value={breakInput}
            onChange={changeBreak}
            editable={!isRunning}
            color={MODES.break.color}
          />
        </View>
        {isRunning && <Text style={styles.hint}>Поставте на паузу, щоб змінити час</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1b1b2f' },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: (StatusBar.currentHeight || 44) + 16,
    paddingBottom: 32,
  },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 28 },
  counter: { color: '#aaa', fontSize: 14, marginTop: 24 },
  settings: { flexDirection: 'row', gap: 16, marginTop: 32, width: '100%', maxWidth: 320 },
  hint: { color: '#777', fontSize: 12, marginTop: 10 },
});
