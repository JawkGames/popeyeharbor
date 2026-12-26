import { LANGUAGES, deviceLanguage } from './languages.js';
import { read, save } from './save.js';
const rows = {
  en: 'Play|Best|Score|Wave|Shells|Harbor|Settings|Battery selection|Auto|Resume|Menu|Game over|Retry|Repair 3 homes & continue|Double ammo next wave|Next|Paused|Language|Watch ad|Manual|Unavailable|Tap the sky to blast!',
  tr: 'Oyna|Rekor|Skor|Dalga|Mermi|Liman|Ayarlar|Batarya seçimi|Otomatik|Devam|Menü|Oyun bitti|Yeniden|3 evi onar ve devam et|Sonraki dalgada çift mermi|İleri|Duraklatıldı|Dil|Reklam izle|Elle|Kullanılamıyor|Gökyüzüne dokun, patlat!',
  es: 'Jugar|Récord|Puntos|Oleada|Balas|Puerto|Ajustes|Selección de batería|Auto|Continuar|Menú|Fin del juego|Reintentar|Repara 3 casas y sigue|Doble munición en la próxima oleada|Siguiente|Pausa|Idioma|Ver anuncio|Manual|No disponible|¡Toca el cielo y dispara!',
  hi: 'खेलें|सर्वश्रेष्ठ|अंक|लहर|गोले|बंदरगाह|सेटिंग्स|तोप चयन|स्वतः|जारी रखें|मेनू|खेल खत्म|फिर खेलें|3 घर सुधारें और जारी रखें|अगली लहर में दोगुने गोले|आगे|विराम|भाषा|विज्ञापन देखें|मैनुअल|उपलब्ध नहीं|आसमान छूकर धमाका करें!',
  pt: 'Jogar|Recorde|Pontos|Onda|Munição|Porto|Ajustes|Seleção de bateria|Auto|Continuar|Menu|Fim de jogo|Repetir|Repare 3 casas e continue|Munição dupla na próxima onda|Avançar|Pausa|Idioma|Ver anúncio|Manual|Indisponível|Toque no céu para explodir!',
  fil: 'Maglaro|Pinakamataas|Puntos|Alon|Bala|Daungan|Mga setting|Pili ng kanyon|Awtomatiko|Ituloy|Menu|Tapos na|Ulitin|Ayusin ang 3 bahay at magpatuloy|Dobleng bala sa susunod na alon|Susunod|Nakahinto|Wika|Manood ng ad|Manwal|Hindi magagamit|Pindutin ang langit para magpaputok!',
  id: 'Main|Rekor|Skor|Gelombang|Peluru|Pelabuhan|Setelan|Pilih meriam|Otomatis|Lanjut|Menu|Permainan usai|Ulangi|Perbaiki 3 rumah dan lanjut|Peluru ganda untuk gelombang berikutnya|Berikut|Jeda|Bahasa|Tonton iklan|Manual|Tidak tersedia|Ketuk langit untuk meledakkan!',
  ru: 'Играть|Рекорд|Счёт|Волна|Снаряды|Порт|Настройки|Выбор батареи|Авто|Продолжить|Меню|Конец игры|Повторить|Восстановить 3 дома и продолжить|Двойной боезапас на следующую волну|Далее|Пауза|Язык|Смотреть рекламу|Вручную|Недоступно|Коснись неба для выстрела!',
  ko: '시작|최고|점수|웨이브|포탄|항구|설정|포대 선택|자동|계속|메뉴|게임 종료|다시 시도|집 3채 복구 후 계속|다음 웨이브 탄약 2배|다음|일시 정지|언어|광고 보기|수동|사용 불가|하늘을 터치해 폭파하세요!',
  ms: 'Main|Terbaik|Skor|Gelombang|Peluru|Pelabuhan|Tetapan|Pilihan meriam|Auto|Sambung|Menu|Tamat|Cuba lagi|Baiki 3 rumah dan teruskan|Peluru berganda gelombang berikutnya|Seterusnya|Jeda|Bahasa|Tonton iklan|Manual|Tidak tersedia|Ketik langit untuk meletupkan!',
  it: 'Gioca|Record|Punti|Ondata|Colpi|Porto|Opzioni|Scelta batteria|Auto|Riprendi|Menu|Fine gioco|Riprova|Ripara 3 case e continua|Munizioni doppie alla prossima ondata|Avanti|Pausa|Lingua|Guarda annuncio|Manuale|Non disponibile|Tocca il cielo per sparare!',
  de: 'Spielen|Rekord|Punkte|Welle|Munition|Hafen|Optionen|Batteriewahl|Auto|Weiter|Menü|Spiel vorbei|Nochmal|3 Häuser reparieren und weiter|Doppelte Munition für die nächste Welle|Weiter|Pause|Sprache|Werbung ansehen|Manuell|Nicht verfügbar|Zum Schießen den Himmel antippen!',
  fr: 'Jouer|Record|Score|Vague|Obus|Port|Réglages|Choix de batterie|Auto|Reprendre|Menu|Partie finie|Réessayer|Réparer 3 maisons et continuer|Munitions doubles à la prochaine vague|Suite|Pause|Langue|Voir une pub|Manuel|Indisponible|Touche le ciel pour tirer !',
  ar: 'العب|الأفضل|النقاط|موجة|قذائف|الميناء|الإعدادات|اختيار المدفع|تلقائي|متابعة|القائمة|انتهت اللعبة|إعادة|أصلح 3 منازل وتابع|ذخيرة مضاعفة للموجة التالية|التالي|توقف مؤقت|اللغة|شاهد إعلانًا|يدوي|غير متاح|المس السماء للتفجير!',
  ur: 'کھیلیں|بہترین|اسکور|لہر|گولے|بندرگاہ|ترتیبات|توپ کا انتخاب|خودکار|جاری رکھیں|مینو|کھیل ختم|دوبارہ|3 گھر مرمت کریں اور جاری رکھیں|اگلی لہر میں دگنے گولے|اگلا|وقفہ|زبان|اشتہار دیکھیں|دستی|دستیاب نہیں|دھماکے کے لیے آسمان چھوئیں!',
  ja: 'プレイ|最高|スコア|ウェーブ|砲弾|港|設定|砲台選択|自動|再開|メニュー|ゲーム終了|再挑戦|家を3軒修復して続行|次のウェーブの弾薬が2倍|次へ|一時停止|言語|広告を見る|手動|利用不可|空をタップして爆破！',
};
const keys =
  'play best score wave ammo harbor settings battery auto resume menu over retry repair double next pause language ad manual error hint'.split(
    ' ',
  );
export let lang, rtl;
export const t = {};
export function select(code) {
  lang = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
  rtl = !!lang.rtl;
  const words = rows[lang.code].split('|');
  keys.forEach((k, i) => (t[k] = words[i]));
  save('language', lang.code);
}
select(read('language', deviceLanguage()));
