# Popeye Harbor

- Yerel Phaser 4, Canvas ve ES modülleri. Oyun 1280×720 yatay. js/main.js sahne ve girişleri, js/harbor.js çizimi, js/run.js sabit adımlı simülasyonu yönetir.
- js/waves.js satırlarında hız, aralık, bölünme oranı ve saldırı dizisi bulunur. Denge değişikliklerinden sonra npm test çalıştır.
- Metin eklerken js/i18n.js içindeki 16 dilin anahtar sırasını koru. Logo tools/sprites.mjs içinde yerel Lilita One ile yazılır.
- Sürüm ve reklam ayarları js/config.js içinde. Mobil hazırlığı scripts/hazirla.js yapar. Android iş akışı sadece workflow_dispatch ile çalışır.
