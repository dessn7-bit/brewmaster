#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════
// SPRINT ND8 (0) — MUADİL KAPSAM ÖLÇÜMÜ (ağ kapalı, gerçek API YOK, Firebase YOK)
//
//   node tests/nd8_kapsam.mjs                    → önce/sonra tablosu (uygulamanın varsayılan bayraklarıyla)
//   node tests/nd8_kapsam.mjs --json             → yalnız JSON
//   node tests/nd8_kapsam.mjs --liste=<dosya>    → iş listesi + parti planı yazılır (tests/nd8_is_listesi.json)
//   node tests/nd8_kapsam.mjs --stoksuz          → fixture'lı ikinci sayfa açılmaz ("Stoğumla oluştur" bölümü atlanır)
//
// İKİ SAYFA: (1) TEMİZ sayfa (localStorage boş, fixture YOK) → katalog, MUADIL, sınıf, 988 örnek, iskelet, İŞ LİSTESİ.
//            İş listesindeki hiçbir alan Kaan'ın fixture'ından türemez (stokta var / yok dahil).
//            (2) FIXTURE'LI sayfa → yalnız "Stoğumla oluştur" dağılımı; çıktıya YALNIZ SAYILAR girer, dosyaya yazılmaz.
//
// Kalem durumu (en iyi yol; birbirini dışlar):
//   ok        = en az bir KAYNAKLI ✅ kayıt (MUADIL[id], hedef aynı türde katalogda, kaynak.url dolu)
//   uyari     = kaynaklı ✅ yok, en az bir KAYNAKLI ⚠️ kayıt
//   yok_isaret= kaynaklı yol yok, "muadili yok" işareti (BM_ND8.muadilYok['tip:id'] — ND8-2'de gelir; bugün 0)
//   bekliyor  = kaynaklı yol yok, kaynaksız ✅ / ⚠️ kaydı var (ND6 "(kaynak bekliyor)" ya da eski kaynaksız ⚠️)
//   yolsuz    = hiçbir yolu yok (yalnız ❌ / tür dışı kayıt ya da hiç kayıt yok)
// Sınıf kalemi: yol = üyelik kuralı (üye sayısı > 0); üyesi olmayan sınıf "yolsuz".
// ═══════════════════════════════════════════════════════════════════════════
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KOK = path.resolve(__dirname, '..'), HTML_AD = 'Brewmaster_v2_79_10.html', PORT = 8761, TABAN = 'http://127.0.0.1:' + PORT;
const argv = process.argv.slice(2);
const arg = ad => { const a = argv.find(x => x === '--' + ad || x.startsWith('--' + ad + '=')); return !a ? null : a.includes('=') ? a.split('=').slice(1).join('=') : true; };
const JSON_CIKTI = !!arg('json'), LISTE = typeof arg('liste') === 'string' ? arg('liste') : null, STOKSUZ = !!arg('stoksuz');
const ND8 = typeof arg('nd8') === 'string' ? arg('nd8') : LISTE ? 'kapali' : null; // SPRINT ND8-2: --nd8=acik|kapali → BM_ND8.muadil (yoksa uygulamanın varsayılanı)
if (LISTE && ND8 === 'acik') { console.error('--liste yalnız BM_ND8 KAPALI üretilir (iş listesi veri düzeyidir; açıkken kaynaksız kayıtlar tablodan süzülür)'); process.exit(2); }
// SPRINT ND8-2 (karar 5): su tuzu / asit anahtarları katalog kalemi değil, ND8 kapsamı DIŞI — iş listesine girmez, ayrı satırda sayılır
const SU_TUZU = ['cacl2', 'caco3', 'caso4', 'mgso4', 'nacl', 'nahco3', 'laktik'];

// ── parti planı varsayımları (VARSAYIM; ND8-P1'in gerçek süresiyle yeniden ayarlanır) ──
// Karar 9 / 15 — ND8 P1 ÖLÇÜMÜ (2026-11-30): 19 kalem, 4 paralel alt ajan; ajan süreleri 672 / 1245 / 499 / 799 sn (toplam 3215 sn = 53,6 dk, kalem başına ≈ 2,8 dk;
//   araştırma duvar saati 21 dk). P1'in eski tahmini 325 dk işti → gerçek ≈ 0,165 katı. Yeni varsayım: kayıt 1 dk · yeni yol 2 dk · sınıf 1 dk (sınıf ölçülmedi, aynı oranla).
//   Birleştirme (derleme + test + bağımsız doğrulama + commit) ölçülen P1 değeriyle 45 dk; 15 dk pay. P2'nin gerçek süresiyle yeniden bakılır.
// ND8 P2 ÖLÇÜMÜ (2026-11-30): 58 kalem, 6 paralel alt ajan; ajan süreleri 1331 / 1848 / 1108 / 655 / 891 / 1247 sn (toplam 7080 sn = 118 dk, kalem başına ≈ 2,0 dk;
//   araştırma duvar saati ≈ 31 dk). P2 planı (kayıt 1 · yol 2) 195 dk iş öngörmüştü → gerçek ≈ 0,6 katı; P1 aynı varsayımla ≈ 0,83 katıydı (plan 65 dk, gerçek 53,6 dk; doğrulayıcı düzeltmesi). Birlikte (54 + 118) / (65 + 195) ≈ 0,66.
//   P1 + P2 birlikte: kayıt 0,7 dk · yeni yol 1,4 dk (P2 için ≈ 136 dk öngörür, gerçek 118; P1 için ≈ 47, gerçek 54). Sınıf 0,7 dk (ölçülmedi, aynı oranla).
//   Ajan sayısı 6 (P2 gibi); birleştirme 45 dk (P1 ölçümü ≈ 34 dk + P2 daha büyük parti); 15 dk pay.
// ND8 P3 + P4 ÖLÇÜMÜ (2026-12-05): 204 kalem, 6 paralel alt ajan + 1 hop uzlaştırma ajanı; ajan süreleri 1416 / 1847 / 1747 / 1467 / 1108 / 1224 + 1254 sn
//   (toplam ≈ 10060 sn = 168 dk; araştırma duvar saati 13:42 → 14:28 ≈ 46 dk). Eski plan (kayıt 0,7 · yol 1,4) P4 için 358 dk iş öngörmüştü → gerçek ≈ 0,47 katı.
//   Kalem başına süre ÖLÇÜLEMEDİ: ajanlar üretici sayfalarını toplu indirip kalemleri toplu yazdı (bas/bit farkı yazma süresi). Yeni varsayım: kayıt 0,35 · yol 0,7 · sınıf 0,35 dk.
//   Birleştirme 60 dk (çelişki uzlaştırma + derleme + test + doğrulayıcı; P4'te ölçülen ≈ 60 dk); 15 dk pay.
// ND8 P5 ÖLÇÜMÜ (2026-12-06): 315 kalem (katkı 178 · maya 51 · malt 41 · hop 33 · sınıf 12), 6 paralel alt ajan; ajan süreleri 1191 / 1525 / 1500 / 1115 / 1225 / 1139 sn
//   (toplam 7695 sn = 128 dk; araştırma duvar saati 15:10 → 15:35 ≈ 26 dk). Plan (kayıt 0,35 · yol 0,7 · sınıf 0,35) P5 için 270 dk iş öngörmüştü → gerçek ≈ 0,475 katı.
//   Kalem başına süre yine ÖLÇÜLEMEDİ (toplu indirme + toplu yazma). Yeni varsayım: kayıt 0,17 · yol 0,33 · sınıf 0,17 dk.
//   UYARI: P5 katkı ağırlıklıydı; 178 katkının çoğu karar 35d kısayoluyla (araştırmasız "farklı madde") kapandı → malt / hop / maya ağırlıklı bir parti için iyimser olabilir.
//   Birleştirme 60 dk KALDI: P5'te ölçülen taban 56 dk (ajanlar bittikten sonra derleme + alıntı denetimi + testler 24 dk · bağımsız doğrulayıcı 32 dk).
//   Doğrulayıcı düzeltme turu AYRICA sürdü: 16:32'de başladı, 17:00 itibarıyla 28 dk (düzeltme + testler + yeniden doğrulama; başka oturumun bellek kullanımı yüzünden ≈ 5 dk test beklemesi dahil;
//   son küçük tur bu ölçüme dahil değil) → düzeltme turu çıkan parti 2 saati aşabilir.
// ND8 P6 ÖLÇÜMÜ (2026-12-22): 112 kalem + karar 36–40 masa işi, 6 paralel alt ajan; araştırma duvar saati ≈ 09:19 → 09:33 (≈ 14 dk; ajan başına süre kaydedilmedi). Plan 62 dk iş / 6 ajan ≈ 10 dk öngörmüştü → sabitler DEĞİŞMEDİ.
//   P7 (karar 43) bu modele uymaz: tek kuyruk, site başına dakikada en çok 1 istek → süreyi istek sayısı belirler.
// ND8 P7 ÖLÇÜMÜ (2026-12-22): 94 açık madde + 44 kalem, tek kuyruk (+ kuyruk dışı 8 istek), alt ajan yok; süreyi istek sayısı değil en uzun tek site listesi (45 Castle Malting adresi, dakikada 1) belirledi → sabitler DEĞİŞMEDİ.
const SURE = { kayitDk: 0.17, yeniYolDk: 0.33, sinifDk: 0.17, ajan: 6, birlesDk: 60, payDk: 15, partiDk: 120, olcum: 'P5 2026-12-06, P6 2026-12-22, P7 2026-12-22' };
const PARTI_IS_DK = (SURE.partiDk - SURE.birlesDk - SURE.payDk) * SURE.ajan; // bir partiye sığan tek iş parçacığı dakikası (15 dk tahmin payı bırakılır)

function fixtureYukle() {
  for (const yol of [path.join(__dirname, 'fixtures', 'brewmaster_yedek_2026-06-26.json'), process.env.BM_FIXTURE || ''].filter(Boolean)) {
    if (!fs.existsSync(yol)) continue;
    const p = JSON.parse(fs.readFileSync(yol, 'utf8')); if (!p || !p.data) continue;
    const ALLOW = /^(bm_|kabir_|_orig|acc_|KR$)/, DISLA = /^(bm_sync_v1|bm_sync_ts_v1|bm_push_sub|bm_draft_v1|bm_alarm_sentkeys_v1|bm_hata_log_v1)$/, seed = {};
    for (const k of Object.keys(p.data)) if (ALLOW.test(k) && !DISLA.test(k) && typeof p.data[k] === 'string') seed[k] = p.data[k];
    return seed;
  }
  return null;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };
function sunucuKur() {
  return new Promise((coz, hata) => {
    const s = http.createServer((req, res) => {
      try {
        const u = decodeURIComponent(req.url.split('?')[0]);
        if (u === '/sw.js') { res.writeHead(404); res.end(); return; }
        const p = path.join(KOK, u === '/' ? HTML_AD : u);
        if (!path.normalize(p).startsWith(path.normalize(KOK)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
        const buf = fs.readFileSync(p);
        res.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Content-Length': buf.length, 'Cache-Control': 'no-store' }); res.end(buf);
      } catch (e) { res.writeHead(500); res.end(); }
    });
    s.on('error', hata); s.listen(PORT, '127.0.0.1', () => coz(s));
  });
}

// ── (1) TEMİZ sayfa: katalog + MUADIL + sınıf + örnek + iskelet ──
function olcTemiz(SU_TUZU) {
  const KAT = { malt: MALTLAR, hop: HOPLAR, maya: MAYALAR, katki: KATKILAR };
  const idTip = {}; Object.keys(KAT).forEach(t => KAT[t].forEach(k => { if (k && k.id) (idTip[k.id] = idTip[k.id] || []).push(t); }));
  const var_ = (t, id) => KAT[t].some(k => k && k.id === id);
  // SPRINT ND8-2 (karar 8): kalem notu window._BM_ND8_KALEM['tip:id'] = { durum:'yok' | 'bulunamadi', gerekce, kaynak } — 'yok' = muadili yok (yol sayılır)
  const KN = (window.BM_ND8 && (window.BM_ND8.muadil || window.__nd8Liste)) ? (window._BM_ND8_KALEM || {}) : {}, /* kalem notu uygulamada yalnız bayrak açıkken etkili → kapalı ölçümde okunmaz (iş listesi üretiminde okunur) */ yokIsaret = (t, id) => !!(KN[t + ':' + id] && KN[t + ':' + id].durum === 'yok');
  // karar 4: ND6 "(kaynak bulunamadı)" kararlı kaydı olan kalem (bayrak açıkken bu kayıtlar süzülür → BM_ND8._suzulen'den de okunur)
  const bulunamadiKayit = {}; Object.keys(MUADIL).forEach(id => (MUADIL[id] || []).forEach(m => { if (m && / \(kaynak bulunamadı\)$/.test(String(m.fark || ''))) bulunamadiKayit[id] = 1; }));
  ((window.BM_ND8 && window.BM_ND8._suzulen) || []).forEach(x => { if (/ \(kaynak bulunamadı\)$/.test(String(x[1].fark || ''))) bulunamadiKayit[x[0]] = 1; });
  const bulunamadiMi = (t, id) => !!((KN[t + ':' + id] && KN[t + ':' + id].durum === 'bulunamadi') || bulunamadiKayit[id]);
  const kaynakli = m => !!(m && m.kaynak && m.kaynak.url);
  const isaret = m => { const f = String(m && m.fark || '').trim(); return f.indexOf('✅') === 0 ? 'ok' : f.indexOf('⚠️') === 0 ? 'uyari' : f.indexOf('❌') === 0 ? 'yanlis' : 'diger'; };
  // yerel = Türkiye'de satılan ürünün KENDİ kaydı; yerelUretici = jenerik (çok üreticili) kayıt, üretici listesinde bu markalardan biri var
  //   maya: kimlik bb_ ya da ad markayı taşır · hop: grup 'Türk', ad '(TR)' ya da ad markayı taşır
  //   malt / katkı: üretici alanı (parantez dışı virgülle bölünmüş) varsa HER parça marka ya da "özel üretim" (ör. "Bestmalz, özel üretim"; "Bohemia CZ üretim (BiraBurada, …)" tek parça);
  //                 üretici alanı yoksa ad markayı taşır
  const MARKA = /hitit|thracian|viking|best ?malz|biraburada/i;
  const parcala = s => { const o = []; let d = 0, b = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(') d++; else if (c === ')') d = Math.max(0, d - 1); else if (c === ',' && !d) { o.push(s.slice(b, i)); b = i + 1; } } o.push(s.slice(b)); return o.map(x => x.trim()).filter(Boolean); };
  const yerelMi = (t, k) => {
    if (t === 'maya') return /^bb_/.test(k.id) || MARKA.test(k.ad || '');
    if (t === 'hop') return k.g === 'Türk' || /\(TR\)/.test(k.ad || '') || MARKA.test(k.ad || '');
    const mo = parcala(String(k.mo || ''));
    if (!mo.length) return MARKA.test(k.ad || '');
    return mo.some(x => MARKA.test(x)) && mo.every(x => MARKA.test(x) || /^özel üretim$/i.test(x));
  };
  const yerelUreticiMi = (t, k) => (t === 'malt' || t === 'katki') && !yerelMi(t, k) && MARKA.test(String(k.mo || '') + ' ' + (k.ad || ''));
  // örnek + iskelet sıklığı (öncelik)
  const ornekSay = {}, iskSay = {}, artir = (o, a) => { o[a] = (o[a] || 0) + 1; };
  const H = window._bmOrnekHepsi(), satirlar = [];
  H.forEach(e => {
    const r = window._bmOrnekKuru(e.kaynak, e.stil, e.idx); if (!r) return; const gor = {};
    const it = (grup, k) => { satirlar.push([grup, k]); const a = k.id ? (k.tip + ':' + k.id) : k.sinif ? ('sinif:' + k.sinif) : null; if (a && !gor[a]) { gor[a] = 1; artir(ornekSay, a); } };
    r.g.forEach(k => it('malt', k)); r.h.forEach(k => it('hop', k)); if (r.y) it('maya', r.y); (r.yEk || []).forEach(k => it('maya', k)); r.ek.forEach(k => it('ek', k));
    satirlar.push(['__son']);
  });
  const stiller = Object.keys(BJCP).filter(st => window._bmIskeletVar(st)); let iskStil = 0;
  stiller.forEach(st => {
    const A = window._bmIskeletAl(st), I = A && A.isk; if (!I) return; iskStil++; const gor = {}, ek = a => { if (!gor[a]) { gor[a] = 1; artir(iskSay, a); } };
    (I.grist || []).forEach(g => ek('malt:' + (Array.isArray(g) ? g[0] : g.id)));
    (I.hop || []).forEach(h => ek('hop:' + h.id));
    if (I.mayaId) ek('maya:' + I.mayaId); if (I.maya2Id) ek('maya:' + I.maya2Id);
    (I.katki || []).forEach(k => { const id = Array.isArray(k) ? k[0] : k.id; const t = (idTip[id] || [])[0] === 'malt' ? 'malt' : 'katki'; ek(t + ':' + id); });
  });
  // kalemler
  const kalemler = [], kayitlar = [], gizli = [], yetim = [];
  let turDisi = 0;
  Object.keys(KAT).forEach(t => KAT[t].forEach(k => {
    if (!k || !k.id) return; if (k.birlesik) { gizli.push(t + ':' + k.id); return; }
    const M = Array.isArray(MUADIL[k.id]) ? MUADIL[k.id] : [], c = { ok: 0, okK: 0, uy: 0, uyK: 0, yanlis: 0, bekliyor: 0, kaynaksiz: 0 };
    M.forEach(m => {
      if (!m || !m.id) return; if (!var_(t, m.id)) { turDisi++; return; }
      const s = isaret(m), kk = kaynakli(m);
      if (s === 'ok') { c.ok++; if (kk) c.okK++; } else if (s === 'uyari') { c.uy++; if (kk) c.uyK++; } else if (s === 'yanlis') c.yanlis++;
      if ((s === 'ok' || s === 'uyari') && !kk) c.kaynaksiz++;
    });
    const a = t + ':' + k.id, durum = c.okK ? 'ok' : c.uyK ? 'uyari' : yokIsaret(t, k.id) ? 'yok_isaret' : c.kaynaksiz ? 'bekliyor' : 'yolsuz';
    kalemler.push({ grup: t, id: k.id, ad: k.ad, yerel: yerelMi(t, k), yerelUretici: yerelUreticiMi(t, k), nd7k: !!k.nd7k, bulunamadi: bulunamadiMi(t, k.id), not8: KN[t + ':' + k.id] ? KN[t + ':' + k.id].durum : null, ornek: ornekSay[a] || 0, isk: iskSay[a] || 0, durum, sayac: c });
  }));
  Object.keys(MUADIL).forEach(id => { if (!idTip[id]) yetim.push(id); });
  // kaynak bekleyen KAYITLAR: tablodaki TÜM kaynaksız ✅ / ⚠️ kayıtlar (anahtar + hedef çifti bir kez).
  //   kapsam: ayni_tur (motorun kullandığı yol) · tur_disi (hedef başka katalogda) · yetim (anahtar katalogda yok) · gizli_kaynak (anahtar gizli takma kayıt)
  const suTuzu = { anahtar: SU_TUZU.filter(id => Array.isArray(MUADIL[id])).length, kayit: 0, kaynaksiz: 0 };
  SU_TUZU.forEach(id => (MUADIL[id] || []).forEach(m => { if (!m) return; suTuzu.kayit++; const s = isaret(m); if ((s === 'ok' || s === 'uyari') && !kaynakli(m)) suTuzu.kaynaksiz++; }));
  Object.keys(MUADIL).forEach(id => (MUADIL[id] || []).forEach(m => {
    if (!m || !m.id || SU_TUZU.indexOf(id) >= 0) return; const s = isaret(m); if ((s !== 'ok' && s !== 'uyari') || kaynakli(m)) return;
    const f = String(m.fark || ''), alt = /\(kaynak bekliyor\)/.test(f) ? 'nd6_bekliyor' : /\(kaynak bulunamad[ıi]\)/.test(f) ? 'nd6_bulunamadi' : s === 'ok' ? 'kaynaksiz_ok' : 'kaynaksiz_uyari';
    const tips = idTip[id] || [], tAyni = tips.find(t => var_(t, m.id)), hedefTip = Object.keys(KAT).find(t => var_(t, m.id)) || null;
    const kapsam = !tips.length ? 'yetim' : (gizli.indexOf((tAyni || tips[0]) + ':' + id) >= 0) ? 'gizli_kaynak' : tAyni ? 'ayni_tur' : 'tur_disi';
    kayitlar.push({ tip: tAyni || tips[0] || null, kaynak: id, hedef: m.id, hedefTip, isaret: s, alt, kapsam });
  }));
  // sınıf kalemleri
  const N7 = window.BM_ND7, SN = N7.SINIF;
  Object.keys(SN).forEach(sid => {
    const u = N7.uyeler(sid) || [], a = 'sinif:' + sid;
    kalemler.push({ grup: 'sinif', id: sid, ad: SN[sid].ad, sinifTip: SN[sid].tip, yerel: false, nd7k: false, ornek: ornekSay[a] || 0, isk: 0, durum: u.length ? 'uyelik' : 'yolsuz', uye: u.length, bekliyorSinif: !!SN[sid].bekliyor });
  });
  // 988 örnek satır düzeyi: stokta karşılığı aranan satır (ürün ya da sınıf; proses / artık hariç) → kaynaklı muadil yolu var mı
  const kx = {}; kalemler.forEach(k => { kx[k.grup + ':' + k.id] = k; });
  const yolMu = k => { if (k.id) { const q = kx[k.tip + ':' + k.id]; return !!q && (q.durum === 'ok' || q.durum === 'uyari' || q.durum === 'yok_isaret'); } if (k.sinif) { const q = kx['sinif:' + k.sinif]; return !!q && q.durum === 'uyelik'; } return false; };
  const satir = {}, ornek = { n: 0, hepsiYollu: 0 }; ['malt', 'hop', 'maya', 'ek'].forEach(g => { satir[g] = { aranan: 0, yollu: 0, urun: 0, urunYollu: 0, sinif: 0, sinifYollu: 0, bekliyorSinif: 0, taninmayan: 0, proses: 0 }; });
  let tum = true, bos = true;
  satirlar.forEach(x => {
    if (x[0] === '__son') { if (!bos) { ornek.n++; if (tum) ornek.hepsiYollu++; } tum = true; bos = true; return; }
    const [g, k] = x, s = satir[g]; if (k.proses || k.nd7Proses || k.nd7Artik) { s.proses++; return; }
    s.aranan++; bos = false; const y = yolMu(k); if (y) s.yollu++; else tum = false;
    if (k.id) { s.urun++; if (y) s.urunYollu++; } else if (k.sinif) { s.sinif++; if (y) s.sinifYollu++; if (k.bekliyor) s.bekliyorSinif++; } else s.taninmayan++;
  });
  // MUADIL kayıt sayımı (tüm tablo)
  const mu = { kayit: 0, ok: 0, okK: 0, uyari: 0, uyariK: 0, yanlis: 0, diger: 0 };
  Object.keys(MUADIL).forEach(id => (MUADIL[id] || []).forEach(m => { if (!m) return; mu.kayit++; const s = isaret(m); if (s === 'ok') { mu.ok++; if (kaynakli(m)) mu.okK++; } else if (s === 'uyari') { mu.uyari++; if (kaynakli(m)) mu.uyariK++; } else mu[s]++; }));
  return { nd8: window.BM_ND8 ? !!window.BM_ND8.muadil : null, suzulen: (window.BM_ND8 && window.BM_ND8._suzulen) ? window.BM_ND8._suzulen.length : 0, suTuzu, stilIsk: iskStil, kalemler, kayitlar, gizli, yetim, turDisi, satir, ornek, muadil: mu, stokKalem: (typeof STOK !== 'undefined' ? STOK.filter(Boolean).length : null) };
}

// ── (2) FIXTURE'LI sayfa: "Stoğumla oluştur" dağılımı (yalnız sayı) ──
function olcStok() {
  const d = { gorunen: 0, plan: 0, planYok: 0, tamEski: 0, tam: 0, uyariIle: 0, yaklasikIle: 0, bilesikIle: 0, miktarYetmiyor: 0, yalnizMiktarsiz: 0, alinacak: {} };
  window._bmOrnekHepsi().forEach(e => {
    if (!window._bmOrnekMalzemeliMi(e.kaynak, e.stil, e.idx)) return; d.gorunen++;
    const p = window._bmStokUyarla(e.kaynak, e.stil, e.idx); if (!p) { d.planYok++; return; } d.plan++;
    const mk = p.miktarsiz || [], al = p.alinacak.filter(z => mk.indexOf(z) < 0).length;
    if (al) { d.alinacak[al] = (d.alinacak[al] || 0) + 1; return; }
    if ((p.yetersiz || []).length) { d.miktarYetmiyor++; return; }
    d.tamEski++;
    if (p.alinacak.length) d.yalnizMiktarsiz++; // tam sayılan ama alınacak listesinde yalnız miktarı kaynakta olmayan katkı (ND6B (1): reçeteye girmez)
    let mx = 1; p.satirlar.forEach(z => { if (z.proses || mk.indexOf(z) >= 0 || !z.secilen) return; mx = Math.max(mx, z.secilen.derece); });
    if (mx <= 2) d.tam++; else if (mx === 3) d.uyariIle++; else if (mx === 4) d.yaklasikIle++; else d.bilesikIle++;
  });
  return { stokKalem: STOK.filter(Boolean).length, d };
}

// ── iş listesi + parti planı (yalnız temiz sayfa verisinden) ──
function isListesi(T) {
  // P3 + P4: parti dosyasındaki sinifDenetim'i olan sınıf kalemi bitmiş iştir (karar 2: yeniden işlenmez)
  const SINIF_BITTI = new Set(); fs.readdirSync(path.join(__dirname, 'nd8_parti')).filter(f => /^P\d+\.json$/.test(f)).forEach(f => { const P = JSON.parse(fs.readFileSync(path.join(__dirname, 'nd8_parti', f), 'utf8')); Object.keys(P.sinifDenetim || {}).forEach(id => SINIF_BITTI.add(id)); });
  const kx = {}; T.kalemler.forEach(k => { kx[k.grup + ':' + k.id] = k; });
  // her kaynaksız kayıt TEK bir iş birimine bağlanır: anahtarının kalemi (aynı tür önce) · kalemi yoksa (yetim / gizli anahtar) "kayıt grubu" birimi
  const sahip = r => { if (r.kapsam !== 'yetim' && r.kapsam !== 'gizli_kaynak') { if (r.tip && kx[r.tip + ':' + r.kaynak]) return r.tip + ':' + r.kaynak; const t = ['malt', 'hop', 'maya', 'katki'].find(t => kx[t + ':' + r.kaynak]); if (t) return t + ':' + r.kaynak; } return 'kayit:' + r.kaynak; };
  const bek = {}; T.kayitlar.forEach(r => { r.sahip = sahip(r); if (r.alt === 'nd6_bulunamadi') return; /* karar 4: ND6 'kaynak bulunamadı' kararı yeniden tartışılmaz — iş değil */ (bek[r.sahip] = bek[r.sahip] || []).push(r); });
  const birim = T.kalemler.map(k => {
    const a = k.grup + ':' + k.id, kb = bek[a] || [];
    let dk = 0, is;
    if (k.grup === 'sinif') { dk = SINIF_BITTI.has(k.id) ? 0 : SURE.sinifDk; is =k.uye ? 'uyelik_denetimi' : k.bekliyorSinif ? 'katalog_bekliyor_karar' : 'uyesiz_karar'; }
    else { const yol = k.durum === 'ok' || k.durum === 'uyari' || k.durum === 'yok_isaret' || k.not8 === 'bulunamadi'; // parti kararıyla 'bulunamadi' notu yazılan kalemde yeni yol aranmaz (karar 2: bitmiş iş yeniden işlenmez)
      dk = kb.length * SURE.kayitDk + (yol ? 0 : SURE.yeniYolDk);
      is = kb.length && !yol ? 'yeniden_dogrula+yol_kur' : kb.length ? 'yeniden_dogrula' : !yol ? 'yol_kur' : 'yok'; }
    const o = { grup: k.grup, kimlik: k.id, ad: k.ad, oncelik: k.ornek + k.isk, ornek: k.ornek, isk: k.isk, yerel: k.yerel, durum: k.durum, is, tahminDk: Math.round(dk * 10) / 10 };
    if (k.nd7k) o.nd7k = true; if (k.yerelUretici) o.yerelUretici = true; if (k.bulunamadi) o.bulunamadi = true; if (k.not8) o.not8 = k.not8; if (k.grup === 'sinif') { o.sinifTip = k.sinifTip; o.uye = k.uye; }
    else o.kayit = { okKaynakli: k.sayac.okK, uyariKaynakli: k.sayac.uyK, kaynakBekleyen: kb.length, yanlis: k.sayac.yanlis };
    return o;
  });
  // sahipsiz kayıt grupları (yetim / gizli anahtar): öncelik = anahtarın örnek + iskelet sıklığı yok → 0
  Object.keys(bek).filter(a => a.indexOf('kayit:') === 0).forEach(a => { const kb = bek[a];
    birim.push({ grup: 'kayit_grubu', kimlik: a.slice(6), ad: null, oncelik: 0, ornek: 0, isk: 0, yerel: false, durum: kb[0].kapsam, is: 'yeniden_dogrula', tahminDk: kb.length * SURE.kayitDk, kayit: { kaynakBekleyen: kb.length } }); });
  const sira = (a, b) => (b.yerel - a.yerel) || (b.oncelik - a.oncelik) || (b.ornek - a.ornek) || (a.grup < b.grup ? -1 : a.grup > b.grup ? 1 : 0) || (a.kimlik < b.kimlik ? -1 : 1);
  birim.sort(sira);
  // partiler: işi olan birimler sırayla; ilk partiler yerel. Birim bölünmez (kaynak bekleyen kayıtları kalemiyle aynı partide). Parti işi ≤ PARTI_IS_DK (pay dahil).
  const isli = birim.filter(k => k.tahminDk > 0), partiler = []; let cur = null;
  const ilk = 1 + fs.readdirSync(path.join(__dirname, 'nd8_parti')).filter(f => /^P\d+\.json$/.test(f)).length; // tamamlanan partilerden sonra numaralanır
  const yeni = yerel => { cur = { no: ilk + partiler.length, yerel, kalem: 0, kayit: 0, isDk: 0, kalemler: [] }; partiler.push(cur); };
  isli.forEach(k => {
    if (!cur || cur.yerel !== k.yerel || cur.isDk + k.tahminDk > PARTI_IS_DK) yeni(k.yerel);
    cur.kalem++; cur.kayit += k.kayit ? k.kayit.kaynakBekleyen : 0; cur.isDk += k.tahminDk; cur.kalemler.push(k.grup + ':' + k.kimlik); k.parti = cur.no;
  });
  partiler.forEach(p => { p.isDk = Math.round(p.isDk * 10) / 10; p.tahminSa = Math.round(((p.isDk / SURE.ajan) + SURE.birlesDk) / 60 * 10) / 10; });
  const px = {}; birim.forEach(k => { px[k.grup === 'kayit_grubu' ? 'kayit:' + k.kimlik : k.grup + ':' + k.kimlik] = k; });
  const kayitlar = T.kayitlar.map(r => {
    const q = kx[r.sahip] || {}, h = kx[(r.hedefTip || '') + ':' + r.hedef] || {};
    return { grup: r.tip || 'yetim', kimlik: r.kaynak + '>' + r.hedef, kaynak: r.kaynak, hedef: r.hedef, hedefGrup: r.hedefTip, kapsam: r.kapsam, oncelik: (q.ornek || 0) + (q.isk || 0), hedefOncelik: (h.ornek || 0) + (h.isk || 0), yerel: !!(q.yerel || h.yerel), durum: r.isaret === 'ok' ? '✅ kaynaksız' : '⚠️ kaynaksız', alt: r.alt, parti: r.alt === 'nd6_bulunamadi' ? null : ((px[r.sahip] || {}).parti || null) };
  }).sort((a, b) => (a.parti || 1e9) - (b.parti || 1e9) || (b.oncelik - a.oncelik) || (b.hedefOncelik - a.hedefOncelik) || (a.kimlik < b.kimlik ? -1 : 1));
  return { kalemler: birim, kayitlar, partiler };
}

function tablo(T) {
  const G = ['malt', 'hop', 'maya', 'katki', 'sinif'], t = {};
  G.forEach(g => { t[g] = { kalem: 0, ok: 0, uyari: 0, yok_isaret: 0, bekliyor: 0, yolsuz: 0, uyelik: 0, nd7k: 0, yerel: 0, yerelUretici: 0, hicGecmeyen: 0, bulunamadi: 0, kayitOkK: 0, kayitUyK: 0, kayitBekleyen: 0 }; });
  T.kalemler.forEach(k => { const x = t[k.grup]; x.kalem++; x[k.durum]++; if (k.nd7k) x.nd7k++; if (k.bulunamadi) x.bulunamadi++; if (k.yerel) x.yerel++; if (k.yerelUretici) x.yerelUretici++; if (!k.ornek && !k.isk) x.hicGecmeyen++; if (k.sayac) { x.kayitOkK += k.sayac.okK; x.kayitUyK += k.sayac.uyK; x.kayitBekleyen += k.sayac.kaynaksiz; } });
  return t;
}

async function sayfa(browser, seed) {
  const page = await (await browser.createBrowserContext()).newPage();
  page.on('dialog', d => d.accept().catch(() => {}));
  await page.setRequestInterception(true);
  page.on('request', r => { const u = r.url(); (u.startsWith(TABAN) || u.startsWith('data:') ? r.continue() : r.abort()).catch(() => {}); }); // dış ağ YASAK
  if (seed) await page.evaluateOnNewDocument(v => { try { if (!localStorage.getItem('__bm_reg_seed')) { for (const k in v) { try { localStorage.setItem(k, v[k]); } catch (e) {} } localStorage.setItem('__bm_reg_seed', '1'); } } catch (e) {} }, seed);
  await page.goto(TABAN + '/' + HTML_AD, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => typeof render === 'function' && Array.isArray(KR) && typeof window._bmOrnekHepsi === 'function' && window._ndVeriVar && window._ndVeriVar() && !!window._ISKELET_TURETILMIS && window.BM_ND7 && window.BM_ND7.SINIF, { timeout: 60000 });
  return page;
}

async function main() {
  const srv = await sunucuKur(), browser = await puppeteer.launch({ headless: true, args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
  try {
    const nd8Kur = b => { if (b && window.BM_ND8) { window.BM_ND8.muadil = b === 'acik'; window.BM_ND8.uygula(); } };
    const p1 = await sayfa(browser, null); await p1.evaluate(nd8Kur, ND8);
    if (LISTE) await p1.evaluate(() => { window.__nd8Liste = true; if (window.BM_ND8 && window.BM_ND8.yama) window.BM_ND8.yama(); }); // iş listesi: parti kayıtları (_BM_ND8_MUADIL) VERİ düzeyinde uygulanır, süzgeç yok — kalan iş = hâlâ kaynaksız kayıtlar
    const T = await p1.evaluate(olcTemiz, SU_TUZU); await p1.close();
    let S = null;
    if (!STOKSUZ) { const seed = fixtureYukle(); if (seed) { const p2 = await sayfa(browser, seed); await p2.evaluate(nd8Kur, ND8); S = await p2.evaluate(olcStok); await p2.close(); } }
    T.surum = (fs.readFileSync(path.join(KOK, 'sw.js'), 'utf8').match(/bm-cache-v131-\d+/) || [null])[0];
    const tb = tablo(T), L = isListesi(T);
    const sonuc = { surum: T.surum, nd8: T.nd8, suzulen: T.suzulen, suTuzu: T.suTuzu, tablo: tb, muadil: T.muadil, satir: T.satir, ornek: T.ornek, stilIsk: T.stilIsk, gizli: T.gizli, yetimAnahtar: T.yetim, turDisiKayit: T.turDisi, temizStok: T.stokKalem, stoklu: S, parti: { varsayim: SURE, partiIsDk: PARTI_IS_DK, sayi: L.partiler.length, liste: L.partiler.map(p => ({ no: p.no, yerel: p.yerel, kalem: p.kalem, kayit: p.kayit, isDk: p.isDk, tahminSa: p.tahminSa })) } };
    if (LISTE) {
      fs.writeFileSync(LISTE, JSON.stringify({ aciklama: 'SPRINT ND8-1 iş listesi (ND8-2: su tuzu anahtarları kapsam dışı — karar 5; bulunamadi = ND6 "(kaynak bulunamadı)" kararlı kaydı olan kalem — karar 4) — temiz sayfadan (fixture YOK), BM_ND8 KAPALI üretildi: node tests/nd8_kapsam.mjs --liste=tests/nd8_is_listesi.json. Öncelik = 988 örnekte geçtiği örnek sayısı + iskelette geçtiği stil sayısı. Yerel = Türkiye\'de satılan (Hitit, Thracian, Viking, BestMalz, BiraBurada, Türk hop). Durum: ok = kaynaklı ✅ · uyari = kaynaklı ⚠️ · yok_isaret = muadili yok · bekliyor = yalnız kaynaksız kayıt · yolsuz = yol yok · uyelik = sınıf üyelik kuralı. Tahmin süreleri VARSAYIM (parti.varsayim).', surum: T.surum, parti: { varsayim: SURE, partiIsDk: PARTI_IS_DK, liste: L.partiler }, kalemler: L.kalemler, kayitlar: L.kayitlar }, null, 1) + '\n');
    }
    if (JSON_CIKTI) { console.log(JSON.stringify(sonuc)); return 0; }
    console.log('ND8 KAPSAM — ' + (T.surum || '?') + ' · BM_ND8.muadil ' + (T.nd8 === null ? 'yok' : T.nd8 ? 'AÇIK (süzülen kaynaksız kayıt ' + T.suzulen + ')' : 'kapalı') + ' · iskeletli stil ' + T.stilIsk + ' · gizli takma kayıt ' + T.gizli.length + ' · MUADIL yetim anahtar ' + T.yetim.length + ' · tür dışı hedefli kayıt ' + T.turDisi + ' · temiz sayfa stok ' + T.stokKalem);
    console.log('MUADIL kayıt ' + T.muadil.kayit + ' · ✅ ' + T.muadil.ok + ' (kaynaklı ' + T.muadil.okK + ') · ⚠️ ' + T.muadil.uyari + ' (kaynaklı ' + T.muadil.uyariK + ') · ❌ ' + T.muadil.yanlis + ' · diğer ' + T.muadil.diger);
    console.log('su tuzu / asit anahtarları (karar 5 — katalog kalemi değil, ND8 kapsamı DIŞI): ' + T.suTuzu.anahtar + ' anahtar · ' + T.suTuzu.kayit + ' kayıt (kaynaksız ✅/⚠️ ' + T.suTuzu.kaynaksiz + ')');
    { const say = a => { const o = {}; T.kayitlar.forEach(r => { o[r[a]] = (o[r[a]] || 0) + 1; }); return JSON.stringify(o); }; console.log('kaynaksız ✅/⚠️ kayıt (iş listesindeki) ' + T.kayitlar.length + ' · kapsam ' + say('kapsam') + ' · alt ' + say('alt')); }
    console.log('grup   kalem | kaynaklı✅ kaynaklı⚠️ muadiliYok kaynakBekliyor yolsuz üyelik | yeni(ND7K) yerel yerelÜretici hiçGeçmeyen | kayıt: ✅K ⚠️K kaynaksız');
    for (const g of Object.keys(tb)) { const x = tb[g]; console.log(g.padEnd(6) + String(x.kalem).padStart(5) + ' | ' + [x.ok, x.uyari, x.yok_isaret, x.bekliyor, x.yolsuz, x.uyelik].map(v => String(v).padStart(6)).join(' ') + ' | ' + String(x.nd7k).padStart(5) + String(x.yerel).padStart(6) + String(x.yerelUretici).padStart(6) + String(x.hicGecmeyen).padStart(6) + ' | ' + [x.kayitOkK, x.kayitUyK, x.kayitBekleyen].map(v => String(v).padStart(5)).join(' ')); }
    console.log('"kaynaklı muadil bulunamadı" notlu kalem (karar 4 + _BM_ND8_KALEM): ' + Object.keys(tb).map(g => g + ' ' + tb[g].bulunamadi).join(' · '));
    const st = T.satir, top = { aranan: 0, yollu: 0 };
    for (const g of Object.keys(st)) { const s = st[g]; top.aranan += s.aranan; top.yollu += s.yollu; console.log('örnek satır ' + g.padEnd(5) + ' aranan ' + s.aranan + ' · kaynaklı yollu ' + s.yollu + ' (%' + (s.aranan ? (100 * s.yollu / s.aranan).toFixed(1) : '-') + ') · ürün ' + s.urunYollu + '/' + s.urun + ' · sınıf ' + s.sinifYollu + '/' + s.sinif + ' (katalog bekleyen ' + s.bekliyorSinif + ') · tanınmayan ' + s.taninmayan + ' · proses/artık ' + s.proses); }
    console.log('örnek satır TOPLAM aranan ' + top.aranan + ' · yollu ' + top.yollu + ' (%' + (100 * top.yollu / top.aranan).toFixed(1) + ') · tüm satırı yollu örnek ' + T.ornek.hepsiYollu + '/' + T.ornek.n);
    if (S) { const d = S.d; console.log('Stoğumla oluştur (fixture stok ' + S.stokKalem + ' kalem): görünen ' + d.gorunen + ' · plan ' + d.plan + ' (plan yok ' + d.planYok + ') · alınacak 0 + miktar yeter ' + d.tamEski + ' = tam ' + d.tam + ' · ⚠️ ile tam ' + d.uyariIle + ' · ≈ ile tam ' + d.yaklasikIle + ' · bileşik ile tam ' + d.bilesikIle + ' (tam sayılanlardan alınacakta yalnız miktarsız katkı olan ' + d.yalnizMiktarsiz + ') | miktar yetmiyor ' + d.miktarYetmiyor + ' · alınacak dağılımı ' + JSON.stringify(d.alinacak)); }
    console.log('Parti planı (VARSAYIM ' + JSON.stringify(SURE) + '): ' + L.partiler.length + ' parti');
    L.partiler.forEach(p => console.log('  P' + p.no + (p.yerel ? ' [yerel]' : '') + ' kalem ' + p.kalem + ' · kaynak bekleyen kayıt ' + p.kayit + ' · iş ' + p.isDk + ' dk → ≈ ' + p.tahminSa + ' sa'));
    return 0;
  } finally { await browser.close().catch(() => {}); srv.close(); }
}
main().then(k => process.exit(k)).catch(e => { console.error(e); process.exit(1); });
