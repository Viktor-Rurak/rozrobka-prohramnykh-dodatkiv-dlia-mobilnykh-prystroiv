import { Vibration } from 'react-native';

// Вібрує тричі: 0.5 с вібрації, 0.5 с паузи
export const vibrate = () => Vibration.vibrate([0, 500, 500, 500, 500, 500]);

// 1500 -> "25:00"
export const formatTime = (totalSeconds) => {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
