import { StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { formatTime } from '../utils';

export default function TimerDisplay({ secondsLeft, totalSeconds, color, label }) {
  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color }]}>{label}</Text>
      <View style={[styles.circle, { borderColor: color }]}>
        <Text style={styles.time}>{formatTime(secondsLeft)}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${progress * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

TimerDisplay.propTypes = {
  secondsLeft: PropTypes.number.isRequired,
  totalSeconds: PropTypes.number.isRequired,
  color: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', width: '100%' },
  label: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 20,
  },
  circle: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  time: {
    fontSize: 64,
    fontWeight: '200',
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },
  track: {
    marginTop: 28,
    width: '80%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  bar: { height: '100%', borderRadius: 3 },
});
