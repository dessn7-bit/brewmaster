# FB1 — Firebase eşitleme veritabanını kilitle (gerçek AI koşusu YOK)

Claude, 2026-11-09. Kaynak: dis_kaynak/arastirma_2026-11-07/RAPOR_dis_arac_taramasi.md, öncelik 1.

## GÜNCELLEME (Claude, 2026-12-23) — SIRA DEĞİŞTİ, İKİ BÖLÜM
FB1, KUCUK1 1B'den ÖNCE yapılır. İki ayrı oturum:
- **Bölüm A (kod, yayın; Kaan'dan iş istemez):** madde 1, 2, 2b, 3 (yalnız dosya, DEPLOY YOK), 5, 6'nın bu kısımla ilgili bölümü, 7'ye "Bölüm A yapıldı" kaydı ve madde 8.
- **Bölüm B (kilit; Kaan'ın 3 cihazı açması ve Google girişi gerekir):** madde 4, 4.5 doğrulaması, eski yolun silinmesi, 6 ve 7'nin kalanı. Bölüm A oturumunda madde 4'ün hiçbir adımı YAPILMAZ.

Satır numaraları kaymıştır; a4d8005'te: syncUrl ≈ 40373, syncGonder ≈ 40398, syncAl ≈ 40471, _aktar url() ≈ 39810, _syncTaniHTML ≈ 40670, syncKaydetVeBaslat ≈ 40748, bir çağıran daha ≈ 40600. Numaraya değil ada güven.
Bölüm A bitince eski yol HÂLÂ açıktır; raporda "kilit Bölüm B'de" diye açıkça yaz.

## KARAR (Claude, 2026-12-24) — GEÇİŞ = BİREBİR KOPYA, birleştirme tasarımı YOK
**Kök neden Claude'un görev maddesi:** madde 2'deki "yeni yol boşsa yerel veriyi gönder, eski yoldan OKUMA YAPMA" cümlesi yeni yolu sıfırdan ve üç ayrı cihazdan doldurtuyordu; güncel stoğun ezilmesi buradan çıktı. O cümlenin gerekçesi (eski yol kapanacak) Bölüm A'da geçerli değil: eski yol Bölüm B'ye kadar açık. Madde 2'nin "İlk açılışta göç" kısmı İPTAL; yerine şu:

Eşitleme mantığı (syncAl, syncGonder, birleştirme, ts karşılaştırması) DEĞİŞMEZ. Bulut belgesi eski yoldan yeni yola birebir taşınır; ts aynı kaldığı ve cihazlar son ts'yi sakladığı için (bm_sync_ts_v1) her cihaz kaldığı yerden sürer.
1. Yeni sürüm açılır, odaToken var, bu cihaz henüz geçmemiş (`syncCfg.fbGoc` yok): polling başlamadan önce GET yeni yol.
2. Yeni yol BOŞSA: GET eski yol → gövde aynen (yeniden kurulmadan, ts dahil) yeni yola yazılır. Yazma koşullu: `if-match: null_etag` (Firebase REST belgesi, "Conditional Requests"); 412 = başka cihaz önce kopyalamış, sorun değil. Tarayıcıdan bu başlığın CORS ile geçtiğini belgeden / sahte sunucuyla göster; geçmiyorsa GET + PUT + GET ile doğrula ve raporla. _aktar düğümü kopyalanmaz (kısa ömürlü).
3. Yeni yol DOLUYSA: hiçbir şey yazılmaz.
4. Yeni yolun okunup dolu olduğu görülünce `fbGoc` kaydedilir, olağan eşitleme yeni yolda başlar. Ağ hatasında, eski yol da boşken ya da yazma başarısızken: geçiş yapılmaz, sonraki açılışta / 5 sn'lik turda yeniden denenir; bu sırada hiçbir yola yazılmaz ve yerel düzenleme normal kaydedilir, "eşitleme bekliyor" görünür. Eski yol gerçekten boşsa (yeni kurulum) olağan ilk gönderim yapılır.
5. Yerel yedek: geçişten hemen önce KR + STOK + silme izleri tek anahtara YALNIZ YAZILIR (`bm_fb1_yedek_v1`, bir kez, üstüne yazılmaz). Yazılamazsa geçiş yapılmaz. **Geri yükleme düğmesi YOK** (kusurluydu, çıkar); gerekirse Claude / CC PC'deki bulut yedeğinden geri yükler. Eski bulut düğümü de Bölüm B'ye kadar dokunulmadan durur.
6. Tanı ekranındaki maskeli son 4 karakter Bölüm B'nin şartıdır: üç cihazda AYNI olmalı (oda token'ı farklı cihaz başka yola yazar). Tanıya "geçiş: yapıldı / bekliyor" satırı eklenir.

**Bilinen artık risk:** kopyadan sonra eski sürümle açık kalan cihazda yapılan değişiklik eski yola gider. Kaan'a kural: üç cihaz da yeni sürümü açana kadar stok / reçete düzenleme.

**Ölçüt:** CC'nin mevcut canlandırma düzeneğiyle (hızlı ağ, yavaş ağ, 5 sn arayla açılış, kesinti, saat farkı; geçiş sırasında düzenlemeler dahil) kopya yolu, AYNI tohumlarla canlı sürümden daha fazla kayıp vermemeli. Bir koşuda bile fazlaysa DUR, yayınlama, nedenini yaz; yeni birleştirme mantığı yazma.

**Sıra:**
- **A1 (yayınlanır):** madde 2b + 8 + madde 2'nin yorum temizliği (gerçek adres / oda adı yorumları). Eşitleme yolu ve davranışı aynı kalır. Bayrak 2b için ayrı: `BM_FB1.denetim` açık, `BM_FB1.yol` kapalı.
- **A2 (YAYINLANMAZ, dala gönderilir):** yukarıdaki kopya geçişi + yol türetme + maske + kural dosyası + testler, main'in A1 sonrası hâlinden açılan `fb1-a2` dalında, `BM_FB1.yol` açık. Claude dalı bulutta tam testle doğrular, sonra yayın kararı verilir. `fb1-bolumA-bekliyor` dalından yalnız gereken parçalar alınır; üçüncü tasarımın cihaz listesi / kalem birleştirmesi ALINMAZ.

## Durum (Claude ölçtü, 2026-11-07)
- Eşitleme isteklerinde kimlik yok:
  - `syncUrl()` ≈ satır 39477 yolu kuruyor: `<url>/brewmaster_<oda>.json`.
  - `syncGonder`, `syncAl` ve `_aktar` düğümü (≈ 38914) `auth=` göndermiyor.
  - Gövdede KR (reçeteler), STOK, silme izleri, ts ve cihaz var. API anahtarı YOK.
- Gerçek veritabanı adresi ve oda adı public repoda:
  - `sw.js` ≈ satır 364'te, "Adim 132-fix-1" yorumunda. Commit b56fdab, 2026-05-19'dan beri.
  - HTML ≈ 39481'deki yorum örnek olarak oda adını içeriyor.
- Kimliksiz shallow GET denendi: kök 200, oda yolu 200. Yani okuma herkese açık. Yazma DENENMEDİ.
- Kurallar konsolda duruyor; repoda kural dosyası yok.
- Worker push akışı `oda` + `odaToken` (X-BM-Token, KV `sub:<oda>` / `alarm:<oda>`) kullanıyor:
  - Firebase'e dokunmuyor.
  - `odaToken` 16 rastgele bayt (32 hex); Ayarlar'da "Üret" ile oluşuyor, cihazlara elle kopyalanıyor (≈ 39836).
- Odada 3 cihaz var (sw.js yorumu, "3 cihaz").

## Hedef
Veri yalnız gizli yolu bilen cihazlardan okunup yazılabilsin.
- Kök listelenemesin.
- Eski yol (`brewmaster_<oda>`) kimseye açık kalmasın.
- Push / alarm akışı (Worker, `oda`, `odaToken`, KV anahtarları) HİÇ değişmesin.

## Kurallar
- git pull ile başla.
- `tests/cev_seti_heldout.json` ve `tests/fixtures/*TAM_heldout_iceriyor*` AÇILMAZ.
- AI4, araştırma denetleyicisi ve doğrulayıcı blokları DOKUNULMAZ. Üç imza AYNI kalmalı:
  - 2c9ebd9f-32461
  - 92f59a3c-5776
  - 6d7e6c6e-35582
- Gerçek Anthropic API çağrısı YOK.
- Gizli kalacaklar: veritabanı adresi, oda adı, `odaToken` ve yeni gizli yol değeri.
  - Commit'e, rapora, konsol çıktısına, ekran görüntüsüne GİRMEZ.
  - Raporda `<ADRES>` / `<ODA>` / `<GİZLİ>` yaz.
- Kaan kod bilmiyor. Ondan bir şey kopyalamasını, yapıştırmasını ya da düzenlemesini İSTEME.
  - Tek istisna Firebase CLI'nin Google giriş onayı (madde 4): tarayıcıda hesabını seçip "İzin ver"e basması.

## Maddeler

**1. Yedek (önce).**
Değişiklikten ÖNCE mevcut veritabanının tamamını, eski yol dahil, kimliksiz GET ile indir.
- Hedef: `C:\Users\Kaan\bm_yedek\firebase_yedek_<tarih>.json` (repo DIŞI).
- Boyutu ve kök anahtar sayısını raporla, içeriği raporlama.

**2. Yeni yol — uygulama tarafı (bayrak `BM_FB1`; kapalıyken davranış BİREBİR eski).**
- Gizli bileşen `odaToken`'dan TÜRETİLİR:
  - SHA-256('bm-fb1:' + odaToken) çıktısının ilk 32 hex'i.
  - Hesap bir kez, `syncKaydetVeBaslat` ve açılışta yapılır. `syncCfg.fbYol` olarak saklanır.
  - Neden türetiliyor: Firebase URL'si tanı ekranında ya da hata kaydında görünse bile Worker token'ı açığa çıkmasın.
- Yol: `<url>/brewmaster_<oda>_<fbYol>.json`; `_aktar` düğümü de aynı kökten türer.
- `odaToken` yoksa:
  - Buluta YAZMA, OKUMA da.
  - Sade Türkçe uyarı: "Eşitleme için önce Oda token üret ya da diğer cihazdan kopyala".
- Tanı ekranı (`_syncTaniHTML`, ≈ 39775) ve her hata ya da log kaydı yolu MASKELİ gösterir: `brewmaster_<oda>_••••<son 4>`.
- **(İPTAL 2026-12-24, bkz. en üstteki KARAR)** İlk açılışta göç (bir kez):
  - Yeni yol boşsa, yerel veriyi mevcut birleştirme mantığıyla gönder (`syncGonder`). Eski yoldan OKUMA YAPMA, çünkü kurallardan sonra eski yol kapanacak; yerel veri esas.
  - Cihazlar arası birleştirme mevcut ts / silme izi mantığıyla aynen.
- `sw.js` ≈ 364 yorumundaki gerçek adresi `https://<proje>-default-rtdb.firebaseio.com` biçiminde örnekle değiştir.
- HTML ≈ 39481 yorumundaki oda adını `<oda>` yap.
- Git geçmişi temizlenmez; kurallar bunu etkisiz kılar.

**2b. Dışarıdan gelen kaydın doğrulanması (Bölüm A; bayrak aynı).**
Eşitlemeden, dosyadan (yedek geri yükleme, içe aktarma) ve _aktar'dan gelen reçete / stok kaydı ekrana girmeden önce tek bir yardımcıdan geçer.
- Sayı olması gereken alan (hacim, verim, kaynatmaSure, kg, g, dk, cAA, miktar, ölçümler…) sayıya çevrilir; çevrilemiyorsa alanın mevcut varsayılanı. Alan listesini BOS şablonundan ve yazma yollarından çıkar, raporda ver.
- id alanları ve olay niteliği (onclick vb.) içine yazılan değerler: beklenen biçim dışındaysa kayıt alınmaz, sade bir uyarı gösterilir.
- Serbest metin (ad, not, marka) DEĞİŞTİRİLMEZ; ekrana yazıldığı yerde kaçırılır. Kaçışsız yazılan yerleri tara (≈ 17584 çevresi hacim, Süreç "Kaynatma süresi" kutusu, Su Hesabı kartı, malt satırında marka bilinen örnekler; liste tam değil) ve düzelt.
- Bozulmama: sentetik ve fixture'lı vakalarda temiz kaydın yardımcıdan geçişi derin eşit olmalı (fark 0). Kaan'ın gerçek kaydından alan düşerse DUR.
- Rapora yalnız sayılar yazılır; tarif ayrıntısı, örnek girdi ya da saldırı anlatımı public repoya YAZILMAZ.

**3. Kurallar dosyası (repoda, gizli değer içermez).**
`database.rules.json`:
- Kök `.read` / `.write` false.
- Kök altında `$k` için `.read` / `.write` yalnız `$k.matches(/^brewmaster_[a-z0-9-]+_[0-9a-f]{32}(_aktar)?$/)` iken.
- Regex sözdizimini Firebase'in kendi belgesinden doğrula; Claude'un örneği yanlış olabilir.
- `firebase.json` yalnız database rules'u gösterir.
- `.firebaserc` COMMIT EDİLMEZ (proje kimliği = adres). `.gitignore`'a ekle. Proje kimliği komut satırında `--project`.
- Kalan risk (raporda yaz): yolu bilmeyen biri yine de rastgele 32 hex'li YENİ düğüm yazabilir (depolama spam'i). Kaan'ın verisi buna açık değil.

**4. Sıra (önemli).**
1. Madde 1–3'ü yap. Commit + push, sw.js CACHE_VERSION +1, canlı md5 = yerel.
2. Kaan'a TEK cümle: "Üç cihazında da uygulamayı bir kez aç ve Ayarlar ▸ Eşitleme'de 'bağlı' yazdığını gör".
   - Cihaz başına yeni yola ilk gönderim sayısını tanıdan oku. Üçü yeni yolda görünmeden kurala geçme.
   - Görünmeyen cihaz varsa rapora yaz ve DUR.
3. `npx firebase-tools@latest login`. Kaan tarayıcıda Google hesabını seçip izin verir; bunu ona önceden tek cümleyle söyle.
4. `firebase deploy --only database --project <proje>`.
5. Doğrulama (kimliksiz, salt durum kodu):
   - kök shallow GET → 401 / Permission denied;
   - eski yol GET → 401;
   - yeni yol GET → 200;
   - kısa rastgele bir yola PUT → 401 (yazılmadığını GET ile de gör).
6. Eski yolu ve eski `_aktar`'ı CLI ile sil (`firebase database:remove`).
   - Önce madde 1 yedeğinin boyutu > 0 olduğunu kontrol et.
   - Silmeden önce Kaan'dan tek cümle onay al.

**5. Test.**
Sentetik test; Puppeteer, mevcut `--parca` düzeni:
- bayrak kapalıyken yol eski;
- açıkken yol türetilmiş, `odaToken` yokken istek atılmıyor;
- tanı ekranında maske;
- `_aktar` aynı kökten.

Ayrıca:
- npm test 6 dilim, CEV mock 55, üç imza AYNI;
- yeni ve değişen satırlarda anahtar taraması 0;
- değişen dosyalarda adres / oda / token / fbYol değeri 0 (grep).

**6. Bağımsız doğrulama (Kaan kuralı, ZORUNLU).**
Rapordan önce işi GÖRMEMİŞ bir doğrulayıcı alt ajan çalıştır. Alt ajan kendi başına bakar:
- diff;
- canlı md5;
- madde 4.5'in dört durum kodu;
- sızıntı grep'i;
- üç imza.

Raporda alt ajanın bulguları ayrı bölüm olur. Uyuşmazlık varsa önce çöz.

**7. Kayıt.**
- CLAUDE.md "Açık / askıda" satırında "Firebase RTDB güvenliği" → "FB1 YAPILDI (tarih, SW sürümü)".
- Ayrıntı `gorevler/SPRINT_GECMISI.md` sonuna.

**8. Küçük ek (Bölüm A): üç Mangrove Jack's mayası kesin listeye.** Claude kararı 2026-12-23. Üreticinin "Yeast Range" PDF'i M29, M31 ve M41 için "Saccharomyces cerevisiae var. diastaticus" yazıyor (help.mangrovejacks.com …/13551379984785/Mangrove_Jack_s_Yeast_Range.pdf; CC indirdi, Claude arama sonucunda ayrıca gördü). Başka kitapçıklarının "S. cerevisiae" demesi çelişki değil, daha geneldir.
- mj_m29, mj_m31, mj_m41 → BM_ND8.STA1; mj_m29 STA1_SUPHE'den çıkar. Kaynak P9.json "diastaticus" bölümüne aynı biçimde eklenir.
- Bu üç mayaya ❌ / ⚠️ kayıtların derecesi DEĞİŞMEZ; yalnız uyarı metni. Çift taraması: farkın tamamı bu üç mayayı içermeli.
- Tuzak v6 parmak izleri (7447d9ec/11233, 432c4c72/15208), G seti ve üç imza AYNI kalmalı; değişiyorsa DUR, hangi istem, raporla.
- Grainfather notu kapandı: 3 L/saat, üreticinin iki yardım sayfasında ve G30 teknik sayfasında Claude tarafından arama sonucunda görüldü; ekrandaki cümle kalır.

## Sonra
Claude kontrolü:
- kimliksiz dört istek;
- canlı md5;
- diff'te sızıntı yok.

Sonra sıradaki iş: CEV koşu #9 sonucuna göre (held-out 2 hazırlığı ya da CEV10).
