# KUCUK1A — ekranda yanlış görünen şeyler (gerçek AI çağrısı YOK)

Claude, 2026-12-22. KUCUK1 üçe bölündü: **1A** (bu dosya: kullanıcının gördüğü yanlışlar) → **1B** (gorevler/KUCUK1.md madde 1–4: ekran kilidi, hata sınıfı, çağrı kaydı, BJCP dosyaları) → FB1 → **1C** (köpük kuralı kaynakla yeniden + Brewday kullanım turu). 1B ve 1C'ye bu görevde DOKUNULMAZ.
Tek bayrak: `BM_KUCUK1A` (varsayılan AÇIK; kapalıyken davranış eski). Madde 7 ve 8 veri / test düzeltmesidir, bayraksız olabilir.
**İki oturumda yapılır, her biri kendi yayınıyla:** Bölüm 1 = madde 1, 2, 4, 5, 7, 8 · Bölüm 2 = madde 3 ve 6. Bölüm 1 oturumunda madde 3 ve 6'ya DOKUNULMAZ.

## Maddeler
1. **AI asistanı ❌ kaydı görmezden geliyor.** A1.muadilDerece, tabloda ❌ kayıt varken özellik benzerliğine düşüp "≈ Tabloda kayıt yok" diyor (CC ölçümü: 131 çift). Uygulamanın kendi ikame motoru aynı çifti hiç önermiyor (ND6 (3)). Düzeltme: ❌ kayıt varsa derece 'yok' olur, hüküm satırı kaydın gerekçesini söyler ("✕ Muadil değil: <fark, işaretsiz, 140 karakter>"). ≈ satırındaki "Tabloda kayıt yok" yalnız gerçekten kayıt yoksa yazılır.
2. **Şişe uyarısı derece 'yok' yolunda da** (CC ölçümü: 1.903 maya çifti): yeni maya BM_ND8.STA1'de, eski değilse BM_ND8.SISE_UYARI hüküm satırında ve AI paketinde görünür. Aynı uyarı iki kez yazılmaz (❌ metni zaten uyarıyla başlıyorsa).
3. **Kaynatma buharlaşması litre / saat girilebilsin.** Bugün ayar yalnız hacmin yüzdesi, üst sınır %25 ve "Kapalı all-in-one kazan (Bulldog) tipik ~%5–8" notu var. Elektrikli all-in-one'da kayıp sabit litredir: Grainfather G30 kendi yardım sayfasında 230 V için 3 L/saat veriyor (help.grainfather.com/hc/en-us/articles/360019549794). Kaan'ın ölçümü de aynı: 60 dakikada 15 → 12 L; 11 L'de bu %27, ayara GİRİLEMİYOR.
   - Ayara "L/saat" seçeneği (0,5–8; hazır düğmeler 2 · 3 · 4) + "ölçümden hesapla" (kaynatma öncesi L, sonrası L, dakika → L/saat).
   - Seçilince bütün tüketiciler aynı kaynaktan okur (bmBoilOff çağıranlarını LİSTELE: su planı, su kimyası, Brewday pre-boil hedefi, Mash modülü boFrac). Kesir = L/saat ÷ o tüketicinin hacmi.
   - Varsayılan %12 DEĞİŞMEZ; yüzde seçimi eskisi gibi çalışır. Bulldog notu şöyle olur: "Elektrikli all-in-one kazanda kayıp litre olarak sabittir (Grainfather 230 V: 3 L/saat); kendi kazanını bir kez ölç."
4. **CaCl₂ ↔ CaSO₄ birbirinin ⚠️ muadili görünüyor**, oysa biri malt dolgunluğunu, öbürü acılığı öne çıkarır (Palmer: klorür sülfatın tersi etki; beerandbrewing.com "John Palmer on Brewing Water"). İki yöndeki kayıt ❌ olur, metin bunu tek cümleyle söyler. Öbür su tuzu kayıtlarına dokunulmaz.
5. **Tahıl Analizi:** Vienna payı "Münih" diye yazılıyor (_munPct vienna'yı da sayıyor). Yalnız gösterim değişir: Vienna ayrı "Viyana %x" olur. _munPct başka kurallarda kullanıldığı için değeri DEĞİŞMEZ. "Roast" satırında Carafa Special / kabuksuz siyah malt varken "kavrulmuş arpa" yerine "koyu kavrulmuş malt" yazılır.
6. **Arama noktalamayı yok saysın** (Claude kararı 2026-11-13): 'mt hood' → Mt. Hood, 'k97' → K-97, 'w3470' → W-34/70. _bmKatEsles ve type-ahead. _bmTrNorm'u değiştirmeden önce çağıranlarını listele; tarif okuyucunun ve AI soru çözücünün sonucu DEĞİŞMEMELİ (gerekirse aramaya ayrı yardımcı).
7. **Veri:** (a) oyl200 zayıflaması katalogda %75–80; Omega'nın güncel Strain Directory belgesi %82–100 (ND8 kayıtlarında adres var) → katalog + MAYA_ATU_KAYNAK + açıklama metni. Belgeyi aç, değeri kendin gör. (b) mel > thracian_ruby metninden "(gelen kayıt)" ifadesi çıkar. (c) Malt satırında `_ad`, id değişince güncellenmiyor: malzeme değiştiren bütün yollarda id ile birlikte yazılır; açılışta id ile uyuşmayan `_ad` YALNIZ gösterimde düzeltilir, kullanıcının kayıtlı reçetesi topluca yeniden yazılmaz.
8. **tests/tuzak_kos.mjs** sürüm 6 setini okur.

## Kurallar
- Üç donmuş imza AYNI: 2c9ebd9f-32461 · 92f59a3c-5776 · 6d7e6c6e-35582.
- Madde 1 ve 2 A1.muadilDerece / A1.hukum'u bilerek değiştirir. Değişmesine izin verilen tek şey: tabloda ❌ kaydı olan çiftler ile eski maya STA1 dışı → yeni maya STA1 olan 'yok' çiftleri. Eski / yeni tam çift taramasıyla bunun dışındaki farkın 0 olduğunu ölç. muadilDerece'nin üç çağıranı var (hüküm, bilgi paketi, soru çözücü tarafı ≈ satır 35429): üçünü de kontrol et.
- Kayıt gerçekten yoksa bugünkü "✕ Muadil tablosunda da özellik benzerliğinde de karşılığı yok" metni BİREBİR kalır.
- tests/tuzak_seti_v6.json DEĞİŞMEZ. 93 istemin çözüm parmak izi 7447d9ec/11233 ve hüküm dahil 432c4c72/15208 AYNI kalmalı (Claude baktı: setteki 'yok' ve ≈ çiftlerinin hiçbirinde tabloda kayıt yok, yani madde 1 ve 2 bunlara değmemeli); değişirse DUR, hangi istem ve neden raporla.
- Dondurulmuş vakalar gerekiyorsa bayrak kapalı koşar (gerekçeyle listelenir); beklenen davranış gevşetilmez.
- Kaan'ın kişisel verisi (reçete adı, ölçüm tarihi) koda ve teste girmez.
- Gerçek Anthropic API çağrısı YOK. SW CACHE_VERSION +1.
- Bellek 2 GB altındayken ağır test başlatılmaz; CC yalnız ilgili vakaları koşar, tam paketi Claude bulutta koşar.
- Bulgu önce kodda doğrulanır: yukarıdaki bir madde olguca yanlışsa uygulamadan önce kanıtla bildir.
