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
CASOS="6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Sopa 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Emparejar 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Escribir 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Ordenar 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Cazador 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Historia 6db95a1b-d1e2-41b1-9ef1-c8b60ac915cb:Esquema 0997f4b2-ff09-4ee8-ba1d-5b0caf12037a:Mapa 0997f4b2-ff09-4ee8-ba1d-5b0caf12037a:Buscar 2d963616-85e5-4e2c-89ee-b87d1026e251:Colocar 4cff2095-ae3e-4c36-884e-8fab25bd1242:Compra 5d39dce3-2abf-412c-8bb7-71d583e309a1:Ticket 43d212ee-debf-4ae9-9f39-b79a22eba44c:PonerHora a74e6bd4-5ff4-4cb0-aa69-138229d2ba94:Lectura act-1786221946302-a5f06d:Emparejar 0a0ac136-77e0-4015-b51a-56ac37e32660:Elegir d65b037e-516b-47e8-840e-892983c758ec:final"
n=0
foto() { "$ADB" exec-out screencap -p > "capturas/$1.png"; }
abrir() {
  "$ADB" shell am force-stop org.laplaceta.junior; "$ADB" logcat -c
  "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "juego:$1" >/dev/null
  for _ in $(seq 1 60); do sleep 1; "$ADB" logcat -d -s JUEGO:I | grep -qE "retos=|sin partida" && break; done
  sleep 5
}
for caso in $CASOS; do
  n=$((n+1)); abrir "$caso"; echo "== $n $caso"; "$ADB" logcat -d -s AndroidRuntime:E | head -20; foto $n
done
# Contestar de verdad: tocar respuestas y ver el aviso
abrir "eda91e3e-f3f5-438d-9c82-ee9eb3373b1e:Eleccion"; n=$((n+1)); "$ADB" shell input tap 540 640; sleep 2; foto $n
n=$((n+1)); "$ADB" shell input tap 540 800; sleep 2; foto $n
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
