#!/usr/bin/env node
// SPRINT ND8 — parti kayıtlarını HTML'e yazar. Kaynak: tests/nd8_parti/P*.json (sırayla; sonraki parti öncekini ezer).
//   kayit → window._BM_ND8_MUADIL['X>Y'] = { k, fark, detay, kaynak, kaynak2, parti }
//   kalem → window._BM_ND8_KALEM['tip:id'] = { durum, gerekce, kaynak:[…], parti }
// Yalnız /*ND8_PARTI_BAS*/ … /*ND8_PARTI_SON*/ arasındaki TEK satır değişir (ilk çalıştırmada "window._BM_ND8_KALEM = {};" satırının yerine kurulur).
// Her iki tablo da yalnız BM_ND8.muadil açıkken uygulanır (karar 7). Kullanım: node tests/nd8_parti_yaz.cjs [--kontrol]
const fs = require('fs'), path = require('path');
const KOK = path.resolve(__dirname, '..'), F = path.join(KOK, 'Brewmaster_v2_79_10.html'), D = path.join(__dirname, 'nd8_parti');
const dosyalar = fs.readdirSync(D).filter(f => /^P\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)));
const M = {}, K = {};
dosyalar.forEach(f => { const P = JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
  Object.keys(P.kayit || {}).forEach(c => { const y = P.kayit[c], r = { k: y.k, parti: y.parti || P.parti }; if (y.k !== 'sil') { r.fark = y.fark; r.detay = y.detay || ''; r.kaynak = y.kaynak; if (y.kaynak2) r.kaynak2 = y.kaynak2; if (Array.isArray(y.kaynaklar) && y.kaynaklar.length > 2) r.kaynaklar = y.kaynaklar; } if (y.not) r.not = y.not; M[c] = r; });
  Object.keys(P.kalem || {}).forEach(a => { const n = P.kalem[a]; K[a] = { durum: n.durum, gerekce: n.gerekce, kaynak: n.kaynak || [], parti: n.parti || P.parti }; }); });
const satir = '/*ND8_PARTI_BAS*/window._BM_ND8_KALEM = ' + JSON.stringify(K) + '; window._BM_ND8_MUADIL = ' + JSON.stringify(M) + ';/*ND8_PARTI_SON*/';
let s = fs.readFileSync(F, 'utf8');
const re = /\/\*ND8_PARTI_BAS\*\/[^\r\n]*\/\*ND8_PARTI_SON\*\//g, n = (s.match(re) || []).length;
if (n > 1) { console.error('ABORT: işaret ' + n + ' kez'); process.exit(1); }
if (n === 1) s = s.replace(re, () => satir);
else { const a = 'window._BM_ND8_KALEM = {};', m = s.split(a).length - 1; if (m !== 1) { console.error('ABORT: ilk kurulum çapası ' + m + ' kez'); process.exit(1); } s = s.replace(a, () => satir); }
if (process.argv.includes('--kontrol')) { const eski = fs.readFileSync(F, 'utf8'); console.log(eski === s ? 'AYNI' : 'FARKLI'); process.exit(eski === s ? 0 : 1); }
fs.writeFileSync(F, s);
console.log('yazıldı: ' + dosyalar.join(', ') + ' → kayıt ' + Object.keys(M).length + ' · kalem notu ' + Object.keys(K).length);
