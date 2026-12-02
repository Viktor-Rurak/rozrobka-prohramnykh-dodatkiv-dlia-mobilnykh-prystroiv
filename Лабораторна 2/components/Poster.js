import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import { colors } from '../theme';

// Постер фільму; якщо його немає ("N/A") або не завантажився — показує іконку
export default function Poster({ uri, width, height }) {
  const [failed, setFailed] = useState(false);
  const size = { width, height, borderRadius: 8 };

  if (!uri || uri === 'N/A' || failed) {
    return (
      <View style={[size, styles.placeholder]}>
        <Ionicons name="film-outline" size={width / 2.5} color={colors.muted} />
      </View>
    );
  }
  return <Image source={{ uri }} style={size} onError={() => setFailed(true)} />;
}

Poster.propTypes = {
  uri: PropTypes.string,
  width: PropTypes.number.isRequired,
  height: PropTypes.number.isRequired,
};

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
