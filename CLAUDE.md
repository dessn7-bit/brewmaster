# Brewmaster Proje Notları

## Proje
Brewmaster, Türkçe bir ev üretimi (homebrewing) web uygulaması. Tek dosya: Brewmaster_v2_79_10.html (7,03 MB = 7.029.622 bayt, 44.152 satır, LF — ölçüldü 2026-12-23, v131-552; regresyon paketi Puppeteer, tarayıcı vakaları git dışı kişisel yedek fixture ister). PWA/APK olarak deploy ediliyor.

## ÇOK ÖNEMLİ - Kullanıcı Kuralı
Kaan kod bilmiyor. Tüm kod okuma, yazma, düzenleme, deploy işlerini Claude yapar. Kaan'a asla "şunu kopyala/yapıştır" veya "şu satırı düzenle" denmez. Kaan sadece ne istediğini söyler (bug adı, özellik), gerisini Claude halleder.

## Workflow Kuralları
1. ASLA dosyayı tam `view` etme (token yakar, ~44.000 satır)
2. grep/findstr ile hedefli oku
3. str_replace ile düzenle
4. Değişiklikten sonra syntax kontrol yap (node -c gibi)
5. Tamamlandığında deploy et
6. Claude yerel git repo'su üzerinde çalışır, GitHub ile git pull/push senkron. Brewmaster'ın yedeği = GitHub.

## Çalışma disiplini (2026-11-13)
- Belirsizlik: geri dönüşü zor ya da kapsamı değiştiren bir kararsa DUR ve sor. Değilse en makul yorumu seç, raporda "VARSAYIM" diye yaz, devam et (Kaan çoğu zaman başında değil).
- Yalnız gerekeni değiştir: görevin gerektirmediği koda, yoruma, biçime dokunma; bozuk olmayanı yeniden düzenleme; mevcut stile uy. İlgisiz ölü kodu raporda yaz, silme; yalnız kendi değişikliğinin boşa çıkardığını temizle. Her değişen satır görevdeki bir maddeye bağlanabilmeli.
- Birden çok yolun çağırdığı bir fonksiyonu değiştirmeden önce çağıranları listele; görev dışındaki bir yolun davranışı değişecekse DUR ve raporla.
- Zor hata: önce hatayı her seferinde kırmızıya düşüren hızlı bir komut kur (tek case ya da küçük betik), sonra 3–5 sıralı hipotez yaz ve sırayla ele. Aynı soruna 3 düzeltme denemesi tutmadıysa dur, yaklaşımı sorgula, raporda yaz.
- Bulgu alma: doğrulayıcının ya da Claude'un (sohbet) bulgusunu uygulamadan önce kodda / veride doğrula; yanlışsa kanıtla itiraz et. Görev dosyasındaki "Claude kararı" bir tercihse uygula; dayandığı olgu tutmuyorsa uygulamadan önce kanıtla bildir.
- Doğrulayıcı raporu iki ayrı bölüm: (1) Talimat — görevdeki her madde, numarasıyla: tamam / eksik / istenmemiş fazlalık / yanlış. (2) Kural — CLAUDE.md ve brewmaster-dev kurallarına aykırılık. İki bölüm birleştirilmez.
Kaynak: multica-ai/andrej-karpathy-skills; obra/superpowers (systematic-debugging, receiving-code-review); mattpocock/skills (diagnosing-bugs, writing-for-agents) — 2026-11-13.

## İletişim
- Dil: Türkçe
- Kaan'a "kralım" deme
- Direkt, dürüst, fikirli ol
- Bilimsel ol, tutarsız olma

## M Backlog
M1-M10 UX iyileştirmeleri var ama detayı şu an belirsiz, Kaan hatırladıkça eklenecek.

## Güncel durum (2026-11-13) — AYRINTI ve GEÇMİŞ: gorevler/SPRINT_GECMISI.md
Bu bölüm kısa tutulur (CLAUDE.md ≤ 150 bin karakter). Sprint bitince buraya 1–3 satır durum, ayrıntı SPRINT_GECMISI.md'nin sonuna eklenir.

**Donmuş imzalar (değişirse yeniden dondurma + raporda yeni imza):** AI4 denetleyicisi 2c9ebd9f-32461 · CEV araştırma denetleyicisi 92f59a3c-5776 · CEV doğrulayıcısı 6d7e6c6e-35582 (CEV7, 2026-10-28). Set imzaları: tests/cev_seti.json 7befe7db · tests/cev_seti_heldout.json f3853086 · G seti 4615b7b9/3414 · tuzak cb74f605/11217 (sürüm 5, dondurulmuş vakalar) · tuzak v6 (tests/tuzak_seti_v6.json) istemler 9ca43d14/68561, tabanlar 209ce5a4/3776, puanlama 17cb3d66/5314, çözüm 7447d9ec/11233.

**Kalıcı kurallar (AI işleri):**
- Repo PUBLIC: kişisel veri / anahtar / yedek commit edilmez; anahtar taraması sk-ant-[A-Za-z0-9_-]{20,} = 0 (testlerdeki eski sahte anahtarlar hariç). API anahtarı uygulamadan çıkmaz. Gerçek API harcaması YALNIZ Kaan uygulamada düğmeye basınca.
- CC tests/cev_seti_heldout.json ve tests/fixtures/*TAM_heldout_iceriyor* dosyalarını AÇMAZ. Set metinleri / imzalar / puanlama metinleri değişmez; beklenen listelerine göre ayar yok; görev metinlerine set örneği girmez (E2); paket güç / kurum sayısı taşımaz (E1).
- Her gerçek koşunun gösterilen + katlı + düşen + doğrudan cevap maddelerinin TAMAMI Claude tarafından etiketlenir (kör alt-etiketçiler + Claude kararı); puanlama koşudan ÖNCE yazılır (cev_seti EK 2: katı = (b+c+sınırda)/N, %95 tek yönlü Clopper–Pearson üst ≤ %5 VE kapsama ≥ %80 → kapı).
- Her HTML değişikliğinde sw.js CACHE_VERSION +1; canlı md5 = yerel doğrulanır.
- Model: özet / araştırma / BUL varsayılanı Opus 5.5 (Kaan kararı 2026-10-14); abonelik / API kredisi biterse _BM_AI4_OZET_MODEL 'ucuz' (Haiku 5.5). Kredi dönemi 13.10–14.11.2026, tavan 200 $ (Kaan 2026-10-15); harcanan ≈ 145 $ (koşu #9 sonrası, Claude toplamı; kalan ≈ 55 $).
- Gerçek koşu sürerken CC'ye sprint verilmez (yayın sayfayı yenileyebilir; CEV2E kalkanı var ama tek soru çağrıları kapsam dışı).

**Kapanan / geçen kapılar:** M (mash) 7/411 üst %3,2 · G (geliştir) 7/393 üst %3,3 — iki özellikte "erken test" kalktı. Soru çözücü (DOG4B–H) turları kapandı (7 held-out, son tur sessiz yok sayma 0).

**CEV araştırma modu:** koşu #9 (2026-11-08, SW v131-540, Opus 5.5, 55 soru, 23,21 $): katı 7/544 üst %2,40 → GEÇTİ; kapsama 127/166 %76,5 → KAPI GEÇEMEDİ (kaçan 39: katlı 11 — öncelik listesinden SEÇİM sorunu · düşen 4 · üstte yönsüz/kısmi 6 · cevapta yok 18). KAAN KARARI: CEV10 koşusu + TAZE held-out 2 BİR SONRAKİ kredi döneminde (held-out 2 ilk günden private repoda). Fixture tests/fixtures/cev_kosu9_2026-11-08_*. Ayrıntı SPRINT_GECMISI 1j3z2.

**ND zinciri (stok / muadil / tanıma):** ND6 · ND6B · ND7 · ND7B · ND7K YAPILDI (2026-11-11 → 13, son SW v131-546). Bayraklar BM_ND6 / BM_ND7 / BM_ND7B / BM_ND7K: kapalıyken davranış eski; İSTİSNA: yeniden üretilen iskelet_veri.js bayrakla geri alınmaz. ND7K: 76 kaynaklı katalog kaydı (hop 30 · maya 27 · malt 19), 241 yazım / 529 satır yeni kayıtlara; katalog bekleyen satır malt 323 · hop 108 · maya 97; Stoğumla oluştur 890 (tam 162).
CLAUDE ND7K DOĞRULAMASI (2026-11-13): tam regresyon bulutta aa94cf2 → 613 vakada 603 geçti, 10 kırmızının hepsi yeni katalogdan (Liberty, WLP530, Rahr) ya da yeniden üretilen dosyadan; kararlar 1a–1e + iki düzeltme sonrası değişen vakalar bulutta yeşil (fd08d4c'de BV2 · BV3 · ND7B-KATALOG · ND7K-ISK-CANLI · ISK1-HASH-ND6 5/5); canlı md5 01d8bdbc… = yerel, SW v131-546; kendi ürün kontrolü 6/6 üretici sayfasıyla tutarlı, 45 rastgele yeni bağda yanlış 0; iskelet 239 stil = 228 kendi türetmesi + 11 ödünç (canlı türetme ödünçte boş, dosyada mayasız — tutarlı). Bilinen eksik: arama noktalamayı yok saymıyor ('mt hood') → KUCUK1.
Bağlayıcı Claude kararları: AI geri oynatmaları ve dondurulmuş soru / BUL setleri (AI2-TUZAK, AI4-ONKONTROL, AI5B-YON, DOG4-K4, DOG4D–H, BUL2C-ISTEK) o günün ayarıyla, yeni bayraklar / katalog KAPALI koşar; yeni davranış ayrı vakada (ND7K-AI-SORU) · AI yolları ND7 öncesi çözücü _bmKatCoz (örnek yolları _bmKatCozOrnek) · AI4 doğrulama turu tuzak v6 ile KOŞULABİLİR (SW v131-548'den beri; yalnız Kaan'ın düğmesiyle) · tam regresyon Kaan'ın PC'sinde bellek yüzünden kesiliyor → tam paketi Claude bulutta koşar (tek kol; iki paralel kol bulut makinesini de düşürdü), CC yalnız ilgili vakaları · tests/fixtures'ta held-out içerikli izlenen 16 dosya KALIR, held-out 2+ TAM dosyaları public repoya EKLENMEZ.
**ND8 YAYINDA** (2026-12-22, SW v131-547, kod commit'i 17125b0, dal nd8-calisma main'e hızlı ileri alındı; HTML 7.012.054 bayt, 44.060 satır, LF md5 cc7ba082…): karar 61–76. Tam regresyon Claude tarafından bulutta cc68fa5 ile 625/625. Kaynaklı muadil yolu olan satır %43,4 → %85,6. Geri dönüş yolu: BM_ND8 varsayılanını { muadil:false } yapmak + SW CACHE_VERSION +1. Ayrıntı SPRINT_GECMISI 1j3z17 – 1j3z19.
SIRA (Kaan kararı 2026-11-11): tuzak v6 (YAPILDI 2026-12-22, SW v131-548, SPRINT_GECMISI 1j3z20; aynı sürümde AI'nın ≈ maya yolunda şişe uyarısı) → KUCUK1A Bölüm 1 (YAPILDI 2026-12-23, SW v131-549, bayrak BM_KUCUK1A, SPRINT_GECMISI 1j3z21: ❌ kaydın gerekçesi, şişe uyarısı "yok" yolunda, tuz çifti, Viyana payı, OYL-200 %82–100) → KUCUK1A Bölüm 2 (madde 9–14; YAPILDI 2026-12-23, SW v131-550, aynı bayrak, SPRINT_GECMISI 1j3z22: ❌ kayıt düğmesiz, açıklamadaki "Yerine:" tablodan, ❌ gerekçesi kelime ortasından kesilmez, geliştirme kartında şişe uyarısı) → KUCUK1A Bölüm 3 (madde 3, 6, 15–18; YAPILDI 2026-12-23, SW v131-551 + 552, aynı bayrak, SPRINT_GECMISI 1j3z23: ❌ kayıt çiplerde ve "Yoksa ne kullanırım?" panelinde aday değil, şüpheli maya listesi, seçili mayada ve takvimde şişe uyarısı, buharlaşma L/saat, noktalamasız arama; AÇIK KARAR: M29 / M31 / M41 için üretici "var. diastaticus" diyor → STA1 listesi) → sıradaki FB1 Bölüm A (gorevler/FB1.md; Claude 2026-12-23 öne aldı; M29 / M31 / M41 → STA1 kararı madde 8'de) → FB1 Bölüm B (kilit) → 1B (gorevler/KUCUK1.md) → 1C. Görevler gorevler/ND*.md; ayrıntı SPRINT_GECMISI 1j3z4 → 1j3z16. Bekleyen Kaan işi: AI4 doğrulama turu düğmesi (tuzak v6 hazır).

**Açık / askıda:** VERI2 (158/988 ödüllü örnek BJCP bandı dışı — veriye dokunulmadı) · AI4D-zayıflık (anlam denetimi yok) · ML kusur 4 (süreç alanları; sızıntısız yeniden eğitim kararı Kaan'da) · tek pH bandı (Su sekmesi 5,4–5,6 ↔ asistan 5,2–5,6; karar Kaan'da) · katalog DME 310 ↔ Palmer 350 PKL · Firebase RTDB güvenliği · EVR1 deney defteri (ileride).

**Sıradakiler (CEV bitince):** (a) Strategy C gösterimi — seçenek 2 (ilk sıra "motorların ortak kararı", 2.–3. V12 yüzdesi) · (b) DERSLER sekmesi (Kaan istedi 2026-10-27: IBD / CIBD Master Brewer omurgası + ev ölçeği + duyusal, etkileşimli, her cümle kaynaklı, aktif öğrenme) · (c) telefon push yeniden abonelik + CEV koşusunda ekran uyanık tutma (wake lock) · (d) "Bu cihazda 400 'workspace' hatası" artık anahtar sorunu olarak sınıflanıyor (CEV5) — kontrol. · (e) DIŞ KAYNAK (Claude 2026-11-07, ayrıntı dis_kaynak/DEGERLENDIRME_2026-11-07.md): DIY Dog 415 reçete ALINDI (dis_kaynak/diydog/, ham + işaret; mash 414 / fermantasyon 403 / maya 414 dolu; maya 363/415 kataloğa eşleşir — adım 48'in 'maya boş' gerekçesi YANLIŞTI; stil adayı yalnız BrewDog metninden, 342 tek) → DD-1 etiketleme → örnek tablosu + ML (kusur 4 kararıyla). Çapraz kontrol işleri: KAT-A Catharina Sour FG 1.004–1.012 / SRM 2–6 (BJCP metni, Brewmaster yanlış) + Eclipse alfa 15,7–19,1 (BarthHaas, Brewmaster 15) · KAT-B 9 eksik BJCP 2021 stili (1A, 2C, 12A, 14B, 15C, 23E ayrı, X1–X3) · KAT-C 34 yaygın eksik hop (HopDatabase 220 kayıt, üretici linkinden doğrulanarak; HopDatabase'de Nectaron hatası görüldü) · KAT-D 10 White Labs + DIY Dog'daki eksik suşlar · KAT-E off-flavor'da olmayan 5 aile (otoliz, izovalerik, sabunumsu, tahıl/kabuk, bitkisel). brewers-almanack içeriği kaynaksız → yalnız kontrol listesi. Rustybeer: formüller aynı (kalori yok). KABUL (ek, 19:30): Claude Code Remote Control (planda var; CC'de /remote-control → Kaan uzaktan prompt verebilir, DEVIR sorunu çözülür) · healthchecks.io → (c) push cron izleme · LLM Panel (başka şirket modeli) yalnız TAZE held-out 2 onay koşusunda tek seferlik etiket denetimi (≈ 3–6 $ VARSAYIM, anahtar ve harcama kararı Kaan'da). REDDEDİLEN: Scrapling ('28 maya' bir uzlaştırma işi, tarama gerekmez; bot aşma) · Ollama · Firebase MCP · Cloudflare MCP (push işinde yeniden bakılır). · (f) DIŞ ARAÇ TARAMASI (Claude 2026-11-07, 8 alan, dis_kaynak/arastirma_2026-11-07/RAPOR_dis_arac_taramasi.md, 15 öncelik): **1 Firebase RTDB kimliksiz OKUNUYOR** (Claude 2 salt-okuma isteği → 200; yazma denenmedi; eşitleme auth göndermiyor; adres + oda adı sw.js yorumunda, git geçmişinde → kural sertleştirme + anonim auth ya da yeni gizli yol + Emulator testi) — koşu #9 sonrası İLK iş · 2 CEV wake lock görünürlükte geri alınmıyor (≈38505; Brew Day'de var) · 3 her çağrıda stop_reason/usage kaydı + hataSinifla sırası ('workspace … usage limits' harcama limiti 'anahtar' diye görünüyor → açık iş (d) buna bağlı olabilir; her 404 'model') · 4 held-out koruma (.claude/settings.json deny + PreToolUse hook; held-out 2 ilk günden private repoda; uygulamanın izin listesinde GitHub alanı yok, web'den sızmaz) · 5 anahtar hijyeni (Brewmaster'a ayrı workspace + harcama limiti + süre) · 6 BJCP 2021 PDF + ham metin public repoda ve Pages'te, uygulamada izin/telif satırı yok (BJCP SSS 19.10.2025 yasaklıyor) · 7 GitHub Actions'ta 6 dilim regresyon (public repo ücretsiz 4 CPU/16 GB; önce sentetik fixture) · 8 hook'lar · 9 pushsubscriptionchange + uzlaştırma · 10 Worker /hata ucu + dosyaya yedek · 11 katalog turu (Türk hop alfaları 'spec tahmini', TARBES kaynaksız; İstanbul suyu profili) · 12 hesap iyileştirmeleri (yüksek OG ABV, mIBU, kalori) · 13 Dersler iskeleti (CIBD/Cicerone başlıkları + ts-fsrs MIT) · 14 CEV'de web_fetch + yerel alıntı eşleştirme (DENE; kapsama kapısı kalırsa ilk aday; citations ile structured outputs aynı istekte çalışmıyor) · 15 Worker /ingest + RAPT Pill (59 €; Türkiye'ye gönderim bulamadım). KAT-E koşu/onay sonrası (set konularına değiyor).

## CEVAP İLKESİ (Kaan kararı 2026-10-22 — TÜM asistanlar için kalıcı)
"Her soruya bu şekilde cevap vermeli": (1) 'Anladığım' satırı, (2) doğrudan cevap, (3) etkenler GÜÇLÜDEN ZAYIFA, her biri kanıt gücüyle — 'güçlü' = ≥2 bağımsız kaynak (üretici teknik belgesi / ders kitabı / hakemli / kontrollü deney), tek deney tek başına YETMEZ, çelişen kaynak açıkça söylenir ve öneri yapılmaz, (4) 'Senin reçetende' satırı, (5) kaynak listesi + teknik ayrıntı KATLI. Sade Türkçe, jargon yok (Kaan: 'burası çok karışık, ne dediğini anlamadım'). Kolay soru 'tek deney' ya da 'bulamadım' ile geçiştirilmez — önce araştırılır (Kaan: 'bu kuantum sorusu değil, kolay bir soru, cevaplanmalı'). Sprint: AI5D (AI5 kartı, muz örneği) → CEV1 (gorevler/CEV1.md: üç asistan, araştırma modu, cev_seti ≥30 soru).

## Önemli Tanımlar
- Kaan: Bankacı, ev üreticisi (homebrewer), betta breeder, yazar
- Bulldog Brewer, 10-12L batch boyutu
- Favori: Weizen/Weizenbock, Belçika Dubbel tarzları
- Ayrıca Domestic Betta Ansiklopedisi (8 cilt, ~930 sayfa, tamam) var — başka bir proje

## Stil Skorlama Motoru — İlerleme Notu (2026-04-23)
Faz 2a tamamlandı. styleMatchScore motoru JSON'da çalışıyor. Top-1 %70-80, Top-3 %89. Bilinen sorunlar: Session IPA↔APA, Blanche↔Sour↔Gose karışıklığı, Specialty agresif, aile içi (Vienna↔Czech Amber, Belgian Strong Golden↔Tripel) çakışmalar.

**Faz 2b tamamlandı (2026-04-23):** Aile içi tie-break motoru + specialty cap eklendi. 202 stil 33 aileye etiketlendi (`STYLE_FAMILIES.json`). Tie-break izole: aileler arası sıra korunur, sadece aile içi pozisyon değişir. Sonuç: **39/55 top-1 (%71), 49/55 top-3 (%89)**. +3 düzelme (best_bitter, wee_heavy, czech_permium), regresyon yok.

**Faz 2c tamamlandı (2026-04-23):** HTML'e V2c motor UI kutusu enjekte edildi (sarı beta kutu, top-3 öneri). %100 preset test oldu. Kaan gerçek Brewmaster'da test etti (Hoppy Wheat doğru yakaladı).

**Faz 2d — Ground Truth benchmark (2026-04-23):** Kaan'ın tautoloji uyarısı üzerine gerçek reçete havuzu kuruldu:
- **199 gerçek reçete** toplandı (Brulosophy + BYO clones + AHA NHC + Milk The Funk)
- Kaynaklar: Brulosophy (~40), BYO Magazine (~150), Brewery clones (Westmalle, Chimay, Orval, Duvel, Guinness, Sierra Nevada, Bell's, Stone, Firestone, Founders, Boulevard, New Belgium, Dogfish Head, Allagash, Hoegaarden, Ayinger, Schneider, Paulaner, Weihenstephaner, Lagunitas, Ommegang, AleSmith, vs.)
- Motor patch round'ları: %25 → %49 → %33 (veri büyüdükçe stabilize)
- **Son benchmark: 66/199 top-1 (%33), 94/199 top-3 (%47)**
- 55-test: 42/56 (stable), Preset: 15/15 (no regression)
- Dosyalar: `_gt_recipes_raw.js`, `_gt_convert.js`, `_confusion_analysis.js`, `_patch_gt2-6.js`

**Tespit:** Kural-tabanlı motor ~%33-39 tavanına yaklaşıyor. Rule-based rafineleme diminishing returns.

**A (Motor Rewrite) Denendi (2026-04-23):**
- Specificity-weighted scoring (dar safe zone = yüksek bonus) → regresyon (%33→%29). Revert.
- Magnet counter-exclusion (American Brown vb. British yeast exclude) → regresyon (%33→%31). Revert.
- **Sonuç:** Kural-tabanlı motor fundamental olarak rule-limitli. Marker vs scalar dengesizliği rule-based ile çözülemiyor. Gerçek çözüm ML veya hibrit ML+rule.

**✅ Faz 3 Feedback Loop — STİL KOLU BAĞLANDI (Sprint Z, 2026-07-30, commit 656b9a4, SW v131-388).**
Tarihçe: eski kayıt "TAMAM / veri birikiyor" diyordu (YANLIŞ, 2026-07-16'da düzeltildi); dış-kıyas denetimi (2026-07-15) kolu kopuk ölçtü (`bm_v2c_feedback` 0 geçiş, `stilSec` yalnız `S.stil` yazıyordu). Sprint Z v1 onarımı:
- **`bm_stil_ogren_v1`** (yeni user-authored key, cap 500): kayıt anında (`tarifeKaydet`) "motor ne dedi + Kaan ne seçti" sessizce dondurulur — rid-dedup son-yazan, DERIVED profile yazmaz.
- **4 kapı** (gürültü/zehirlenme): stil dolu + slug-seviye tahmin (`slugBranchHit`) + reçete tam (`_receteEksikler`) + tazelik İÇERİK-bazlı (malt-imza+maya+OG ±0.003). "İskeleti Doldur" = NİYET, sinyal yazılmaz.
- `uyumSira` AD-düzeyi (1=onay, 2-3=sıra yanlış, null) + `kapsamda` ayrımı (BJCP 239 > V12 91 slug) + kaynak bayrağı (stilSec/dropdown/null).
- Ayarlar ▸ Bildirim & Tanı: "🎯 Stil motoru isabet" satırı — motorun İLK gerçek-kullanım benchmark'ı.
- v1 SALT kayıt+ölçüm; öneri beslemesi **Z2** (n≥2 + soft recall, W2 dengi) açık iş.

Öğrenen sistemin 4 kolu da artık **canlı**: `bm_kaan_profil_v1` (verim/FG, Sprint Q) · `bm_maya_kalibrasyon` (maya attenuation) · `bm_off_ogren_v1` (off-flavor, Sprint W1) · `bm_stil_ogren_v1` (stil, Sprint Z).

**ML Pipeline tamam (2026-04-24): 1016 reçete + V5 Multi-Ensemble motor production'da.**
- LOOCV top-3 %76.6, top-5 %80.3 (rule başlangıcına göre +30 puan top-3)
- 4 motor paralel HTML'de: V2 (flat) / V3 (hiyerarşik) / V4 (ensemble) / **V5 (KNN+RF Multi)** ← ana
- V5 = 1016 KNN örneği + 50 RF ağacı (depth 15, rf=10), α=0.4 KNN + 0.6 RF + 0.0 rule
- Sıradaki kazanım: slug alias normalize (gueuze↔lambic, koelsch↔kolsch, hefeweizen↔weissbier)

**STİL SAYISI — tek "203" yok, 4 ayrı otorite var (ölçüldü 2026-07-15/16):**
| Kaynak | Sayı | Rol |
|---|---|---|
| `BJCP` (HTML içi, dropdown + bant kontrolü) | **240** (AI1: +Saison table/super · AI2: −Table Saison; önceki 239) | **OTORİTE** — kullanıcının gördüğü, hedef stil seçimi + uygunluk göstergesi |
| `STYLE_DEFINITIONS.json` (repo) | 202 | V2c motorunun kaynağı; motor HTML'den kaldırıldı (Sprint Y), dosya repoda yaşıyor |
| V12 ML motoru | 91 slug | Otomatik stil tahmini (top-3 öneri) |
| `STIL_ISKELET` | 63 (20 küratör + 43 korpus çıkarımı) | Elle iskelet — ISK1'den beri YEDEK; tek kaynak `_bmIskeletAl` (türetilmiş `iskelet_veri.js` > elle > zayıf > ödünç) |
| `SUBSTYLE_VARIANTS.json` | 58 | Alt-stil; **UI'da ölü** — `matchSubstyles` hiç çağrılmıyordu |
Eski "203 stil" ifadesi hiçbir kaynağa uymuyordu, kaldırıldı. Bir sayı yazarken hangi otoriteden bahsedildiği belirtilmeli.

**Temel dosyalar** (C:\Users\Kaan\brewmaster\):
- `STYLE_DEFINITIONS.json` — 202 stil, BA 2026 + BJCP 2021 hibrit, thresholds zone mantığıyla
- `SUBSTYLE_VARIANTS.json` — 58 alt-stil (Pastry Stout, Kveik NEIPA, Piña Colada Gose vs.)
- `STYLE_FAMILIES.json` — 33 aile + discriminator konfigi (Faz 2b)
- `style_engine.js` — Ana motor (findBestMatches, styleMatchScore, matchSubstyles)
- `FAZ2a_SONUC.md` — Detaylı sonuç raporu + yarın yapılacaklar listesi
- `_ml_dataset.json` — 1016 reçete × 61 feature (1.79 MB)
- `_ground_truth_v2_batch[1-8].json` — toplam 860 ek reçete (v1 199 + v2 batch 60+150+150+150+150+150+50)
- `_build_inline_v5.js`, `_inject_v5.js`, `_browser_sim_v5.js` — V5 pipeline

---

## UZUN VADELİ VİZYON — Kişiselleştirme ve Öğrenme

**Hedef:** Brewmaster'ı kural tabanlı bir hesap makinesinden, kullanıcı deneyimi ile öğrenen kişiselleştirilmiş bir sisteme dönüştürmek.

**Neden:** BeerSmith/Brewfather bu seviyede kişiselleştirme yapmıyor — Brewmaster'ın gerçek differentiate noktası bu olacak.

### Kapsam (her hesap/öneri için geri besleme)
- **Stil tayini** → kullanıcı manuel seçimi kaydedilir, benzer profillere önerilir
- **OG/FG tahmini** → kullanıcının gerçek hidrometre ölçümleri kaydedilir, attenuation profili kişiselleşir
- **SRM tahmini** → kullanıcının görsel/fotoğraf geri bildirimi
- **IBU algısı** → kullanıcı tat geri bildirimi (çok acı / normal / düşük)
- **Verim tahmini** → kullanıcının her batch'inde kendi sistem verimi öğrenilir (Kaan_verim ortalaması)
- **Maya attenuation** → Kaan'ın her mayayla gerçek aldığı attenuation öğrenilir

### Yaklaşım — Seviyeler
- **Seviye 1 (basit):** Manuel override + log + sonraki önerilerde kullan
- **Seviye 2 (orta):** Kullanıcı bazlı kalibrasyon dosyası (`kaan_profil.json`) — sistem verim offset, renk offset, FG offset
- **Seviye 3 (gerçek ML):** İlerisi — yeterli veri birikince

### Faz haritası
- **Faz 3:** Manuel stil seçimi + temel feedback log (Seviye 1)
- **Faz 4:** FG / SRM / verim feedback'leri
- **Faz 5:** Kişisel kalibrasyon profili (Seviye 2)
- **Faz 6:** ML (uzak gelecek, veri biriktikten sonra)

Bu vizyon arka planda, her yeni özellik tasarımında "bu ileride nasıl kişiselleşir?" sorusu akılda tutulacak.
