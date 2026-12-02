import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';

function Button({ title, onPress, color, filled }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { borderColor: color },
        filled && { backgroundColor: color },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, { color: filled ? '#1b1b2f' : color }]}>{title}</Text>
    </Pressable>
  );
}

Button.propTypes = {
  title: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  color: PropTypes.string.isRequired,
  filled: PropTypes.bool,
};

export default function Controls({ isRunning, onToggle, onReset, onSkip, color }) {
  return (
    <View style={styles.row}>
      <Button title="Скинути" onPress={onReset} color="#aaa" />
      <Button title={isRunning ? 'Пауза' : 'Старт'} onPress={onToggle} color={color} filled />
      <Button title="Далі" onPress={onSkip} color="#aaa" />
    </View>
  );
}

Controls.propTypes = {
  isRunning: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  onSkip: PropTypes.func.isRequired,
  color: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 36 },
  button: {
    minWidth: 96,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
  },
  pressed: { opacity: 0.6 },
  text: { fontSize: 16, fontWeight: '700' },
});
