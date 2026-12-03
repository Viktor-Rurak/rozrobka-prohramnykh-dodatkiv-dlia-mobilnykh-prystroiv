# Розробка програмних додатків для мобільних пристроїв

Лабораторні роботи з курсу.

| № | Тема | Папка |
|---|------|-------|
| 1 | Таймер Помодоро (Expo / React Native) | [Лабораторна 1](./Лабораторна%201) |
| 2 | Браузер фільмів (OMDb API, React Navigation) | [Лабораторна 2](./Лабораторна%202) |
| 3 | Книга рецептів (Redux Toolkit, TheMealDB API, вкладки + стеки) | [Лабораторна 3](./Лабораторна%203) |
| 4 | Погода (Flutter, Open-Meteo API) | [Лабораторна 4](./Лабораторна%204) |
| 5 | Конвертер валют НБУ (нативний Android: Kotlin + Java) | [Лабораторна 5](./Лабораторна%205) |

## Запуск

```bash
cd "Лабораторна 1"   # або "Лабораторна 2", "Лабораторна 3"
npm install
npx expo start
```

Відскануйте QR-код у застосунку **Expo Go** на телефоні (телефон і комп'ютер мають бути в одній Wi-Fi мережі).

Лабораторна 2 бере фільми з [OMDb](https://www.omdbapi.com/); ключ API вказано в `Лабораторна 2/config.js`.

### Лабораторна 4 (Flutter)

Код — 2 файли в `Лабораторна 4/lib`: `main.dart` (три екрани) і `weather.dart` (дані та запити до Open-Meteo).

```bash
cd "Лабораторна 4"
flutter pub get
flutter run -d chrome   # або flutter run на Android-телефоні
```

### Лабораторна 5 (Kotlin + Java)

Код — 4 файли в `Лабораторна 5/app/src/main`:

| Файл | Роль |
|---|---|
| `res/layout/activity_main.xml` | розмітка екрана (аналог index.html) |
| `res/values/styles.xml` | кольори й стилі (аналог CSS) |
| `java/ua/chnu/currency/MainActivity.kt` | логіка екрана на Kotlin |
| `java/ua/chnu/currency/RateParser.java` | розбір JSON НБУ і конвертація на Java |

Зібрати APK (потрібні JDK 17+ і Android SDK):

```bash
cd "Лабораторна 5"
./gradlew assembleDebug   # APK: app/build/outputs/apk/debug/app-debug.apk
```

Запуск на емуляторі без телефона: подвійний клік по `Лабораторна 5/run-emulator.bat` (запускає емулятор, встановлює й відкриває застосунок).
