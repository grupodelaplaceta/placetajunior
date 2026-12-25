#!/bin/bash
# Arranca un móvil virtual, abre cada pantalla de la versión de pruebas y la fotografía.
set -euo pipefail
export ANDROID_AVD_HOME="$HOME/.android/avd"
SDK="$ANDROID_HOME"
IMG="system-images;android-34;google_apis;x86_64"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null
sudo udevadm control --reload-rules && sudo udevadm trigger --name-match=kvm
yes | "$SDK/cmdline-tools/latest/bin/sdkmanager" "emulator" "platform-tools" "$IMG" >/dev/null || true
mkdir -p "$ANDROID_AVD_HOME"
echo no | "$SDK/cmdline-tools/latest/bin/avdmanager" create avd -f -n movil -k "$IMG" -d pixel_6
"$SDK/emulator/emulator" -accel-check || true
"$SDK/emulator/emulator" -avd movil -no-window -gpu swiftshader_indirect -no-audio -no-boot-anim -no-snapshot >/tmp/emulador.log 2>&1 &
ADB="$SDK/platform-tools/adb"
PID=$!
listo=
for _ in $(seq 1 120); do
  [ "$("$ADB" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && { listo=1; break; }
  kill -0 $PID 2>/dev/null || break
  sleep 5
done
[ -n "$listo" ] || { echo "El móvil virtual no ha arrancado:"; tail -60 /tmp/emulador.log; exit 1; }
sleep 25
"$ADB" install -r app/build/outputs/apk/debug/app-debug.apk
mkdir -p capturas
n=0
foto() { n=$((n+1)); "$ADB" exec-out screencap -p > "capturas/$n.png"; }
abrir() {
  "$ADB" shell am force-stop org.laplaceta.junior; "$ADB" logcat -c
  "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "juego:$1" >/dev/null
  for _ in $(seq 1 60); do sleep 1; "$ADB" logcat -d -s JUEGO:I | grep -qE "retos=|sin partida" && break; done
  sleep 5
}
abrir "0997f4b2-ff09-4ee8-ba1d-5b0caf12037a:Mapa"; foto
"$ADB" shell input tap 200 1350; sleep 2; foto
abrir "2401fd4f-d3b1-4c8e-b0bd-94fb57565406:Eleccion"; "$ADB" shell input tap 540 800; sleep 2; foto
"$ADB" shell input tap 540 1000; sleep 2; foto
abrir "act-1786221946302-a5f06d:Sopa"; "$ADB" shell input swipe 120 1000 950 1000 600; sleep 2; foto
"$ADB" logcat -d -s AndroidRuntime:E | head -20
python3 -m pip install -q --break-system-packages pillow
python3 - <<'PY'
from PIL import Image, ImageDraw
import glob
ns = sorted(int(f.split('/')[1][:-4]) for f in glob.glob('capturas/*.png'))
w, h, m = 270, 600, 10
for k in range(0, len(ns), 9):
    hoja = Image.new("RGB", (9 * (w + m) + m, h + 30 + 2 * m), "#d9d6e8")
    d = ImageDraw.Draw(hoja)
    for i, n in enumerate(ns[k:k+9]):
        x = m + i * (w + m)
        hoja.paste(Image.open(f"capturas/{n}.png").convert("RGB").resize((w, h), Image.LANCZOS), (x, m))
        d.text((x + 4, h + m + 8), str(n), fill="#1d1744")
    hoja.save(f"capturas/hoja{k//9}.jpg", quality=75)
PY
for f in capturas/hoja*.jpg; do echo "===IMG $(basename $f)"; base64 -w 4000 $f; echo "===ENDIMG"; done
