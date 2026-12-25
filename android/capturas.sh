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
tocar() { "$ADB" shell input tap "$1" "$2"; sleep 2; foto; }
abrir() {
  "$ADB" shell am force-stop org.laplaceta.junior; "$ADB" logcat -c
  "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "juego:$1" >/dev/null
  for _ in $(seq 1 60); do sleep 1; "$ADB" logcat -d -s JUEGO:I | grep -qE "retos=|sin partida" && break; done
  sleep 6; "$ADB" logcat -d -s AndroidRuntime:E | head -20; foto
}
abrir "0997f4b2-ff09-4ee8-ba1d-5b0caf12037a:Mapa"; tocar 540 1200; tocar 300 1500
abrir "6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Esquema"; tocar 540 900
# Las cuatro formas de esquema y la recta
abrir "a74e6bd4-5ff4-4cb0-aa69-138229d2ba94:Esquema"
abrir "6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Esquema1"
abrir "6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Esquema2"
abrir "2c4ab6fd-9e62-4920-9bf9-5d3a0b144c55:Recta"; tocar 400 1150
python3 -m pip install -q --break-system-packages pillow
python3 - <<'PY'
from PIL import Image, ImageDraw
import glob
ns = sorted(int(f.split('/')[1][:-4]) for f in glob.glob('capturas/*.png'))
w, h, m = 360, 800, 10
for k in range(0, len(ns), 5):
    hoja = Image.new("RGB", (5 * (w + m) + m, h + 30 + 2 * m), "#d9d6e8")
    d = ImageDraw.Draw(hoja)
    for i, n in enumerate(ns[k:k+5]):
        x = m + i * (w + m)
        hoja.paste(Image.open(f"capturas/{n}.png").convert("RGB").resize((w, h), Image.LANCZOS), (x, m))
        d.text((x + 4, h + m + 8), str(n), fill="#1d1744")
    hoja.save(f"capturas/hoja{k//5}.jpg", quality=78)
PY
for f in capturas/hoja*.jpg; do echo "===IMG $(basename $f)"; base64 -w 4000 $f; echo "===ENDIMG"; done
