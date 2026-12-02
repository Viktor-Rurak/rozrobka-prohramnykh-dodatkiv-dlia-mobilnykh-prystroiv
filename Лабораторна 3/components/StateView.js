import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import { colors } from '../theme';

// Універсальний екран стану: завантаження, помилка (з кнопкою "Повторити") або порожній список
export default function StateView({
  loading = false,
  icon = 'information-circle-outline',
  message = '',
  onRetry = null,
}) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={52} color={colors.muted} />
      <Text style={styles.message}>{message}</Text>
      {onRetry && (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>Повторити</Text>
        </Pressable>
      )}
    </View>
  );
}

StateView.propTypes = {
  loading: PropTypes.bool,
  icon: PropTypes.string,
  message: PropTypes.string,
  onRetry: PropTypes.func,
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, minHeight: 300 },
  message: { color: colors.muted, fontSize: 15, textAlign: 'center', marginTop: 12 },
  button: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.primary,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
});
