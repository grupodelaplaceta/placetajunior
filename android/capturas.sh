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
python3 -m pip install -q --break-system-packages pillow
if [[ "${GITHUB_HEAD_REF:-}" != *play* ]]; then
mkdir -p capturas
for m in intro bienvenida inicio actividades placetas inicio-primaria biblioteca perfil menor tutor confirmar enviada familia code nivel placetaid paso1 paso2 paso3 perfiles catala infantil sin-inicio sin-code sin-nivel sin-pagina sin-preparada sin-libro; do
  "$ADB" shell am force-stop org.laplaceta.junior
  # Las que empiezan por «sin-» se fotografían sin conexión: tienen que verse igual
  [ "$m" = sin-inicio ] && { "$ADB" shell cmd connectivity airplane-mode enable; sleep 3; }
  "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "${m#sin-}" >/dev/null
  # Las páginas que van dentro tardan más en el móvil virtual, que no tiene gráfica
  case "$m" in *nivel|*pagina|*preparada|*libro) sleep 30 ;; *) sleep 9 ;; esac
  "$ADB" exec-out screencap -p > "capturas/$m.png"
done
"$ADB" shell cmd connectivity airplane-mode disable
"$ADB" logcat -d -s DENTRO:I | tail -150 || true
"$ADB" logcat -d -s AndroidRuntime:E | tail -40 || true
python3 - <<'PY'
from PIL import Image, ImageDraw
nombres = "intro bienvenida inicio actividades placetas inicio-primaria biblioteca perfil menor tutor confirmar enviada familia code nivel placetaid paso1 paso2 paso3 perfiles catala infantil sin-inicio sin-code sin-nivel sin-pagina sin-preparada sin-libro".split()
w, h, m = 360, 800, 14
hoja = Image.new("RGB", (7 * (w + m) + m, 4 * (h + 30 + m) + m), "#d9d6e8")
d = ImageDraw.Draw(hoja)
for i, n in enumerate(nombres):
    x, y = m + i % 7 * (w + m), m + i // 7 * (h + 30 + m)
    hoja.paste(Image.open(f"capturas/{n}.png").convert("RGB").resize((w, h), Image.LANCZOS), (x, y))
    d.text((x + 4, y + h + 8), n, fill="#1d1744")
hoja.save("capturas/hoja.jpg", quality=80)
PY
# Tableta de 10 pulgadas (800 dp): que nada salga gigante
"$ADB" shell wm size 1600x2560; "$ADB" shell wm density 320; sleep 8
T="inicio inicio-primaria actividades biblioteca perfil code nivel preparada infantil enviar juego:act-1786221946302-a5f06d:Lectura juego:act-1786221946302-a5f06d:final"
for m in $T; do
  "$ADB" shell am force-stop org.laplaceta.junior
  "$ADB" shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "$m" >/dev/null
  case "$m" in nivel|preparada) sleep 25 ;; *) sleep 12 ;; esac
  "$ADB" exec-out screencap -p > "capturas/tableta-${m//:/_}.png"
done
"$ADB" shell wm size reset; "$ADB" shell wm density reset
T="$T" python3 - <<'PY'
import os
from PIL import Image
n = os.environ["T"].replace(":", "_").split()
hoja = Image.new("RGB", (6 * 414 + 14, 2 * 654 + 14), "#d9d6e8")
for i, x in enumerate(n):
    hoja.paste(Image.open(f"capturas/tableta-{x}.png").convert("RGB").resize((400, 640), Image.LANCZOS), (14 + i % 6 * 414, 14 + i // 6 * 654))
hoja.save("capturas/tableta.jpg", quality=80)
PY
echo "===TABLETA==="; base64 -w 4000 capturas/tableta.jpg; echo "===FINT==="
# En horizontal: móvil y tableta. Si el móvil virtual se desconecta, se espera y se sigue: una foto no tumba la compilación
movil() { "$ADB" "$@" || { echo "reintento: $*"; timeout 120 "$ADB" wait-for-device && sleep 15 && "$ADB" "$@"; } || echo "no responde: $*"; }
movil shell settings put system accelerometer_rotation 0
H="inicio actividades biblioteca perfil code nivel si pagina preparada infantil-pintar juego:act-1786221946302-a5f06d:Eleccion libro juego:43d212ee-debf-4ae9-9f39-b79a22eba44c:Eleccion t-inicio t-biblioteca"
for m in $H; do
  [ "$m" = t-inicio ] && { movil shell wm size 1600x2560; movil shell wm density 320; sleep 8; }
  movil shell am force-stop org.laplaceta.junior
  movil shell settings put system user_rotation 1
  movil shell am start -W -n org.laplaceta.junior/.MainActivity --es muestra "${m#t-}" >/dev/null
  # A veces el sistema vuelve solo a vertical al cerrar la app: se fija otra vez con ella abierta
  movil shell cmd window user-rotation lock 1 || true
  case "$m" in *nivel|si|pagina|preparada|libro) sleep 25 ;; *) sleep 12 ;; esac
  "$ADB" exec-out screencap -p > "capturas/horizontal-${m//:/_}.png" || { echo "sin foto: $m"; rm -f "capturas/horizontal-${m//:/_}.png"; }
done
movil shell cmd window user-rotation free || true
movil shell settings put system user_rotation 0; movil shell wm size reset; movil shell wm density reset
H="$H" python3 - <<'PY'
import os
from PIL import Image
hoja = Image.new("RGB", (3 * 734 + 14, 5 * 470), "#d9d6e8")
for i, x in enumerate(os.environ["H"].replace(":", "_").split()):
    if not os.path.exists(f"capturas/horizontal-{x}.png"): continue
    im = Image.open(f"capturas/horizontal-{x}.png").convert("RGB")
    im.thumbnail((720, 456), Image.LANCZOS)
    hoja.paste(im, (14 + i % 3 * 734, 10 + i // 3 * 468))
hoja.save("capturas/horizontal.jpg", quality=82)
PY
echo "===HORIZONTAL==="; base64 -w 4000 capturas/horizontal.jpg; echo "===FINH==="
# La hoja también va al registro, para poder revisarla sin descargar nada
echo "===HOJA==="; base64 -w 4000 capturas/hoja.jpg; echo "===FIN==="

fi

# Capturas para Google Play: móvil y dos tabletas, en los cuatro idiomas. Solo en ramas de la ficha.
if [[ "${GITHUB_HEAD_REF:-}" == *play* ]]; then
  "$ADB" shell settings put global sysui_demo_allowed 1
  demo() { "$ADB" shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null; }
  mkdir -p tienda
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
        sleep 12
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
