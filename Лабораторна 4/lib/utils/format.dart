const _weekdaysShort = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const _months = [
  'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
  'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня',
];

/// 21.6 -> "22°"
String formatTemp(double value) => '${value.round()}°';

/// 7:05 -> "07:05"
String formatTime(DateTime time) =>
    '${time.hour.toString().padLeft(2, '0')}:${time.minute.toString().padLeft(2, '0')}';

/// "Сьогодні", "Завтра" або "Пт"
String formatDay(DateTime date, DateTime today) {
  final d = DateTime(date.year, date.month, date.day);
  final t = DateTime(today.year, today.month, today.day);
  final diff = d.difference(t).inDays;
  if (diff == 0) return 'Сьогодні';
  if (diff == 1) return 'Завтра';
  return _weekdaysShort[date.weekday - 1];
}

/// "3 грудня"
String formatDate(DateTime date) => '${date.day} ${_months[date.month - 1]}';
