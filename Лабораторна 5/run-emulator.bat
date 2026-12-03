@echo off
chcp 65001 >nul
rem Запускає емулятор Android і відкриває в ньому застосунок лабораторної 5
set JAVA_HOME=D:\jdk21
set ADB=D:\android-sdk\platform-tools\adb.exe

echo Запускаю емулятор...
start "" D:\android-sdk\emulator\emulator.exe -avd Lab5Phone

echo Чекаю, поки Android завантажиться...
%ADB% wait-for-device
:boot
set BOOTED=
for /f %%i in ('%ADB% shell getprop sys.boot_completed') do set BOOTED=%%i
if not "%BOOTED%"=="1" (timeout /t 2 /nobreak >nul & goto boot)

echo Збираю і встановлюю застосунок...
cd /d "%~dp0"
call gradlew.bat installDebug -q
%ADB% shell am start -n ua.chnu.currency/.MainActivity
echo Готово. Застосунок відкрито в емуляторі.
pause
