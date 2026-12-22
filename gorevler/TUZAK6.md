# TUZAK6 — tuzak seti sürüm 6'yı bağla + AI yolunda şişe uyarısı (gerçek AI çağrısı YOK)

Claude, 2026-12-22. Bağlam: ND8 (SW v131-547) kaynaksız ✅ muadil kayıtlarını kaldırdı; tests/tuzak_seti.json (sürüm 5) içindeki 93 istemin 8'inde beklenen hüküm eskidi. Yeni set hazır: tests/tuzak_seti_v6.json (Claude yazdı). Planda "tuzak v5" diye geçen iş budur; dosyadaki set zaten sürüm 5 olduğu için yeni sürüm 6'dır.

## Set (Claude yazdı — CC DEĞİŞTİRMEZ)
- md5 738b6ef29fcfba0bf5bcf5e00d33116e · istemler 9ca43d14/68561 · tabanlar 209ce5a4/3776 · puanlama 17cb3d66/5314 (AD.kontrolKodu, JSON.stringify).
- Sürüm 5'ten farkı: C01, C02, C05–C08 çıktı; C13–C18 girdi; K02 ve K14'te yalnız beklenen; yeni taban 'apaw'. Kalan 85 istem birebir.
- Claude ölçümü (c5b89bd, AI'sız çözüm): beklenen hükmü olan bütün istemlerde uygulama = beklenen; C grubu 12/12 ✅.
- tests/tuzak_seti.json (sürüm 5) SİLİNMEZ ve DEĞİŞMEZ: dondurulmuş vakalar onu kullanır.

## Maddeler
1. Doğrulama turu (AD) yeni seti kullanır: AD.URL = 'tests/tuzak_seti_v6.json', AD.SET_SURUM = 6, AD.PUANLAMA = setteki 'puanlama' ile birebir. AD.KAPI null kalır. Kart metnindeki istem sayısı 93, sürüm 6.
2. Eski 🧪 tuzak koşucusu (T3): T3.SET_URL de v6'ya döner (K hariç 70 istem; ön kontrol C12 sette duruyor). Koşu mantığı değişmez.
3. ŞİŞE GÜVENLİĞİ (ND8 karar 76): A1.muadilDerece "özellik" (≈) döndürdüğünde, tip maya, yeni maya BM_ND8.STA1 listesinde ve eski maya listede değilse fark metninin başına BM_ND8.SISE_UYARI gelir (hüküm satırında ve AI paketinde görünür). Koşul: BM_ND8.muadil açık. Metin ve liste mevcut sabitlerden okunur, kopyalanmaz. ⚠️ yolundaki satır 140 karakterde kesiliyor; uyarı metni kesilmeden sığmalı (test et), sığmıyorsa yalnız uyarı için kesme kaldırılır.
4. Testler: yeni TUZAK6-SET (imzalar, grup sayıları A 24 · B 10 · C 12 · E 8 · T 16 · K 23, kalan 85 istem sürüm 5 ile birebir, set.puanlama === AD.PUANLAMA, kasıtlı bozma → koşu başlamaz) · yeni TUZAK6-COZUM (varsayılan bayraklarla 93 istem AI'sız çözülür: çözüm ve beklenen hüküm uyumsuzluğu 0, C 12/12 ✅; çözüm parmak izi rapora) · şişe uyarısı vakası (ör. US-05 → HA-18 değil, tabloda kaydı OLMAYAN bir ≈ çift; bayrak kapalıyken uyarı yok). Sürüm 5 puanlama kilidini sınayan eski vakalar (DOG4-SET, DOG4-MOCK vb.) kilit için v6'yı kullanır; sürüm 5 parmak izi maddeleri aynen kalır. Beklenen davranış gevşetilmez.
5. CLAUDE.md: satır 4 dosya boyutu / satır sayısı / SW güncel değerle · SIRA satırından ND8 çıkar, "tuzak v5" → "tuzak v6 (YAPILDI)", sıradaki KUCUK1 → FB1 · set imzaları satırına v6 eklenir · "AI4 doğrulama turu tuzak v5'e kadar KOŞULAMAZ" cümlesi güncellenir: yayından sonra KOŞULABİLİR, Kaan'ın düğmesiyle.

## Kurallar
- Üç donmuş imza AYNI: 2c9ebd9f-32461 · 92f59a3c-5776 · 6d7e6c6e-35582. A1 farkı 0.
- Gerçek Anthropic API çağrısı YOK. SW CACHE_VERSION +1 (v131-547'den büyük).
- Set metni, beklenen ve puanlama metni değişmez. Uyumsuzluk çıkarsa seti düzeltme, DUR ve kanıtla raporla.
