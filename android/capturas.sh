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
if true; then
  "$ADB" shell settings put global sysui_demo_allowed 1
  demo() { "$ADB" shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null; }
  mkdir -p tienda
  # Las miniaturas publicadas tardan en bajar la primera vez: se espera a tenerlas antes de fotografiar
  "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra inicio >/dev/null
  for _ in $(seq 1 90); do "$ADB" shell run-as org.laplaceta.junior ls files/publicado.json >/dev/null 2>&1 && break; sleep 2; done
  "$ADB" shell run-as org.laplaceta.junior ls -l files/publicado.json || { echo "No han llegado las miniaturas publicadas"; exit 1; }
  for equipo in "movil 1080x2400 420" "tablet7 1200x1920 320" "tablet10 1600x2560 320"; do
    read -r nombre tam ppp <<<"$equipo"
    "$ADB" shell wm size "$tam"
    "$ADB" shell wm density "$ppp"
    sleep 8
    demo enter; demo clock -e hhmm 1000; demo battery -e level 100 -e plugged false
    demo network -e wifi show -e level 4 -e mobile hide; demo notifications -e visible false
    for idioma in es ca eu en; do
      for m in inicio actividades mapa sopa pizza tangram placetas perfiles; do
        "$ADB" shell am force-stop org.laplaceta.junior
        "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "$m" --es idioma "$idioma" >/dev/null
        case "$m" in inicio|actividades) sleep 30 ;; *) sleep 12 ;; esac
        "$ADB" exec-out screencap -p > "tienda/$nombre-$idioma-$m.png"
      done
    done
  done
  python3 - <<'PY'
import base64, glob, io
from PIL import Image
anchos = {"movil": 900, "tablet7": 1000, "tablet10": 1300}
for f in sorted(glob.glob("tienda/*.png")):
    im = Image.open(f).convert("RGB")
    w = anchos[f.split("/")[1].split("-")[0]]
    b = io.BytesIO()
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(b, "JPEG", quality=90)
    t = base64.b64encode(b.getvalue()).decode()
    print("===IMG " + f.split("/")[1][:-4])
    for i in range(0, len(t), 4000):
        print(t[i:i + 4000])
    print("===ENDIMG")
PY
fi
