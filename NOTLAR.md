# Popeye Harbor v0.01

1280×720 yatay mobil liman savunması. Altı ev ve bir fener korunur. Yedi yapı da yıkılırsa oyun biter. Üç batarya koruma hedeflerinden bağımsızdır.

## Oynanış

- Güllenin biraz önüne dokun. Ispanak mermisi seçtiğin noktada patlar. Halkaya giren gülleler yeni halkalar oluşturur. İki parmak aynı anda ateş edebilir.
- Her dalgada batarya başına 10 mermi verilir. Otomatik seçim en yakın dolu topu kullanır. Ayarlar menüsünden elle seçimi açıp alttaki üç düğmeyi kullanabilirsin. Vurulan batarya sonraki dalgaya kadar çalışmaz.
- Tarayıcıda tıklayarak ateş edilir. A, S ve D imlece sırasıyla sol, orta ve sağ bataryadan ateş eder. P duraklatır. O tam ekrana geçer. Tarayıcının desteklediği yerde yatay yön kilitlenir.
- Yan topların hızı saniyede 855, orta topunki 1130 pikseldir. Halka yarıçapı 96, zincir halkası 62 pikseldir. Paraşütlü kutu 6 saniyeliğine hızı 1,65 katına, yarıçapı 154 piksele çıkarır.
- Normal gülle 100, deniz mermisi 200, güdümlü gülle 250, salkım 300, zeplin 500 puan kazandırır. Salkımlar 20. dalgadan itibaren dört parçaya ayrılır.
- Dalga bitince kalan mermi başına 10 ve ayakta kalan her yapı için 100 puan sayılır. Her 10.000 puan eşiğinde varsa yıkık bir yapı onarılır.
- İlk üç dalga öğreticidir. 30 el yapımı dalganın ardından rastgele saldırılar sürer. Ses düğmesi sırayla müziği, tüm sesleri kapatır ve hepsini geri açar. Rekor ve tercihler cihazda saklanır.

## Reklamlar

| Alan | Değer | Kullanım |
| --- | --- | --- |
| appId | ca-app-pub-7983529419004158~4596095679 | Android manifesti |
| interstitialId | ca-app-pub-7983529419004158/8527601821 | Her 3. dalgadan sonra ilerlerken, en az 60 sn arayla |
| rewardedId | ca-app-pub-7983529419004158/7214520155 | Oyun başına bir kez üç evi onarıp aynı dalgayı yeniden başlatır |
| rewardedInterstitialId | ca-app-pub-7983529419004158/1470918089 | Her 5. dalgada isteğe bağlı, sonraki dalgada top başına 20 mermi |

Teen (13+), isTestMode false. Ödülden sonraki 45 saniyede geçiş reklamı gösterilmez. Tarayıcı reklam çağırmadan ödül verir. Gerçek cihazda ödül için AdMob onayı gerekir.

## Çalıştırma ve doğrulama

- Node 22 veya üzeri ile npm ci çalıştır. Web sürümü için proje kökünde python3 -m http.server 8080 çalıştırıp tarayıcıdan localhost üzerindeki 8080 portunu aç.
- npm test dalga, puan, ödül ve tarayıcı testlerini çalıştırır. Chromium için npx playwright install chromium kullan veya CHROME_PATH değişkenine tarayıcı yolunu ver.
- npm run sprites PNG kaynaklarından atlası, sahneleri ve kapağı üretir. node tools/sound.mjs FFmpeg ile ses türevlerini ve ritim döngüsünü yeniler.
- Android paketi com.jawk.popeyeharbor. Hazırlama adımları scripts/hazirla.js içindedir. Android iş akışı yalnızca elle başlatılır. Fiziksel cihazda çentik, sistem çubukları, reklam dönüşleri ve düşük donanımda kare hızı ayrıca kontrol edilmelidir.
