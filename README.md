# Sihirli Meyve Ağacı 🌳🎵

5 yaşındaki çocuklar için hazırlanmış, **çevrimdışı, reklamsız, veri toplamayan ve kaybetme/yanma olmayan** dikey Android çizgi film oyunu.

## Özellikler

- **12 Meyve & 12 Özgün Temalı Dünya:** Kiraz *(sakura bahçesi)*, Çilek *(piknik çayırı)*, Elma *(çiftlik & yel değirmeni)*, Muz *(palmiyeli ada)*, Portakal *(Akdeniz evleri)*, Üzüm *(lavanta bağları)*, Şeftali *(pamuk şeker bulutları)*, Karpuz *(yaz şenliği)*, Armut *(mavi dereli vadi)*, Ananas *(tropikal lagün)*, Kivi *(çam ormanı & mantarlar)*, Yaban Mersini *(yıldız çayırı)*.
- **Telifsiz Müzik & Pro Ses Miksajı (Web Audio API):**
  - Sabit açılış/menü teması (*Açılış Neşesi*).
  - Meyve seçildiğinde açılış müziği anında susar ve **14 en bilinen kamu malı çocuk şarkısı** gerçek ritimleriyle kesintisiz çalar: *Daha Dün Annemizin, Ali Baba'nın Çiftliği, Kardeş Jak, Küçük Kuzu, Kürek Çek, Londra Köprüsü, Otobüste Tekerlekler, Mutluysan Alkışla, Neşeli Çanlar, İyi Ki Doğdun, Omuz Baş Diz Ayak, Küçük Örümcek, Neşeli Yürüyüş, Sürpriz Kutu*.
  - Ayrı `bgmGain`/`sfxGain` busları, EQ ayrımı ve hafif ducking; meyve dokunuşları çalan şarkının aktif akorundan yüksek oktav kristal zil/ksilofon sesi verir.
- **Sonsuz Oynanış & Pause (`⏸`):**
  - Ağacı 3 kez dokunarak (veya telefonu sallayarak) salla; meyvelere dokunarak veya sepeti sürükleyerek topla.
  - Normal (+1), Altın (+2), Sabun Köpüklü (+2) meyveler ve Gökkuşağı Sihir Yıldızı (4'lü bonus fıskiye).
  - Her 15 meyvede oyun durmadan **"OLEY! ⭐"** kutlaması, konfeti, 5 patlatılabilir balon ve kalıcı yıldız rozeti.
  - İstediğin an **Meyve Değiş** veya **Pause (`⏸`)** menüsünden *Devam Et, Meyve Değiş, Ses Açık/Kapalı, Ana Sayfa*.
- **Özel Uygulama İkonu:** 2× supersampled çok meyveli gülümseyen Sihirli Meyve Ağacı ikonu (`mdpi`–`xxxhdpi`).

## Geliştirme

```bash
npm install
npm run dev      # Yerel tarayıcıda önizle
npm run typecheck
npm run build    # dist/ üretim çıktısı
```

## Android APK Derleme

Gereksinimler: **JDK 21** ve **Android SDK 37.0** (`platforms;android-37.0`, `build-tools;37.0.0`).

```bash
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```

Çıktı APK: `android/app/build/outputs/apk/debug/app-debug.apk`

> Uygulama ikonlarını yeniden üretmek için: `node scripts/generate-icons.mjs`
