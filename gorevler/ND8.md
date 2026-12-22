SPRINT ND8 — Her kalemin muadil yolu: kaynaklı MUADIL kapsamı (gerçek API çağrısı YOK)

Claude, 2026-11-11. Kaan: "bütün hepsini program tanıyıp ayrıca muadillerle eşleştirmeli". ND7'den SONRA verilir: ND7 her satırı bir kimliğe (ürün ya da sınıf) bağlar, ND8 her kimliğin muadil yolunu kurar.
Bu dosyada 6 madde var (0–5). İşe başlamadan 6'sını da okuduğunu raporun ilk satırında teyit et.
EFOR: high. MODEL: model-bağımsız; modelini ilk satırda belirt. Kaynak araştırması çok; paralel alt ajan kullan (her biri ayrı parti, aynı ölçüt).

## DURUM (Claude ölçtü, 2026-11-11; ND6 + ND7 sonrası değerleri sen yeniden ölç)

- MUADIL tablosunda kaydı olan katalog kalemi:
  - malt: 182 / 187
  - hop: 77 / 77
  - maya: 129 / 132
- Katkılar ölçülmedi. "diğer" grupta ✅ 40, ⚠️ 157, ❌ 7 kayıt var.
- ✅ kayıtların kaynak durumu:
  - 503 ✅ kaydın yalnız 10'unda kaynak alanı var.
  - Kör doğrulamada 107 kayıttan 32'si ✅ çıktı (dis_kaynak/muadil_dogrulama_2026-11-11/).
  - ND6 kaynaksız ✅'leri ⚠️ "(kaynak bekliyor)" yapıyor. Sonuç: ND6'dan sonra kaynaklı ✅ sayısı çok az.
- Yeni kalemler: ND7 kataloğa yeni ürünler ve SINIF kalemleri ekliyor. Bunların muadil kaydı yok.
- İkame motoru (_bmIkameAday) her kalem için stokta derecelendirilmiş aday arıyor:
  - aynen > ✅ > ⚠️ > ≈ özellik benzerliği > bileşik
  - ≈ ve bileşik adaylar tablodan değil hesaptan gelir.
  - Tabloda kaynaklı ✅ / ⚠️ yoksa motor ya ≈ adayla kalır ya da "alınacak" der.

## KURALLAR

- ND6'nın KURALLAR bölümü aynen geçerli:
  - heldout açılmaz;
  - üç imza AYNI;
  - gerçek API yok;
  - Firebase yok;
  - Kaan'dan iş istenmez;
  - bayrak kapalıyken eski davranış.
- ✅ ölçütü dis_kaynak/muadil_dogrulama_2026-11-11/TALIMAT.md ile BİREBİR aynı. Ölçüt değiştirilmez, gevşetilmez. Özeti:
  - Malt: iki ürünün üretici değeriyle aynı sınıf. Renk 6 °L altında ±1,5 °L, üstünde ±%25.
  - Hop: en az bir yetiştirici ya da tüccar ikame tablosu + aroma örtüşmesi.
  - Maya: aynı suş kanıtı (üretici beyanı ya da iki bağımsız güvenilir kaynak; satıcı beyanı tek başına değil).
- Her ✅ ve ⚠️ kaydın kaynak alanı dolu olur: url + ≤15 sözcük birebir alıntı + karşılaştırılan sayılar.
  - ⚠️ kaydın fark metni sayıyla yazılır, örnek: "renk 27 °L ↔ 60 °L, yarı renk; aynı rengi tutmak için ≈2,2 kat koy".
  - "Benzer", "yakın" gibi sayısız ifade yazılmaz.
- Kaynak bulunamazsa:
  - kayıt yazılmaz;
  - kalem için "kaynaklı muadil bulunamadı" notu düşülür;
  - motor ≈ aday ile devam eder.
  - Tahminle ✅ YOK. Tahminle ⚠️ de YOK.
- Muadil gerçekten yoksa (ör. Brett, belirli bir is/duman maltı, sıra dışı katkı) kalem "muadili yok — alınmalı" diye işaretlenir. Bu da bir eşleme sonucudur.
- Repo PUBLIC: yalnız ürün verisi ve ≤15 sözcük alıntı; telifli metin kopyalanmaz.

## MADDELER

### 0. ÖLÇÜM (tests/nd8_kapsam.mjs)

- Her katalog kalemi için ayrı ayrı (malt / hop / maya / katkı / sınıf):
  - kaynaklı ✅ sayısı;
  - kaynaklı ⚠️ sayısı;
  - "muadili yok" işareti;
  - hiçbir yolu olmayan kalem.
- Örnek verisi düzeyinde:
  - 988 örneğin satırlarında, stokta karşılığı aranan kalemlerin yüzde kaçının kaynaklı muadil yolu var.
  - Kaan fixture stoğuyla "Stoğumla oluştur" sonuçları:
    - tam;
    - ⚠️ ile tam;
    - ≈ ile tam;
    - alınacak dağılımı.
- Önce/sonra tablosu raporda.

### 1. KAYNAK BEKLEYEN KAYITLARIN YENİDEN DOĞRULANMASI

- ND6'nın ⚠️ "(kaynak bekliyor)" yaptığı her kayıt, ölçütle yeniden denetlenir.
- Kaynak tutarsa kayıt kaynaklı ✅ ya da kaynaklı ⚠️ olur, aksi hâlde kaldırılır.
- Kaldırılanlar raporda listelenir.
- Sıra: önce örnek verisinde ve iskeletlerde en sık geçen kalemler.

### 2. KAPSAM — HER KALEMİN EN AZ BİR YOLU

- Hedef: her katalog kalemi için şunlardan biri.
  - En az bir kaynaklı ✅ ya da ⚠️ kayıt.
  - Ya da gerekçeli "muadili yok" işareti.
- Bu hedef ND7'nin yeni ürünleri ve SINIF kalemleri için de geçerli.
- Sınıf kaleminin muadil yolu üyelik kuralıdır: stoktaki o sınıftan herhangi bir kalem karşılar. Ek tablo kaydı gerekmez, yalnız üyelik listesinin doğruluğu denetlenir.
- Yerel ürünlere öncelik: katalogdaki Türkiye'de satılan kalemlerle (Hitit, Thracian, Viking, BestMalz, BiraBurada kayıtları vb.) iki yönlü yol önce kurulur. Kaan'ın stoğu bunlardan oluşuyor.
- BiraBurada mayaları için kimlik yalnız satıcı beyanına dayanıyorsa kayıt ⚠️ olur, fark metnine "satıcı beyanı" yazılır. Doğrulamada BB-34, BB-22 No1/No2 ve BB Philly Sour ürün sayfaları bulunamamıştı. Bulunamayan ürün yine öyle işaretlenir.

### 3. MAYA ÖZEL

- Maya ✅ yalnız aynı suşa verilir.
- Aynı stil için kullanılan ama farklı olan suşlar ⚠️ olur. Fark metninde sayısal karşılaştırma bulunur:
  - zayıflama;
  - sıcaklık;
  - fenol (POF+/−);
  - flokülasyon.
- Hakemli genetik çalışmalar geçerli kaynaktır. Örnek: J. ASBC 2022 parmak izi çalışması.
  - Bu çalışmada WLP001, OYL-004, WY1056 ve IY-A07'nin parmak izleri 15 dizi etiketini ortak taşıyor ("Chico" grubu).
  - Aynı çalışmada US-05'in deseni bu gruptan farklı çıkmış.
  - Kararı kendin, çalışmanın tam metninden ver.
- Maya köprüsünün (stokYetersizMaya / _mayaKod) yalnız kaynaklı ✅ zinciri kullandığını test et.

### 4. EKRAN

- "Stoğumla oluştur" ve satır değiştirme listesinde her aday şunları gösterir:
  - derece;
  - sayısal fark;
  - 🔗 kaynak (_bmKaynakHTML).
- "Muadili yok" kalemde metin: "Bunun yerine geçen bir ürün bulunamadı — alınması gerekir".

### 5. TEST + KAYIT

- Sentetik testler:
  - kaynaksız kayıt ✅ olamaz;
  - ✅ kayıtta kaynak alanı boş olamaz (veri testi, tüm tablo);
  - sınıf üyeliği;
  - maya köprüsü yalnız ✅ zinciri;
  - bayrak kapalı → eski.
- npm test 6 dilim (--parca), CEV mock 55, üç imza AYNI, kural yolu d30af8de.
  - Bunlardan biri değişirse liste + neden yazılır.
  - Beklenen değer AYARLANMAZ; Claude karar verir.
- Commit ve yayın kuralları:
  - commit + push;
  - sw.js CACHE_VERSION +1;
  - canlı md5 = yerel;
  - eklenen satırlarda anahtar taraması 0;
  - fixture içeriği diff'te 0.
- BAĞIMSIZ DOĞRULAMA (Kaan kuralı, ZORUNLU): rapordan önce işi GÖRMEMİŞ bir doğrulayıcı alt ajan kendi başına şunlara bakar.
  - Rastgele 40 yeni ya da değişen kayıt: url açılıyor mu, alıntı sayfada birebir geçiyor mu, sayılar ölçütü sağlıyor mu.
  - Rastgele 10 "muadili yok" kararı: gerçekten kaynak yok mu.
  - nd8_kapsam önce/sonra (kendisi koşar).
  - Sızıntı grep'i.
  - Bulgular raporda ayrı bölüm.
- CLAUDE.md'ye 1–3 satır, ayrıntı gorevler/SPRINT_GECMISI.md sonuna.
- SONRA: Claude, ND6'daki gibi kör alt ajanlarla rastgele 50 kaydı yeniden doğrular. ✅ isabeti %90'ın altındaysa tur tekrarlanır.

## ND7K SONRASI EK (Claude, 2026-11-13) — yukarıdakilerle çelişirse BU bölüm geçerli

1. DURUM yeniden ölçülür: ND7K kataloğa 76 kaynaklı ürün ekledi (hop 30 · maya 27 · malt 19; tests/nd7k_urun.json). Bunların muadil kaydı yok; madde 2'nin kapsam hedefi bunlar için de geçerli. Önce/sonra tablosu v131-546'ya göre.
2. Bayrak: yeni davranış BM_ND8 içinde (kapalıyken MUADIL ve ikame motoru v131-546 ile birebir). Dondurulmuş AI geri oynatmaları (ND6_ONCESI / ND7K_ONCESI listelerindekiler: AI2-TUZAK, AI4-ONKONTROL, AI5B-YON, DOG4-K4, DOG4D–H-COZUM, BUL2C-ISTEK) BM_ND8 KAPALI koşar; yeni davranışı ayrı vaka sınar. Canlı AI yolları yeni tabloyu kullanır (kaynaklı muadil istenen davranış); AI4 kanıt paketi ve A1 kalem bulucu farkını ND7K Ö6 ölçümüyle aynı yöntemle ölç ve raporla (beklenti: yalnız MUADIL'e dayanan satırlar değişir).
3. Çalışma yolu (ND7K'daki gibi): dal nd8-calisma; main'e DOKUNMA, yayın yok. Yerelde yalnız ND8 vakaları + doğrudan etkilenen gruplar (ND3, ND6, UYG, ISK) --case ile, her koşudan önce boş bellek ≥ 2 GB. Tam paketi Claude bulutta koşar; "main'e al" dedikten sonra yayın + canlı md5 + asıl doğrulayıcı. Madde 5'teki "npm test 6 dilim" yerelde KOŞULMAZ.
4. Kaynak araştırması: 429 / 403 dönen sitelerde ısrar yok — kayıt "sırada" listesine, raporda ayrı. Alıntı ≤ 15 sözcük; httpbin vb. üçüncü taraf ağ isteği yok.
5. Doğrulayıcı raporu CLAUDE.md "Çalışma disiplini"ndeki iki bölümlü biçimde (Talimat / Kural).
6. Kör doğrulamadan bilinenler: dis_kaynak/muadil_dogrulama_2026-11-11/kararlar.json'daki 107 karar ND6'da uygulandı; o kararlar yeniden tartışılmaz, yalnız kaynak alanı eksikse tamamlanır.

## PARÇALAMA (Claude, 2026-11-30) — Kaan kuralı: çok saatlik iş parçalanır, her parçanın süresi önceden söylenir

ND8 tek koşuda bitmez (≈ 470 katalog kalemi + ≈ 650 kaynak bekleyen kayıt). Her parça ayrı prompt, ayrı rapor; Claude raporu doğrulamadan sonraki parça verilmez. Bütün parçalar nd8-calisma dalında; main'e DOKUNMA, yayın yok.

- ND8-1 — ÖLÇÜM + İŞ LİSTESİ (araştırma YOK, HTML değişikliği YOK, SW bump YOK). Hedef süre ≤ 1,5 sa.
  - Madde 0: tests/nd8_kapsam.mjs yazılır, "önce" tablosu v131-546 ile ölçülür.
  - tests/nd8_is_listesi.json: her katalog kalemi ve her kaynak bekleyen kayıt için grup, kimlik, öncelik (988 örnek + iskelet sıklığı), yerel mi (Türkiye'de satılan: Hitit, Thracian, Viking, BestMalz, BiraBurada vb.), şu anki durum. Kaan fixture'ından türeyen HİÇBİR alan yazılmaz (stokta var/yok bilgisi dahil; repo public).
  - Parti planı: kalemleri öncelik sırasıyla partilere böl. Ölçüt: bir parti 2 saati geçmesin (ilk parti yerel ürünler). Raporda parti sayısı, her partinin kalem sayısı ve tahmini süresi.
- ND8-2 — ALTYAPI (araştırma YOK). BM_ND8 bayrağı, madde 4 ekranı, madde 5 sentetik testleri, maya köprüsü testi iskeleti. Bayrak kapalıyken v131-546 birebir. HTML değişirse sw.js +1 (dalda). Hedef ≤ 2 sa.
- ND8-P1 … ND8-Pn — KAYNAK PARTİLERİ. Her parti iş listesindeki sırasıyla madde 1 + 2 + 3'ü uygular (paralel alt ajanlar, aynı ölçüt). 2 saat dolunca yarım kalem bırakılmaz: bitmiş kayıtlar commit edilir, kalanlar sonraki partiye. Her parti raporu: kapsam farkı (nd8_kapsam), yeni / kaldırılan kayıtlar, "muadili yok", "sırada".
- ND8-SON — madde 5 bağımsız doğrulama (40 kayıt + 10 "muadili yok"), AI4 kanıt paketi / A1 farkı, "sonra" tablosu, CLAUDE.md + SPRINT_GECMISI kaydı. Ardından Claude bulutta tam paketi koşar, kör 50 kayıt denetimini yapar, "main'e al" der.

## ND8-1 SONRASI KARARLAR (Claude + Kaan, 2026-11-30) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması: nd8_kapsam bulutta a1bb4fc ile yeniden koşuldu; iş listesi bayt bayt aynı (md5 ecd360e9…), fixture'lı "Stoğumla oluştur" dağılımı aynı (169 = 1 + 11 + 128 + 29; miktarı bilinmeyen katkı 7 hariç 162). İş listesinde fixture'dan türeyen alan 0; diff'te HTML / sw.js 0; anahtar / Firebase / httpbin 0.

1. KAPSAM (Kaan kararı): HEPSİ — 33 parti. Sıra planındaki gibi: P1–P5 yerel, sonra öncelik sırası. Her parti ayrı prompt, ayrı rapor.
2. İKİ YÖN: bir eşleme çiftinin iki yönü aynı partide ele alınır (yerel kalem işlenirken karşı yönün kaydı da — ör. pilsner → best_pils — o partide denetlenir ya da kurulur). Sonraki parti, bitmiş kaydı yeniden işlemez; iş listesinde durum güncellenir.
3. Kaynağı dolu kaydın fark metninde "(kaynak bekliyor)" kalmaz (wheat → torr_wh, thracian_wheat → torr_wh). ND8-2'de düzeltilir; aynı durumdaki her kayıt listelenir.
4. ND6 "kaynak bulunamadı" kararlı 6 kayıt: veri silinmez (bayrak kapalı = eski). BM_ND8 açıkken kullanılmaz; kalemde "kaynaklı muadil bulunamadı" notu. Karar yeniden tartışılmaz (EK 6).
5. 7 su tuzu anahtarı (cacl2, caco3, caso4, mgso4, nacl, nahco3, laktik): katalog kalemi değil, ND8 kapsamı dışı. Dokunulmaz; nd8_kapsam'da ayrı satırda gösterilir.
6. Hem malt hem katkı kataloğunda olan 5 kimlik (lak, flaked_wheat, flaked_rye, buckwheat, treacle): veri değişmez; ND8-2'de ikame motorunun grup ayrımını sınayan test eklenir; sayımda grup başına sayılmaya devam eder.
7. BM_ND8 AÇIKKEN: ikame motoru ve ekran yalnız kaynaklı ✅ / ⚠️, sınıf üyeliği ve "muadili yok" işaretini kullanır; kaynaksız ✅ / ⚠️ kullanılmaz (≈ aday ya da "alınacak"). KAPALIYKEN v131-546 birebir. Partiler sürerken canlı davranış değişmez; bayrak ND8-SON'dan sonra Claude'un "main'e al" kararıyla açılır.
8. "Muadili yok" işaretinin alan adı ND8-2'de kesinleşir; nd8_kapsam ona göre güncellenir.
9. Süre varsayımları P1'in gerçek süresiyle yeniden ayarlanır, parti planı güncellenir; hiçbir parti 2 saati geçmez.

## ND8-2 SONRASI KARARLAR (Claude, 2026-11-30) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması: tam paket bulutta 7912446 (tek kol, 3738 sn): 622 / 622. İlk koşuda kırmızı çıkan BUL2-SET, DOG1-SET ve AI4B-DONDUR bulut kopyasının sığ (geçmişsiz) olmasından; geçmiş indirilince üçü de yeşil. ND8_ONCESI'ndeki 10 dondurulmuş AI vakası ve 7 yeni ND8 vakası yeşil. Diff yalnız 6 beklenen dosya; anahtar / Firebase / httpbin 0.

10. Suş kodu köprüleri (ŞÜPHE 1):
   a) Ürün adında aynı suş kodu → ürün kimliği, muadil değil. BM_ND8 açıkken de kalır.
   b) ND6B "(=KOD)" satıcı beyanı → BM_ND8 açıkken YALNIZ o kalem için kaynaklı satıcı beyanı kaydı varsa kullanılır: satıcının ürün sayfası url + ≤ 15 sözcük alıntı, kayıt ⚠️, fark metninde "satıcı beyanı". Kaynak yoksa kullanılmaz. Kod değişikliği P1'in 0. adımında; kaynaklar ilgili partilerde.
11. stokYetersizMaya, bayrak açıkken "muadili yok" notunu okur (ŞÜPHE 2). Kod P1'in 0. adımında.
12. ND8-SINIF takma kayıt kuralı ("takma kayıt yalnız kalan eşi de üyeyse kabul") KABUL: ND7K Ö5 "stokta biri öbürünü karşılar" ile tutarlı (ŞÜPHE 3).
13. SW: dalda yayınlanmamış ara HTML değişiklikleri ayrı artırım istemez. main'e alma anında tek kontrol: dal sürümü canlıdakinden büyük (canlı v131-546).
14. "muadili yok" ile "bulunamadı" ayrımı: 'yok' yalnız ürünün gerçekten yerine geçenin olmadığına dair gerekçe varsa (ör. tek üreticinin özgün karışımı, belirli bir suş ya da tütsü maltı) yazılır. Yalnızca kaynak bulunamadıysa not 'bulunamadi' olur; 'yok' yazılmaz.
15. Süre (karar 9): P1 her kalem için gerçek süreyi ölçer; parti planı bu ölçümle yeniden hesaplanıp iş listesine yazılır.

## P1 SONRASI KARARLAR (Claude, 2026-11-30) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (97540de): diff yalnız 6 beklenen dosya; anahtar / Firebase / httpbin 0. Kendi kaynak kontrolüm: 7 rastgele kayıttan 4 sayfa açıldı (BEST Munich, Weyermann Melanoidin, BEST Caramel Pils, Weyermann CARAPILS); alıntıların hepsi sayfada birebir.

16. Baz ↔ Vienna ❌ (ŞÜPHE 1): TALIMAT'ın harfi geçerli — Vienna "kilnli" sınıfta, baz değil → yeni kayıtlarda ❌. ND6'nın 107 kararındaki ⚠️ emsaller değişmez (EK 6). P1'deki 6 ❌ kayıt kalır.
17. best_caramel_p ↔ carapils ⚠️ KABUL: katalogdaki carapils kaydı iki farklı sınıftan ürünü birleştiriyor (Weyermann CARAPILS = karamel malt sınıfı, Briess Carapils = dekstrin maltı). Fark metni ikisini de söylüyorsa ⚠️ doğru. Kaydın ayrılması katalog bulgusu (madde 20).
18. best_acid ↔ acid (ŞÜPHE 2): ND6'nın ❌ kararı sıvı aside (ad "Asit (Laktik/Fosforik)") verilmiş, ama kayıt yanlış kimliğe bağlı: katalogda acid = Acidulated Malt. Karar yeniden tartışılmıyor; kimlik hatası düzeltiliyor. Bayrak açıkken bu ❌ kayıt Acidulated Malt yolunu engellemez (parti katmanında "yanlış kimlik" notuyla kaldırılır). best_acid ↔ acid (asitli malt) yolu P2'de iki üreticinin sayfasından kurulur; acid > best_acid ters yönü de P2'de.
19. aloha / tnt "yok" KALIR (ŞÜPHE 4): Beer Maverick yetiştirici ya da tüccar ikame tablosu değil; TALIMAT'a göre tek başına ✅ / ⚠️ veremez. BarthHaas'ın kendi belgesinde "gizli tarif" ifadesi varsa ikinci kaynak olarak eklenir.
20. Katalog yan bulguları (ŞÜPHE 5) muadil kaydı değil: her parti bunları tests/nd8_parti/katalog_bulgu.json'a ekler (kimlik, alan, katalog değeri, kaynak değeri, url + alıntı). Katalog düzeltmesi ND8 sonrası ayrı görev; ND8'de katalog değeri değişmez.
21. HELD-OUT KORUMASI (ŞÜPHE 6, kural ihlali): P1'de bir alt ajan grep'i tests/ altında koşturdu, fixtures da tarandı. Bundan sonra:
   a) Her alt ajan promptuna AYNEN eklenir: "tests/fixtures/ klasörünü ve adında heldout geçen hiçbir dosyayı okuma, arama, listeleme. grep / rg / find / Glob kullanırken bu yolları hariç tut."
   b) Ana oturum da arama komutlarında tests/fixtures ve *heldout* yollarını hariç tutar.
   c) Raporda "held-out / fixtures erişimi: 0" satırı zorunlu; doğrulayıcı bunu kontrol eder.

## P2 SONRASI KARARLAR (Claude, 2026-12-01) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (746b9b4): diff yalnız 7 beklenen dosya; anahtar / Firebase / httpbin 0; doğrulayıcıya gösterilmeyen son düzeltme tek bir fark metni (bb_new_lager > mj_m54), içeriği kontrol edildi. Fermentis BE-256 sayfası açıldı: "Apparent attenuation 82-86%" birebir.

22. MAYA "DAVRANIŞ BELİRGİN FARKLI" ÖLÇÜTÜ (ŞÜPHE 1; TALIMAT'taki "belirgin" sözcüğünün sayısal karşılığı, Claude kararı): üreticilerin verdiği görünür zayıflama aralıklarının orta değerleri arasındaki fark ≥ 10 puan → ❌. < 10 puan → ⚠️, fark metninde iki aralık. Fenol: birinin üreticisi POF+ / fenolik, öbürününki POF− / fenolsüz diyorsa → ❌ (TALIMAT örneği); bir tarafta belirtilmemişse fenol karar ölçütü olmaz, fark metnine "belirtilmemiş" yazılır.
   - Bu ölçüt P1 ve P2'deki BÜTÜN maya kayıtlarına geriye dönük uygulanır; değişen kayıtlar raporda listelenir. BE-256 ↔ bb_belc / bb_belc_neipa33 (4 kayıt, orta fark 14 puan) → ❌.
23. wy3787 > bb_tripel (ŞÜPHE 2): bb_tripel'in kimliği yalnız satıcı stok koduna (DFJBE256) dayanıyor. Karar 22 ile yeniden değerlendir: fenol iki üreticide de açıkça belirtilmişse ve farklıysa ❌; değilse zayıflama orta farkına göre.
24. crf3 > bitter_roast ❌ ile ND6'nın ters yön ⚠️'sü arasındaki asimetri kabul (EK 6, ND6 kararları değişmez).
25. RENK KARŞILAŞTIRMASI orta değerlerle yapılır (P1'den beri uygulanan). Aralıklar örtüşmüyorsa fark metnine yazılır; karar değişmez. kristal_arpa ↔ best_caramel_p ✅ kabul.
26. Kimlik soruları (best_aromatic, emmer, bb_weissbier ↔ bb_wheat) katalog bulgusu; ND8 dışında.
27. BELLEK KAPISI: her test / ölçüm komutu, boş bellek < 2 GB ise çalışmadan çıkış koduyla durur (yazdırıp devam etmek yetmez). Bellek açılmazsa koşmadan commit + rapor.
28. P3 (hitit_bg'nin 2 kaydı) P4 ile aynı promptta işlenir; parti numaraları kaydırılmaz.

## P3+P4 SONRASI KARARLAR (Claude, 2026-12-05) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (07a3368): diff yalnız 8 beklenen dosya; anahtar / Firebase / httpbin 0. Doğrulayıcının bellek yüzünden koşamadığı ND8 vakaları bulutta 07a3368'de koşuldu: 10 / 10 → "askıda" kapandı. Kendi kaynak kontrolüm (rastgele 3 P4 kaydı): Crisp Amber "23-32 °L" birebir; BarthHaas Wye Challenger sayfasında "Sage · Banana · Tonka Bean · Artichoke · Earthy" listesi birebir; Hopsteiner Willamette sayfası onay beklediği için açılamadı (askıda, tek kayıt).

29. YEREL ÇEŞİT (vekil) KURALI (ŞÜPHE 1): Yerel ürünün üreticisi kaynakla "X çeşidi" diyorsa, X'in ikame tabloları o ürün için kullanılabilir (çeşit aynı). Sayısal değerler yerel ürünün kendi kaynağından; yoksa fark metninde "yerel ürünün değeri kaynaksız" ve en çok ⚠️. Üretici çeşit kimliğini söylemiyorsa vekil yasak. hitit_bg'nin P1 ve P3 kayıtları P5'te bu kurala göre tekleştirilir (biri ötekine uyar), değişen kayıtlar raporda.
30. be134 > wy3711 ❌ ile ND6'nın ters yön ⚠️'sü arasındaki asimetri kabul (EK 6; karar 24 ile aynı).
31. "SIRADA" kayıtlar (≈ 80): 429 → P6'nın sonundaki tek bir "sırada turu"nda, site başına dakikada en çok 1 istekle yeniden denenir. 403 → aynı bilginin başka kaynağı aranır (üreticinin PDF'i, başka tüccarın ikame tablosu). Bot korumasını aşmak YOK. Arşiv (web.archive.org vb.) kopyası kaynak sayılmaz (P3+P4 varsayımı kabul).
32. Malt renginde %25 sınırı tarifin istediği ürünün rengine göre hesaplanır; iki yönün farklı karar alması (c80 > c60 ✅, c60 > c80 ⚠️) KABUL.
33. Hop: ikame tablosu yoksa aroma tanımları örtüşse bile ⚠️ değil "bulunamadı" (P3+P4 varsayımı) KABUL — TALIMAT tablo şartı.
34. Aynı üretici PDF'i iki ürünün değerini veriyorsa ikinci kaynak aynı adres olabilir: KABUL. ND8-EKRAN ön koşul değişikliği KABUL (beklenen değer değişmedi). Bellek kapısının kabuk betiğinde olması KABUL.
35. KATKI ÖLÇÜTÜ (TALIMAT'ta katkı yok; P5'teki 178 katkı için Claude kararı, alt ajanlar kendi ölçütünü koyamaz):
   a) ✅: aynı madde, farklı marka ya da form; kaynak aynı madde olduğunu gösteriyor (ör. dekstroz ↔ glikoz monohidrat). Şekerlerde özüt / fermente olabilirlik değeri kaynakla ±%10 içinde; dönüşüm katsayısı fark metnine.
   b) ⚠️: aynı işlev, farklı form ya da yakın bileşim; miktar ayarı ve tat farkı kaynakla fark metninde (ör. DME ↔ LME, sakaroz ↔ dekstroz, taze ↔ dondurulmuş ↔ püre meyve, Irish moss ↔ Whirlfloc).
   c) ❌: farklı işlev ya da mekanizma (ör. fermente olan şeker ↔ laktoz; protein bağlayan ↔ polifenol bağlayan durulaştırıcı; kalsiyum klorür ↔ alçı — anyon etkisi farklı).
   d) Tat katkıları (meyve, baharat, bitki, kahve, kakao, ahşap): farklı madde → ❌ (tat kimliği farklı). Katalogda aynı maddenin başka formu yoksa not "yok", gerekçe "tat kimliği tek; aynı maddenin başka formu katalogda yok" (karar 14'ün 'yok' şartını bu gerekçe karşılar).
   e) Su ve proses kimyasalları: ✅ yalnız aynı bileşik (farklı hidrat formu → kütle dönüşümü fark metninde); başka bileşik ❌.
   f) Kaynak şartı ✅ / ⚠️ için aynen: url + ≤ 15 sözcük alıntı + karşılaştırılan sayı.

## P5 SONRASI KARARLAR (Claude, 2026-12-06) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (1e5ce77): diff yalnız 8 beklenen dosya; eklenen satırlarda anahtar / Firebase / httpbin 0. Bulutta 1e5ce77'de: ND8 10/10 · ND3 7/7 · ND6 28/28 · UYG 16/16 (CC'nin bellek yüzünden koşamadığı UYG "askıda"sı kapandı). Kendi kaynak kontrolüm (rastgele 3 P5 kaydı): Rahr Pale Ale "2.6 - 4.1°" birebir; BYO candi sayfasında iki alıntı birebir; Hopsteiner Sultana "Pineapple, pine, citrus" ve alfa 13,0–15,0 birebir. regresyon.mjs'teki iki ön koşul değişikliği KABUL (beklenen davranış aynı).

36. HOP TEK KURAL (P4 ↔ P5 farkı; TALIMAT "ana aroma tanımları örtüşmeli" + "aroma belirgin farklıysa ⚠️"):
   a) ✅ = bu yönde ikame tablosu + en az 2 ortak ana aroma notu (bir tarafın listesi ≤ 2 notsa onun bütün notları ortak olmalı). Tek ortak not → ⚠️.
   b) Tablo yalnız TERS yönde → ⚠️, fark metninde "tablo yalnız ters yönde" (TALIMAT "tek, zayıf kaynak"). P5'te bu yüzden "bulunamadı" kalan 23 kayıt P6'da ⚠️ yapılır (kaynak: ters yön kaydındaki tablo alıntısı); nugget > hitit_bg de ⚠️ yazılır.
   c) Tablo iki yönde de yok: kaynaklı aroma tanımlarında ortak not 0 → ❌ (TALIMAT), değilse "bulunamadı". P5'teki "aromaya bakılmadan bulunamadı" kayıtları kalır (yol açmıyor; geriye dönük iş yok).
   d) P4'ün 92 hop ✅ kaydı P6'da (a)'ya göre denetlenir: yalnız kayıtta zaten alıntılanmış aroma tanımlarıyla, yalnız ✅ → ⚠️ yönünde, yeni araştırma yok. Değişenler raporda.
37. STYRIAN KİMLİĞİ: katalog "styrian" = Savinjski Golding (katalog tanımı "Fuggles klonu"; BarthHaas'a göre Savinjski Fuggle soyu — ND3 kaydı). Tablo satırı "Savinjski" diyorsa kullanılır. Yalnız "Styrian Golding" diyorsa: aynı belge Celeia'yı ayrı adla sayıyorsa Savinjski kabul edilir, saymıyorsa "bulunamadı". Hopsteiner'in "Styrian Golding (Celeia)" yazdığı satır Celeia'dır. celeia / glacier / aurora / premiant ↔ styrian kayıtları P6'da bu kuralla yeniden değerlendirilir.
38. EKG VEKİLİ (karar 29'un uzantısı): bir kaynak East Kent Goldings'in Kent'te yetişen Golding çeşidi olduğunu söylüyorsa "Golding (UK)" ikame tabloları ekg için kullanılabilir; sayısal değerler EKG'nin kendi kaynağından. ekg > first_gold P6'da yeniden değerlendirilir.
39. dingemans_black ↔ Carafa: sınıf (kabuklu / kabuksuz) kaynakla belirlenemedi → "bulunamadı" KABUL. la_belle ↔ wlp670 ❌ KABUL (zayıflama orta farkı 11,5 ≥ 10 tek başına yeter).
40. KATKI EKLERİ (karar 35'in devamı; alt ajanlar kendi ölçütünü koyamaz):
   g) Aromalı şeker (bal, akçaağaç, melas, treacle, agave, candi şurubu) ↔ nötr şeker (sakaroz, dekstroz): ⚠️ (35b) — özüt dönüşümü + "aroma kaybolur / eklenir". bal ↔ sek ⚠️ KABUL. İki farklı aromalı şeker birbirine: ❌ (35d). İstisna: kaynak bileşim ortaklığı gösteriyorsa ⚠️ — melas ↔ treacle ⚠️ KABUL. akcaagac ↔ ham_bal ❌.
   h) Renkli şekerler / candi: renk orta değeri malt kuralıyla (karar 25 / 32: ≤ %25 → ⚠️, aşarsa ❌). candi_d45 ↔ koyu_candy (45 ↔ 180 SRM) ❌.
   i) Aynı bitki / meyvenin FARKLI KISMI ya da farklı işleme ürünü (kabuk ↔ meyve eti / suyu, yaprak ↔ kabuk, kakao kabuğu ↔ çekirdek, beyaz çay ↔ matcha, kakao yağı ↔ kakao) → ❌ (35d, tat kimliği farklı). Aynı kısmın formu (taze / kuru / donmuş / püre / toz / konsantre) → ⚠️ (35b). Bu kuralla: greyfurt_meyve ↔ greyfurt_kabuk, combava ↔ kaffir_lime, kakao_kavr ↔ kakao / kakao_toz, beyaz_cay ↔ matcha ❌.
   j) Aynı türün çeşitleri: belirgin tat farkı (acı ↔ tatlı biber) ❌ → jalapeno ↔ kirmizi_biber_tatli ❌; tat benzerliğini gösteren kaynak varsa ⚠️, yoksa "bulunamadı" (puturlu_bergamot KALIR).
   k) Meşe: farklı içkiye yatırılmış meşeler birbirine ❌ (35d). Sade meşe ↔ içkiye yatırılmış meşe ve bourbon ↔ viski meşesi: kaynak ev ölçeğinde yatırma yöntemini / dozu veriyorsa ⚠️, yoksa "bulunamadı" (P5 kayıtları KALIR).
   l) Canlı kültür katkıları (şampanya / şarap mayası, lacto, pedio): karar 22 (maya) uygulanır; farklı cins (Lactobacillus ↔ Pediococcus) ❌; ürün kimliği olmayan jenerik ad → "bulunamadı".
   m) Tahıl katkıları: aynı tahılın formu (flake ↔ ham ↔ ezme) ⚠️ (kaynakla özüt farkı); farklı tahıl ❌. Tür dışı (katkı ↔ malt) çift yazılmaz; iki türde aynı kimlik katalog bulgusu.
   n) Maltodekstrin ↔ laktoz: aynı işlev (fermente olmayan gövde), laktoz belirgin tatlı → kaynakla (fermente olabilirlik + tatlılık) ⚠️, kaynak yoksa "bulunamadı". 35c örneği (fermente olan şeker ↔ laktoz) bununla çelişmez.
   o) "YOK" NOTU 35c / 35e kalemlerinde de yazılır: kalemle aynı bileşik ya da aynı mekanizma katalogda yoksa (gerekçede bakılan adaylar sayılır). İstisna: aynı bileşik Su sekmesinde tuz olarak varsa (kalsiyum_klorur_k, kirec_caco3) not "bulunamadı" KALIR, gerekçe "aynı bileşik Su sekmesinde tuz olarak var" + katalog bulgusu. Bu kuralla P5'in 12 notu P6'da yeniden yazılır (lak ve maltodex (n)'ye göre).
   ❌ kararları kaynak + sayı şartı yüzünden YAZILMAZ; tabloda ✅ / ⚠️ duruyorsa "sil" (P5 uygulaması KABUL).
41. Katalog belirsizlikleri (dut_kuru türü, "Kayısı / Erik Kurusu" birleşik kalem, narenciye_toz içeriği, flaked_rye / flaked_wheat iki türde) → "bulunamadı" KABUL + katalog_bulgu.json'a eklenir.
42. KULLANICI METNİ: kalem gerekçesi ve fark metni ekranda görünüyor (HTML ≈ 30930). "ŞÜPHE", "Claude kararı", "görev metni", "ajan", "brief", "VARSAYIM", "doğrulayıcı" gibi süreç sözcükleri bu metinlere girmez; ŞÜPHE partinin suphe alanına yazılır. P6'da yazılanlar temiz; mevcut kayıtlar (P5 kalem 60 · kayıt 58, P4 kayıt 51, P3 kayıt 1) ND8-SON'da anlam değişmeden temizlenir (ör. karar 32'den sonra "VARSAYIM: yüzde …" → "yüzde tarifin istediği ürünün rengine göre").
43. SIRADA TURU AYRI PARÇA (P7): P6 yalnız kalemler + bu kararların uygulanması. Bütün partilerin "sırada" listesi (181 madde; 429 · 403 · 404 · belirsiz) P7'de TEK kuyruktan, site başına dakikada en çok 1 istekle, paralel ajan olmadan işlenir. Aynı "local_rate_limited" gövdesinin üç ilgisiz siteden gelmesi ortak bir ağ katmanını düşündürüyor (kanıtlanmadı): P7 önce bir kontrol sitesiyle bunu sınar. Alt ajanların kapalı listedeki sitelere istek atması (P5 brief ihlali) P6'da tekrarlanmaz: kapalı liste koşucu betikte zorunlu.
44. ND8-SON'a not: ND8-MOTOR ön koşulu (kaynaksız çift > 20) partiler ilerledikçe düşer; eşik yeniden düşürülmez, vaka sentetik kayıtla kurulur.

## P6 SONRASI KARARLAR (Claude, 2026-12-22) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (a30c009): diff yalnız beklenen 8 dosya; eklenen satırlarda anahtar / Firebase / httpbin 0; HTML'de yalnız ND8 parti satırı. regresyon.mjs sentetik çift değişikliği KABUL (karar 44'e uygun, kayıtlar geri alınıyor). Kaynak kontrolüm: Hop Alliance Mount Hood / Topaz / Celeia / Premiant satırları birebir; BarthHaas Topaz etiketleri "Grapefruit, Cherry, Orange, Tobacco, Peach" birebir; YouWish bal tozu "48% Honey Powder and 52% Maltodextrin", 32,6 g şeker birebir; YCH Cryo föyü "dosed at 40-50% of T-90" birebir. Testler CC'nin son commit'inde yeşil (ND8 10/10 · ND3 7/7 · UYG 16/16 · ND6 28/28).

45. VARSAYIMLAR KABUL: genel "citrus" ile adı geçen narenciye ortak not sayılır; ortak not tek kaynak çifti içinde sayılır (iki kaynağın listesi birleştirilmez).
46. AYNI BELGEDE ÖZEL SATIR genel satırdan önce gelir: ekg için belge EKG'yi ayrı satırda sayıyorsa o satır kullanılır, "Golding" satırı değil → ekg ↔ styrian ❌ KABUL (karar 38 yalnız belge EKG'yi ayrı saymıyorsa geçerli).
47. RENKLİ ŞEKERLER: 40h yalnız renkli şeker / şurup ↔ renkli şeker / şurup (candi, muscovado, light_brown, koyu candy) içindir. Renkli / aromalı ↔ nötr şeker 40g'dir (⚠️; renk ve tat kaybı fark metninde). P6 uygulaması (candi ↔ nötr ⚠️, muscovado ↔ light_brown 40h) KABUL.
48. ÇELİŞEN ÜRETİCİ DEĞERİ (mj_m31 ↔ wy3787 gibi): ölçüt iki değerle de hesaplanır; sonuç aynıysa o yazılır, değişiyorsa DAHA KISITLAYICI olan (❌) yazılır, fark metninde iki değer ve kaynakları belirtilir. mj_m31 ↔ wy3787 → ❌ (P7'de iki kaynakla yazılır).
49. PEKMEZ ve benzeri pişirilmiş / kaynatılıp koyultulmuş meyve şurupları "farklı işleme ürünü"dür (40i): meyve ↔ pekmez ❌ (yazılmaz; ✅ / ⚠️ duruyorsa "sil"). Pekmez ↔ nötr şeker 40g ile ⚠️ olabilir. P7'de P6 kayıtları düzeltilir. Pişirilmemiş konsantre / püre 40i'de "form"dur (⚠️).
50. ŞURUPLAR: sorgum ↔ rice_syrup 40g kapsamındadır (aromalı ↔ nötr): ⚠️ KABUL; 40m yalnız tahıl (flake / ham / ezme) içindir.
51. TÜR DIŞI TEK YOL: kalemin tek olası muadili başka türde kayıtlı aynı ürünse (ör. malt:muscovado ↔ katki:muscovado, malt:candy_drk, malt:light_brown, malt:bal) araştırma YAPILMAZ: not "bulunamadı", gerekçe "aynı ürün katalogda başka türde kayıtlı", katalog_bulgu.json'a çift kimlik olarak eklenir. P7'nin 44 kaleminin çoğu böyle.
52. AĞ: kapalı listedeki bir kuruluşun kardeş alan adları da kapalı sayılır. rahrbsg.ca ve cora.ucc.ie'den alınan kaynaklar KABUL (açık, resmi depolar; bot koruması aşılmadı), ama bir site 403 verince aynı kuruluşun başka adresi aynı turda denenmez; P7 kuyruğunda, aynı hız kuralıyla denenir.
53. B maddesi (66 ✅ → ⚠️) KABUL. Castle Malting föylerine dayanan alıntılar P7'de ilk sırada doğrulanır.

## P7 SONRASI KARARLAR (Claude, 2026-12-22) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (28df516): diff yalnız beklenen 8 dosya; eklenen satırlarda anahtar / Firebase / httpbin 0; HTML'de yalnız ND8 parti satırı. regresyon.mjs'teki üç ön koşul değişikliği KABUL (beklenen davranış aynı, sentetik / saklanan kayıtlar geri konuyor). Kaynak kontrolüm: Butik Bira BB-34 (%74–82, çökelme yüksek, 18–26 °C, "S-04 eşdeğer") tutuyor; Yakima Valley Target ikame satırı (Northern Brewer, Perle, Challenger) tutuyor. Liquid Culture sayfasını açamadım (askıda).

54. oyl004 > wlp001 → ✅. Makaleyi (J. ASBC 2022, doi 10.1080/03610470.2022.2110645) Claude açtı: "The fingerprints of Chico yeast strains WLP001, OYL-004, WY-1056, IY-A07 shared 15 identical sequence tags". İkinci kaynak ters yöndeki kayıtla aynı (omegayeast.com West Coast Ale I). Fark metninde "parmak izi aynı" denir, "genom aynı" DENMEZ.
55. mj_m31 ↔ wy3787 ❌ KALIR, askı kalkar: %82–92 değeri bugün iki satıcının ürün sayfasında da var (craftabrew.com, geterbrewed.com); %82–88 üreticinin kitapçığında.
56. ÇELİŞEN AROMA LİSTESİ (target > nbrewer): ortak not sayısı kaynak çiftine göre değişiyorsa karar 48 gibi kısıtlayıcı olan yazılır → ⚠️ KABUL.
57. STA1 / DIASTATICUS (güvenlik): yedek maya diastaticus (STA1+) ise ve istenen maya için kaynakta öyle bir beyan yoksa kayıt en çok ⚠️ olur (✅ olamaz) ve fark metni şu uyarıyla BAŞLAR: "Bu maya dekstrini de yiyebilir: FG günlerce aynı kalmadan şişeleme, şişe aşırı gazlanabilir ya da patlayabilir." Dayanak: Lallemand Best Practices – Diastaticus ("over-carbonation, exploding bottles or cans"). İki maya da diastaticus ise uyarı gerekmez. oyl200 ↔ k97 ⚠️ KALIR; k97 > oyl200 yönüne uyarı eklenir, oyl200 > k97 yönünde gerekmez. Diastaticus listesi yalnız kaynaklı beyandan çıkarılır (katalog, mevcut kayıt alıntıları, üretici sayfası); tahminle eklenmez.
58. Sayfası açılmayıp eski sonucu değişmeyen 22 madde, 15 "bulunamadı" ve kaynaksız kalan 9 aynı tür + 36 tür dışı çift KABUL: bayrak açıkken süzülür, ND8'i tutmaz. Yeni kaynak turu YOK.
59. Kuyruk dışı 8 istek bir kural ihlali (karar 43), sonuç kayıtlarını etkilemiyor; geriye dönük iş yok.
60. METİN TEMİZLİĞİ (karar 42'nin tam ölçüsü): kural yalnız "ŞÜPHE / VARSAYIM" değil, "karar 22" gibi görev içi numaralar da ekrana çıkmaz. Claude ölçümü (fark + detay, "sil" hariç): P5 213 · P4 120 · P2 12 · P1 2 · P3 1 kayıt; kalem gerekçesi P5 58 · P4 2. ND8-SON'da hepsi temizlenir ve ND8-VERI'ye "ekran metninde süreç sözcüğü 0" denetimi eklenir.

## ND8-SON SONRASI KARARLAR (Claude, 2026-12-22) — yukarıdakilerle çelişirse BU bölüm geçerli — YAYIN GÖREVİ

Claude doğrulaması (f526c30): diff beklenen 11 dosya, anahtar 0. Tam regresyon bulutta bayrak varsayılanı AÇIK yapılarak koşuldu (yerel, commit yok, 4333 sn): 625 vakada 592 geçti, 33 kırmızı. 33'ün 28'i eski MUADIL tablosunu bekliyor; bu 28 vaka eski tabloyla (nd8Kapat) yeniden koşuldu: 28/28 geçti. Kalan 5'i ND8 vakaları (varsayılan KAPALI bekliyor). Yeni tablonun bozduğu başka davranış bulunmadı; tek gerçek kusur madde 62.
Kaynak denetimi: rastgele 50 kayıttan 26'sının bütün değerleri, 7'sinin bir tarafı web aramasıyla karşılaştırıldı, çelişki 0 (tam bakılan ✅ 13/13). 17 kayda bakılmadı. Bu denetim KÖR DEĞİL (kararları görerek yapıldı); planlanan kör alt ajan denetimi yarıda durduruldu. CC doğrulayıcısının kör 40 kaydı (yanlış 0) ile birlikte yayın için YETERLİ.

61. YAYIN: BM_ND8 varsayılanı AÇIK (`{ muadil:true }`), main'e hızlı ileri alma, SW CACHE_VERSION main'dekinden büyük. Geri dönüş yolu: varsayılanı false yapmak.
   Testler: şu 28 vaka ND8_ONCESI'ne gerekçesiyle eklenir, vakaların kendisi DEĞİŞMEZ: BX1-GIRIS, BX2-YOK, BX3-AI, BZ1-OLCUM-KILIDI, ND2-ALIAS, ND2-MUADIL, ND3-ONERI, ND3-MUADIL, ND4-MUADIL, UYG1-MOTOR, UYG2-MAYA, UYG2-NOT, KAT1-SEPET, KAT1-RENKMETIN, KAT1-HOPKAYNAK, CEV2-MAYA, AI5E, AI1-HUKUM, ISK2-SIRA, ISK1-HOPESIK, ND6-KAPALI, ND6-MUADIL, ND3-MUADIL-ND6, UYG2-MAYA-ND6, CEV2-MAYA-ND6, ND6B-KOD, ND6-KAPALI-ND7, ND7K-URUN-VERI.
   ND8-VERI, ND8-MOTOR, ND8-EKRAN, ND8-KAPALI, ND8-BEYAN: varsayılan AÇIK beklenir; "kapalı" ölçümleri başta açıkça kapatıp sonda AÇIK bırakır. Beklenen davranış gevşetilmez.
62. SATICI BEYANI ÖNCE (gerçek kusur): US-05 satırında stokta S-04 ve BB-35 varken motor S-04'ü öne koyuyor (Claude ölçümü "3:s04 3:bb35"), oysa BB-35 US-05 eşdeğeri diye satılıyor. Bayrak açıkken maya ⚠️ (derece 3) adaylarında olumlu "satıcı beyanı" kaydı diğer ⚠️'lerin önüne geçer; derece ve işaret DEĞİŞMEZ (✅ olmaz). İfade için beyanKayit'taki mevcut düzenli ifade kullanılır. Yeni vaka: ND8-BEYAN'a madde.
63. malt:buckwheat ve maya:la_sour_pitch notu "bulunamadı" olur (karar 51).
64. 404 veren eski Weyermann PDF adresi (13 kayıt): yeni ..._Crop2026.pdf açılır, değer orada aynıysa adres değiştirilir; aynı değilse kayıt raporlanır, değiştirilmez.
65. Ortak sözcüğü alıntıda görünmeyen 6 ⚠️ hop kaydı (columbus>summit, tettn>tradition, tradition>callista, strisselspalt / willamette / hrtau > aramis): sözcük kayıttaki kaynaklardan birinde varsa alıntıya eklenir, yoksa sözcük metinden çıkarılır. İşaret ⚠️ kalır.
66. wy1056 ↔ wlp001 ve wy1056 ↔ oyl004 → ✅ (dört kayıt). Dayanak karar 54'teki hakemli makale; ikinci kaynak aynı yazarın ASBC 2022 posteri DEĞİL (bağımsız sayılmaz). Metin "parmak izi aynı" der, "genom aynı" demez. US-05 ve BRY-97 bu gruba GİRMEZ. IY-A07 katalogda yok.
67. ŞİŞE GÜVENLİĞİ: STA1 uyarısı ≈ (derece 4) maya adayında da gösterilir (yedek STA1+, istenen değilse). ha18 listeye eklenir (Fermentis: glukoamilaz içerir; aynı uyarı metni).
68. oyl200 katalog zayıflaması %75–80 ↔ Omega %82–100: KATALOG DÜZELTME işine (KUCUK1). Bu turda dokunulmaz.
69. 🔗 etiketi: "(web arşivi)" yalnız adres web.archive.org ise yazılır (HTML ≈ 30898).
70. Ekranda ham katalog kimliği gösteren 36 metin ("smoked_oak>smoked" gibi) ürün adına çevrilir; ND8-VERI'ye "ekran metninde ham kimlik 0" denetimi eklenir.
71. Dosya boyutu 5,40 → 7,00 MB KABUL (sıkıştırılmış aktarım 1,64 → 1,84 MB).

## MAIN'E AL KARARI (Claude, 2026-12-22) — yukarıdakilerle çelişirse BU bölüm geçerli

Claude doğrulaması (cc68fa5): diff beklenen 12 dosya, anahtar / Firebase 0. Bulutta TAM REGRESYON 625/625 (tek kol, 4823 sn, bayrak varsayılanı AÇIK). Kendi betiğimle ilk açılış ölçümü: sayfa hatası 0 · yedek adı yerine ham kimlik 0 · 404 veren eski Weyermann adresi canlı tabloda 0 · stokta S-04 + BB-35 varken US-05 satırında BB-35 önde · HA-18 özellik benzeri (≈) çıkınca şişe uyarısı görünüyor. İşareti değişen kayıt yalnız karar 66'nın dördü.

72. CC'nin DUR'u DOĞRU karardı; bulgu düzeltildi, engel KALKTI → MAIN'E ALINIR.
73. 28 yerine 30 vaka (ND2-ALIAS-ND6, ND2-ALIAS-ND6-ND7): KABUL, karar 66'nın sonucu.
74. HA-18 istenirken La Belle / BE-134 yedeğinde uyarı çıkmaması: KABUL (HA-18 de dekstrini yiyor).
75. Karar 66'nın makale cümlesi askıda DEĞİL: Claude özeti P7'de açıp cümleyi gördü (karar 54).
76. AI hükmü ≈ yolunda şişe uyarısı YOK (kodda doğrulandı: A1.muadilDerece → _bmBenzerlik, uyarı eklenmiyor). Yayını tutmaz, çünkü canlı sürümde bu uyarı hiç yok; KUCUK1'in İLK maddesi.

## KUCUK1'E AKTARILACAK NOTLAR (Claude, 2026-12-09 — ND8 kapsamı DIŞI, ND8 bitince KUCUK1 görevine taşınır)
- Köpük kuralı hatası (HTML ≈ 21360–21382) · Su ppm hesabında hacim notu · arama noktalamayı yok saymıyor ('mt hood').
- Kızıl Çavdar Maltı (Hitit): katalog r:187 °L DOĞRU (hititmalt.com ürün sayfası "EBC 490-500", %1–5); muadil metinlerindeki "~28°L" ve "Kızıl Çavdar ✓ CaraMunich I" YANLIŞ (UYG2 açık işi kapanır). Karamela Arpa (Hitit) EBC 265–310, %1–10 → katalog r:109 tutarlı.
- Su mineralleri muadili "CaCl₂ ✓ CaSO₄" gösteriyor (anyon etkisi farklı; karar 35c ile çelişir) — su tuzları ND8 dışı kaldığı için ayrı düzeltme.
- Hesap ▸ Su Hesabı all-in-one cihaz (Bulldog) için yanıltıcı: tahıl azken üst plaka için gereken ölü hacmi hesaba katmıyor (Grainfather: 4,5 kg altı ek su), kaynatma kaybı 0,9 L/sa sabit. Kaan'ın 09.12 ölçümleri: 13 + 5 L su → yıkama sonrası 15 L (70 °C) → 60 dk kaynatma sonu 12 L → fermentöre 11 L, OG 1.054 (tasarım 1.061, verim ≈ %49).
- Reçete malt satırında `_ad` alanı id değişince güncellenmiyor (Kabir Milk Stout: id vienna / _ad "Munich Malt (Hitit)", id kizil_rye / _ad "CaraMunich I") — kart doğru gösteriyor, veri eski adı taşıyor.
- Tahıl Analizi Vienna'yı "Münih %27" diye adlandırıyor; "Roast %4" Chocolate + Carafa'yı (%12) saymıyor.
- Brewday modu: Kaan "karışık ve düzgün çalışmıyor" dedi (09.12), yanlışlıkla başlattı, demlemeyi sohbetten yürüttü. Durum 'aktif' olan reçete "Planlananlar" sekmesinde, "Aktif 0" görünüyor. Brewday kullanılabilirlik turu gerekli (Kaan'dan hangi adımda takıldığı sorulacak).
- oyl200 katalog zayıflaması %75–80 ↔ Omega %82–100 (karar 68).
- ÖNCELİK 1 (şişe güvenliği): AI asistanının ≈ yolunda (A1.muadilDerece, "özellik") STA1 uyarısı yok (karar 76).
- mel > thracian_ruby metninde "(gelen kayıt)" iç ifadesi.
