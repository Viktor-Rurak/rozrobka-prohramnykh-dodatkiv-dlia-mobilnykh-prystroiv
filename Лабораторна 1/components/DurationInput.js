import { StyleSheet, Text, TextInput, View } from 'react-native';
import PropTypes from 'prop-types';

export default function DurationInput({ label, value, onChange, editable, color }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, { borderColor: color }, !editable && styles.disabled]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(text) => onChange(text.replace(/[^0-9]/g, '').slice(0, 3))}
          keyboardType="number-pad"
          editable={editable}
          maxLength={3}
          selectTextOnFocus
        />
        <Text style={styles.unit}>хв</Text>
      </View>
    </View>
  );
}

DurationInput.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  editable: PropTypes.bool.isRequired,
  color: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  field: { alignItems: 'center', flex: 1 },
  label: { color: '#aaa', fontSize: 13, marginBottom: 6 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  disabled: { opacity: 0.4 },
  input: {
    color: '#fff',
    fontSize: 20,
    minWidth: 44,
    textAlign: 'center',
    paddingVertical: 8,
  },
  unit: { color: '#aaa', fontSize: 14 },
});
