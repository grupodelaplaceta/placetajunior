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
IDS="43d212ee-debf-4ae9-9f39-b79a22eba44c act-1786221946302-a5f06d act-1786224485555-e97876 4cff2095-ae3e-4c36-884e-8fab25bd1242 a74e6bd4-5ff4-4cb0-aa69-138229d2ba94 5d39dce3-2abf-412c-8bb7-71d583e309a1 act-1786305950658-9fff01 b5512d50-844f-4b09-913a-60dab7e8ee2b 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb 0997f4b2-ff09-4ee8-ba1d-5b0caf12037a 2d963616-85e5-4e2c-89ee-b87d1026e251 act-1786305879946-d240ad 71c667e6-b975-49ce-b9f2-b0dad9ce1c8d d65b037e-516b-47e8-840e-892983c758ec 0a0ac136-77e0-4015-b51a-56ac37e32660 16f9059c-3ebb-4e92-baab-70d9c85f2d47 559e753c-995f-439f-8b60-fe68034bd27d 2c4ab6fd-9e62-4920-9bf9-5d3a0b144c55 2401fd4f-d3b1-4c8e-b0bd-94fb57565406 eda91e3e-f3f5-438d-9c82-ee9eb3373b1e act-1786305862494-b63277 15639798-c088-4377-b2a3-c52088a031b7 2d20d407-09a9-44c8-a0cf-f87569f7eb5e act-1785773862844-ecf8cf ed93325c-2d82-450e-85d8-edde726400d9"
n=0
for id in $IDS; do
  n=$((n+1))
  for como in todo foto; do
    "$ADB" shell am force-stop org.laplaceta.junior
    "$ADB" logcat -c
    "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "juego:$id:$como" >/dev/null
    for _ in $(seq 1 60); do sleep 1; "$ADB" logcat -d -s JUEGO:I AndroidRuntime:E | grep -qE "recorrido|sin partida|FATAL" && break; [ $como = foto ] && "$ADB" logcat -d -s JUEGO:I | grep -q retos= && break; done
    echo "== $n $como"; "$ADB" logcat -d -s JUEGO:I AndroidRuntime:E | grep -v "^---" | cut -c 20-300 | head -30
  done
  sleep 4
  "$ADB" exec-out screencap -p > "capturas/$n.png"
done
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
