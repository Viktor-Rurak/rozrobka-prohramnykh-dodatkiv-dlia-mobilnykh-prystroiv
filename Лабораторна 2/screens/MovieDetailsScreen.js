import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import Poster from '../components/Poster';
import { getMovieDetails } from '../api';
import { colors } from '../theme';

// Рядок "Назва поля: значення"; не показується, якщо даних немає
function InfoRow({ label, value }) {
  if (!value || value === 'N/A') return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

InfoRow.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string };

export default function MovieDetailsScreen({ route }) {
  const { imdbID } = route.params;
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true; // щоб не оновлювати стан, якщо користувач уже пішов з екрана
    getMovieDetails(imdbID)
      .then((data) => active && setMovie(data))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [imdbID]);

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.muted} />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }
  if (!movie) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const hasRating = movie.imdbRating && movie.imdbRating !== 'N/A';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Poster uri={movie.Poster} width={130} height={195} />
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{movie.Title}</Text>
          <Text style={styles.meta}>
            {[movie.Year, movie.Rated, movie.Runtime].filter((v) => v && v !== 'N/A').join(' · ')}
          </Text>
          {hasRating && (
            <View style={styles.rating}>
              <Ionicons name="star" size={18} color={colors.accent} />
              <Text style={styles.ratingValue}>{movie.imdbRating}</Text>
              <Text style={styles.ratingMax}>/10</Text>
            </View>
          )}
          {movie.Genre && movie.Genre !== 'N/A' && (
            <View style={styles.genres}>
              {movie.Genre.split(', ').map((g) => (
                <Text key={g} style={styles.genre}>
                  {g}
                </Text>
              ))}
            </View>
          )}
        </View>
      </View>

      {movie.Plot && movie.Plot !== 'N/A' && (
        <>
          <Text style={styles.section}>Сюжет</Text>
          <Text style={styles.plot}>{movie.Plot}</Text>
        </>
      )}

      <Text style={styles.section}>Інформація</Text>
      <InfoRow label="Режисер" value={movie.Director} />
      <InfoRow label="Сценарій" value={movie.Writer} />
      <InfoRow label="Актори" value={movie.Actors} />
      <InfoRow label="Прем'єра" value={movie.Released} />
      <InfoRow label="Країна" value={movie.Country} />
      <InfoRow label="Мова" value={movie.Language} />
      <InfoRow label="Нагороди" value={movie.Awards} />
      <InfoRow label="Касові збори" value={movie.BoxOffice} />

      {movie.Ratings?.length > 0 && (
        <>
          <Text style={styles.section}>Рейтинги</Text>
          {movie.Ratings.map((r) => (
            <InfoRow key={r.Source} label={r.Source} value={r.Value} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

MovieDetailsScreen.propTypes = {
  route: PropTypes.shape({
    params: PropTypes.shape({ imdbID: PropTypes.string.isRequired }).isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: 32,
  },
  errorText: { color: colors.muted, fontSize: 15, marginTop: 12, textAlign: 'center' },
  header: { flexDirection: 'row' },
  headerInfo: { flex: 1, marginLeft: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 14, marginTop: 6 },
  rating: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  ratingValue: { color: colors.text, fontSize: 18, fontWeight: '700', marginLeft: 6 },
  ratingMax: { color: colors.muted, fontSize: 14 },
  genres: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 6 },
  genre: {
    color: colors.text,
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  section: { color: colors.accent, fontSize: 17, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  plot: { color: colors.text, fontSize: 15, lineHeight: 22 },
  infoRow: { flexDirection: 'row', paddingVertical: 6 },
  infoLabel: { color: colors.muted, fontSize: 14, width: 120 },
  infoValue: { color: colors.text, fontSize: 14, flex: 1 },
});
