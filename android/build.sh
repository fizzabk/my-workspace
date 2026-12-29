#!/usr/bin/env bash
# Merakit APK dari ../index.html. Pemakaian: android/build.sh <kunci.jks> <hasil.apk>
# Butuh (Ubuntu): apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java, dan JDK.
# Sandi kunci diambil dari variabel KEY_PASS. Pakai kunci yang sama tiap versi agar bisa menimpa versi lama.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); key=$(realpath "$1"); out=$(realpath -m "$2"); : "${KEY_PASS:?isi KEY_PASS}"
sdk=/usr/lib/android-sdk/platforms/android-23/android.jar
w=$(mktemp -d); trap 'rm -rf "$w"' EXIT
mkdir -p "$w/classes" "$w/assets"
cp "$here/../index.html" "$here"/fonts/*.css "$here"/fonts/*.woff2 "$w/assets/"
javac -nowarn -source 8 -target 8 -bootclasspath "$sdk" -d "$w/classes" "$here"/src/id/workspace/pribadi/*.java
dalvik-exchange --dex --min-sdk-version=26 --output="$w/classes.dex" "$w/classes"
aapt package -f -M "$here/AndroidManifest.xml" -S "$here/res" -A "$w/assets" -I "$sdk" -0 arsc -F "$w/raw.apk"
(cd "$w" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 "$w/raw.apk" "$w/aligned.apk"
apksigner sign --ks "$key" --ks-pass env:KEY_PASS --out "$out" "$w/aligned.apk"
rm -f "$out.idsig"
echo "Selesai: $out"
