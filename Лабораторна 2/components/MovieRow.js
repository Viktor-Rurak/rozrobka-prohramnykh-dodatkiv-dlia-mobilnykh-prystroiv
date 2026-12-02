import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import Poster from './Poster';
import { colors } from '../theme';

const TYPE_LABELS = { movie: 'Фільм', series: 'Серіал', episode: 'Епізод', game: 'Гра' };

export default function MovieRow({ movie, onPress }) {
  return (
    <Pressable
      onPress={() => onPress(movie)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Poster uri={movie.Poster} width={60} height={90} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {movie.Title}
        </Text>
        <Text style={styles.meta}>
          {movie.Year} · {TYPE_LABELS[movie.Type] || movie.Type}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.muted} />
    </Pressable>
  );
}

MovieRow.propTypes = {
  movie: PropTypes.shape({
    imdbID: PropTypes.string.isRequired,
    Title: PropTypes.string.isRequired,
    Year: PropTypes.string,
    Type: PropTypes.string,
    Poster: PropTypes.string,
  }).isRequired,
  onPress: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginHorizontal: 16,
    marginVertical: 5,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  pressed: { opacity: 0.7 },
  info: { flex: 1, marginHorizontal: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.muted, fontSize: 13, marginTop: 4 },
});
