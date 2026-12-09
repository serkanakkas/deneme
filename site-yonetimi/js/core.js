'use strict';
/* Site Yönetimi — çekirdek: veri saklama, yardımcılar, form/tablo/yazdırma araçları */
const SY = window.SY = { gorunumler: {} };

/* ---------- Veri ---------- */
const ANAHTAR = 'siteYonetimi.v1';

SY.varsayilanAyarlar = () => ({
  siteAdi: '', adres: '', yonetici: '', yoneticiTel: '', denetci: '', iban: '',
  aidatDaire: 0, aidatDukkan: 0, sonOdemeGunu: 10, gecikmeOrani: 5,
  acilisTarih: '', acilisKasa: 0, acilisBanka: 0,
  arsaPaydasi: 0, yakitOrtakPay: 30,
  giderKategorileri: 'Yakıt, Elektrik, Su, Doğalgaz, Temizlik, Personel maaşı, SGK, Asansör bakımı, Bahçe, Onarım-tadilat, Sigorta, Kırtasiye, Banka masrafı, Diğer',
  gelirKategorileri: 'Kira geliri, Faiz geliri, Bağış, Diğer'
});

SY.bosVeri = () => ({
  surum: 1,
  ayarlar: SY.varsayilanAyarlar(),
  bolumler: [], tahakkuklar: [], tahsilatlar: [], giderler: [], gelirler: [],
  duyurular: [], arizalar: [], yakitFaturalari: [], toplantilar: [], butceler: []
});

SY.yukle = () => {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(ANAHTAR)); } catch (e) { v = null; }
  SY.veri = SY.birlestir(v);
};

SY.birlestir = (v) => {
  const b = SY.bosVeri();
  if (!v || typeof v !== 'object') return b;
  for (const k of Object.keys(b)) if (Array.isArray(b[k]) && !Array.isArray(v[k])) v[k] = [];
  v.ayarlar = Object.assign(b.ayarlar, v.ayarlar || {});
  v.surum = 1;
  return v;
};

SY.kaydet = () => {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(SY.veri));
    localStorage.setItem(ANAHTAR + '.son', new Date().toISOString());
  } catch (e) {
    alert('Veriler kaydedilemedi! Tarayıcı depolama alanı dolu olabilir. Lütfen hemen yedek alın.\n\n' + e.message);
  }
};

SY.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- Biçimlendirme ---------- */
const paraBicim = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sayiBicim = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 4 });
SY.tl = (n) => paraBicim.format(Number(n) || 0) + ' ₺';
SY.para = (n) => paraBicim.format(Number(n) || 0);
SY.sayiYaz = (n) => sayiBicim.format(Number(n) || 0);
SY.yuvarla = (n) => Math.round((Number(n) || 0) * 100) / 100;

/** "1.234,56" / "1234.56" / "1234,5" → sayı */
SY.sayi = (s) => {
  if (typeof s === 'number') return s;
  s = String(s ?? '').trim().replace(/[\s₺TL]/gi, '');
  if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
};

SY.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const iki = (n) => String(n).padStart(2, '0');
SY.bugun = () => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
SY.buAy = () => SY.bugun().slice(0, 7);
SY.tarih = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return d ? `${d}.${m}.${y}` : iso; };
SY.AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
SY.ayAdi = (ym) => { if (!ym) return ''; const [y, m] = ym.split('-'); return `${SY.AYLAR[+m - 1]} ${y}`; };
SY.ayEkle = (ym, n) => { let [y, m] = ym.split('-').map(Number); m += n; while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return `${y}-${iki(m)}`; };
SY.gunEkle = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
SY.ayinGunu = (ym, gun) => { const [y, m] = ym.split('-').map(Number); const son = new Date(y, m, 0).getDate(); return `${ym}-${iki(Math.min(Math.max(1, gun || 1), son))}`; };
SY.listeyeAyir = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

/* ---------- Bağımsız bölümler ve hesaplar ---------- */
SY.bolum = (id) => SY.veri.bolumler.find((b) => b.id === id);
SY.bolumAdi = (b) => {
  if (typeof b === 'string') b = SY.bolum(b);
  if (!b) return '(silinmiş)';
  const ad = (b.blok ? b.blok + ' Blok ' : '') + (b.tip === 'dukkan' ? 'Dükkân ' : 'No ') + (b.no || '?');
  return ad;
};
SY.bolumKisa = (b) => {
  if (typeof b === 'string') b = SY.bolum(b);
  if (!b) return '?';
  return (b.blok ? b.blok + '-' : '') + (b.tip === 'dukkan' ? 'D' : '') + (b.no || '?');
};
SY.siraliBolumler = () => [...SY.veri.bolumler].sort((a, b) =>
  String(a.blok || '').localeCompare(String(b.blok || ''), 'tr', { numeric: true }) ||
  (a.tip === b.tip ? 0 : a.tip === 'dukkan' ? 1 : -1) ||
  String(a.no || '').localeCompare(String(b.no || ''), 'tr', { numeric: true }));
SY.oturan = (b) => (b.kiraci ? b.kiraci + ' (kiracı)' : b.malik || '');
SY.bolumAidati = (b) => (b.aidat !== '' && b.aidat != null && !isNaN(b.aidat) && Number(b.aidat) > 0)
  ? Number(b.aidat) : Number(b.tip === 'dukkan' ? SY.veri.ayarlar.aidatDukkan : SY.veri.ayarlar.aidatDaire) || 0;
SY.toplamArsaPayi = () => {
  const p = Number(SY.veri.ayarlar.arsaPaydasi) || 0;
  return p > 0 ? p : SY.veri.bolumler.reduce((t, b) => t + (Number(b.arsaPayi) || 0), 0);
};

/** Bir bölümün borç durumu. Ödemeler en eski tahakkuktan başlayarak kapatılır (FIFO). */
SY.hesapDurumu = (bolumId, tarih = SY.bugun()) => {
  const tah = SY.veri.tahakkuklar.filter((t) => t.bolumId === bolumId).sort((a, b) => (a.vade || a.tarih).localeCompare(b.vade || b.tarih));
  const ode = SY.veri.tahsilatlar.filter((t) => t.bolumId === bolumId);
  const borc = tah.reduce((s, t) => s + t.tutar, 0);
  const odenen = ode.reduce((s, t) => s + t.tutar, 0);
  let kalan = odenen, gecikmis = 0;
  const acik = [];
  for (const t of tah) {
    const kapanan = Math.min(kalan, t.tutar);
    kalan -= kapanan;
    const acikTutar = SY.yuvarla(t.tutar - kapanan);
    if (acikTutar > 0) {
      acik.push({ ...t, acik: acikTutar });
      if ((t.vade || t.tarih) < tarih) gecikmis += acikTutar;
    }
  }
  return { borc: SY.yuvarla(borc), odenen: SY.yuvarla(odenen), bakiye: SY.yuvarla(borc - odenen), gecikmis: SY.yuvarla(gecikmis), acik };
};

/** Kasa / banka bakiyeleri (isteğe bağlı tarihe kadar, o gün dahil) */
SY.hesapBakiyeleri = (tarih) => {
  const a = SY.veri.ayarlar;
  const r = { Kasa: Number(a.acilisKasa) || 0, Banka: Number(a.acilisBanka) || 0 };
  const ek = (h, n) => { h = h === 'Banka' ? 'Banka' : 'Kasa'; r[h] += n; };
  const uygun = (x) => !tarih || x.tarih <= tarih;
  SY.veri.tahsilatlar.filter(uygun).forEach((x) => ek(x.hesap, x.tutar));
  SY.veri.gelirler.filter(uygun).forEach((x) => ek(x.hesap, x.tutar));
  SY.veri.giderler.filter(uygun).forEach((x) => ek(x.hesap, -x.tutar));
  r.Kasa = SY.yuvarla(r.Kasa); r.Banka = SY.yuvarla(r.Banka);
  r.Toplam = SY.yuvarla(r.Kasa + r.Banka);
  return r;
};

/** Toplamı tam tutan kuruş dağıtımı (en büyük kalan yöntemi) */
SY.dagit = (toplam, agirliklar) => {
  const kurus = Math.round(toplam * 100);
  const tw = agirliklar.reduce((s, w) => s + Math.max(0, w), 0);
  if (tw <= 0) return agirliklar.map(() => 0);
  const ham = agirliklar.map((w) => (Math.max(0, w) / tw) * kurus);
  const taban = ham.map(Math.floor);
  let artan = kurus - taban.reduce((s, x) => s + x, 0);
  ham.map((x, i) => [x - taban[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (artan > 0) { taban[i]++; artan--; } });
  return taban.map((k) => k / 100);
};

/* ---------- Arayüz araçları ---------- */
SY.$ = (s, el = document) => el.querySelector(s);
SY.$$ = (s, el = document) => [...el.querySelectorAll(s)];

/** kolonlar: [{b:'Başlık', f:(satır)=>html, s:'sag'}] */
SY.tablo = (kolonlar, satirlar, opt = {}) => {
  if (!satirlar.length) return `<p class="bos">${opt.bos || 'Henüz kayıt yok.'}</p>`;
  const bas = kolonlar.map((k) => `<th class="${k.s || ''}">${k.b}</th>`).join('');
  const govde = satirlar.map((r) => `<tr${opt.satirSinif ? ` class="${opt.satirSinif(r)}"` : ''}>` + kolonlar.map((k) => `<td class="${k.s || ''}" data-b="${SY.esc(k.b)}">${k.f(r) ?? ''}</td>`).join('') + '</tr>').join('');
  const alt = opt.alt ? `<tfoot><tr>${opt.alt.map((x, i) => `<td class="${kolonlar[i]?.s || ''}">${x ?? ''}</td>`).join('')}</tr></tfoot>` : '';
  return `<div class="tablo-kap"><table class="tablo"><thead><tr>${bas}</tr></thead><tbody>${govde}</tbody>${alt}</table></div>`;
};

SY.dugme = (islem, yazi, id = '', sinif = '') => `<button type="button" class="dugme ${sinif}" data-islem="${islem}" data-id="${SY.esc(id)}">${yazi}</button>`;
SY.kucuk = (islem, yazi, id = '', baslik = '') => `<button type="button" class="dugme kucuk" data-islem="${islem}" data-id="${SY.esc(id)}" title="${SY.esc(baslik)}">${yazi}</button>`;

SY.bildir = (mesaj, tur = 'tamam') => {
  const k = document.createElement('div');
  k.className = 'bildirim ' + tur;
  k.textContent = mesaj;
  document.body.appendChild(k);
  setTimeout(() => k.classList.add('gor'), 10);
  setTimeout(() => { k.classList.remove('gor'); setTimeout(() => k.remove(), 300); }, 2600);
};

SY.bolumSecenekleri = (bosYazi) => {
  const s = SY.siraliBolumler().map((b) => [b.id, `${SY.bolumAdi(b)} — ${SY.oturan(b) || '(boş)'}`]);
  return bosYazi ? [['', bosYazi], ...s] : s;
};

/**
 * Açılır form. alanlar: [{ad, etiket, tip:'metin'|'uzun'|'para'|'sayi'|'tarih'|'ay'|'secim'|'onay'|'saat', secenekler:[[deger,yazi]], deger, zorunlu, ipucu, genis}]
 * kaydet(veri) false dönerse form açık kalır.
 */
SY.form = ({ baslik, alanlar, kaydet, dugmeYazi = 'Kaydet', aciklama = '', degisince }) => {
  const dlg = document.createElement('dialog');
  dlg.className = 'pencere';
  const alanHtml = alanlar.map((a) => {
    const id = 'f_' + a.ad;
    const d = a.deger ?? '';
    const z = a.zorunlu ? ' required' : '';
    let giris;
    switch (a.tip) {
      case 'uzun': giris = `<textarea id="${id}" name="${a.ad}" rows="${a.satir || 4}"${z}>${SY.esc(d)}</textarea>`; break;
      case 'secim': giris = `<select id="${id}" name="${a.ad}"${z}>${a.secenekler.map(([v, t]) => `<option value="${SY.esc(v)}"${String(v) === String(d) ? ' selected' : ''}>${SY.esc(t)}</option>`).join('')}</select>`; break;
      case 'onay': giris = `<label class="onay"><input type="checkbox" id="${id}" name="${a.ad}"${d ? ' checked' : ''}> ${SY.esc(a.onayYazi || '')}</label>`; break;
      case 'para': case 'sayi': giris = `<input id="${id}" name="${a.ad}" type="text" inputmode="decimal" value="${d === '' ? '' : SY.esc(a.tip === 'para' ? SY.para(d) : SY.sayiYaz(d))}"${z} autocomplete="off">`; break;
      case 'tarih': giris = `<input id="${id}" name="${a.ad}" type="date" value="${SY.esc(d)}"${z}>`; break;
      case 'ay': giris = `<input id="${id}" name="${a.ad}" type="month" value="${SY.esc(d)}"${z}>`; break;
      case 'saat': giris = `<input id="${id}" name="${a.ad}" type="time" value="${SY.esc(d)}"${z}>`; break;
      default: giris = `<input id="${id}" name="${a.ad}" type="text" value="${SY.esc(d)}"${z} autocomplete="off"${a.liste ? ` list="${id}_l"` : ''}>` + (a.liste ? `<datalist id="${id}_l">${a.liste.map((x) => `<option value="${SY.esc(x)}">`).join('')}</datalist>` : '');
    }
    return `<div class="alan${a.genis || a.tip === 'uzun' ? ' genis' : ''}"><label for="${id}">${SY.esc(a.etiket)}${a.zorunlu ? ' *' : ''}</label>${giris}${a.ipucu ? `<small>${a.ipucu}</small>` : ''}</div>`;
  }).join('');
  dlg.innerHTML = `<form method="dialog"><h2>${SY.esc(baslik)}</h2>${aciklama ? `<p class="soluk">${aciklama}</p>` : ''}<div class="alanlar">${alanHtml}</div>
    <div class="pencere-alt"><button type="button" class="dugme" value="iptal">Vazgeç</button><button type="submit" class="dugme ana">${dugmeYazi}</button></div></form>`;
  document.body.appendChild(dlg);
  const form = dlg.querySelector('form');
  const oku = () => {
    const v = {};
    for (const a of alanlar) {
      const el = form.elements[a.ad];
      if (a.tip === 'onay') v[a.ad] = el.checked;
      else if (a.tip === 'para' || a.tip === 'sayi') v[a.ad] = el.value.trim() === '' ? '' : SY.sayi(el.value);
      else v[a.ad] = el.value.trim();
    }
    return v;
  };
  if (degisince) form.addEventListener('input', () => degisince(oku(), form));
  form.querySelector('[value=iptal]').onclick = () => dlg.close();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (kaydet(oku(), form) === false) return;
    dlg.close();
  });
  dlg.addEventListener('close', () => dlg.remove());
  dlg.showModal();
  const ilk = form.querySelector('input:not([type=checkbox]),select,textarea');
  if (ilk) ilk.focus();
  return dlg;
};

SY.onayla = (mesaj) => window.confirm(mesaj);

/** Bilgi penceresi (yalnızca gösterim) */
SY.pencere = (baslik, html, ekDugmeler = []) => {
  const dlg = document.createElement('dialog');
  dlg.className = 'pencere genis';
  dlg.innerHTML = `<div class="pencere-ic"><h2>${SY.esc(baslik)}</h2><div class="pencere-govde">${html}</div>
    <div class="pencere-alt">${ekDugmeler.map((d, i) => `<button type="button" class="dugme" data-ek="${i}">${d.yazi}</button>`).join('')}<button type="button" class="dugme ana" data-kapat>Kapat</button></div></div>`;
  document.body.appendChild(dlg);
  dlg.querySelector('[data-kapat]').onclick = () => dlg.close();
  SY.$$('[data-ek]', dlg).forEach((b) => { b.onclick = () => ekDugmeler[+b.dataset.ek].f(dlg); });
  dlg.addEventListener('close', () => dlg.remove());
  dlg.showModal();
  return dlg;
};

/* ---------- Yazdırma ve dışa aktarma ---------- */
SY.belgeBasligi = (baslik, altBaslik = '') => {
  const a = SY.veri.ayarlar;
  return `<div class="belge-ust"><div class="belge-site">${SY.esc(a.siteAdi || 'Site / Apartman Yönetimi')}</div>${a.adres ? `<div class="belge-adres">${SY.esc(a.adres)}</div>` : ''}
    <h1>${SY.esc(baslik)}</h1>${altBaslik ? `<div class="belge-alt">${altBaslik}</div>` : ''}</div>`;
};

SY.yazdir = (html, yatay = false) => {
  const y = SY.$('#yazdirma');
  y.innerHTML = html;
  document.body.classList.add('yazdiriliyor');
  document.body.classList.toggle('yatay', !!yatay);
  let stil = SY.$('#sayfa-yonu');
  if (!stil) { stil = document.createElement('style'); stil.id = 'sayfa-yonu'; document.head.appendChild(stil); }
  stil.textContent = `@page { size: A4 ${yatay ? 'landscape' : 'portrait'}; margin: 14mm; }`;
  setTimeout(() => window.print(), 50);
};
window.addEventListener('afterprint', () => {
  document.body.classList.remove('yazdiriliyor', 'yatay');
  const y = SY.$('#yazdirma'); if (y) y.innerHTML = '';
});

SY.indir = (dosyaAdi, icerik, tur) => {
  const blob = new Blob([icerik], { type: tur });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = dosyaAdi;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};

/** Excel'de Türkçe karakter ve ondalık virgülle doğru açılan CSV */
SY.excel = (dosyaAdi, basliklar, satirlar) => {
  const hucre = (v) => {
    if (typeof v === 'number') v = String(SY.yuvarla(v)).replace('.', ',');
    v = String(v ?? '');
    return /[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  const metin = [basliklar, ...satirlar].map((r) => r.map(hucre).join(';')).join('\r\n');
  SY.indir(dosyaAdi.replace(/\.csv$/, '') + '.csv', '﻿' + metin, 'text/csv;charset=utf-8');
};

SY.dosyaOku = (kabul) => new Promise((coz) => {
  const g = document.createElement('input');
  g.type = 'file'; g.accept = kabul;
  g.onchange = () => {
    const f = g.files[0];
    if (!f) return coz(null);
    const r = new FileReader();
    r.onload = () => coz(r.result);
    r.readAsText(f, 'utf-8');
  };
  g.click();
});

/* ---------- Yönlendirme ---------- */
SY.git = (yol) => { if (location.hash === '#/' + yol) SY.ciz(); else location.hash = '#/' + yol; };

SY.ciz = () => {
  const [ad, ...param] = (location.hash.replace(/^#\/?/, '') || 'ozet').split('/');
  const g = SY.gorunumler[ad] || SY.gorunumler.ozet;
  const el = SY.$('#icerik');
  SY.$$('.yan a').forEach((a) => a.classList.toggle('etkin', a.getAttribute('href') === '#/' + (SY.gorunumler[ad] ? ad : 'ozet')));
  document.title = `${g.baslik} — ${SY.veri.ayarlar.siteAdi || 'Site Yönetimi'}`;
  SY.aktif = g;
  el.innerHTML = '';
  g.ciz(el, param.map(decodeURIComponent));
  el.focus({ preventScroll: true });
  document.body.classList.remove('menu-acik');
};

/** Görünüm kaydı: {baslik, simge, sira, ciz(el, param), islemler:{ad:(id, düğme, olay)=>{}}} */
SY.gorunum = (ad, g) => { SY.gorunumler[ad] = g; };

SY.baslat = () => {
  SY.yukle();
  const yan = SY.$('#yan-menu');
  yan.innerHTML = Object.entries(SY.gorunumler).sort((a, b) => a[1].sira - b[1].sira)
    .map(([ad, g]) => `<a href="#/${ad}"><span aria-hidden="true">${g.simge}</span> ${g.baslik}</a>`).join('');
  const icerik = SY.$('#icerik');
  icerik.addEventListener('click', (e) => {
    const b = e.target.closest('[data-islem]');
    if (!b || !SY.aktif?.islemler) return;
    const f = SY.aktif.islemler[b.dataset.islem];
    if (f) { e.preventDefault(); f(b.dataset.id, b, e); }
  });
  icerik.addEventListener('change', (e) => {
    const b = e.target.closest('[data-degis]');
    if (!b || !SY.aktif?.islemler) return;
    const f = SY.aktif.islemler[b.dataset.degis];
    if (f) f(b.dataset.id, b, e);
  });
  SY.$('#menu-dugme').onclick = () => document.body.classList.toggle('menu-acik');
  window.addEventListener('hashchange', SY.ciz);
  window.addEventListener('storage', (e) => { if (e.key === ANAHTAR) { SY.yukle(); SY.ciz(); } });
  SY.ustBilgi();
  SY.ciz();
};

SY.ustBilgi = () => {
  const a = SY.veri.ayarlar;
  SY.$('#site-adi').textContent = a.siteAdi || 'Site Yönetimi';
};

/* Masaüstüne kurulabilir uygulama (yalnızca http/https üzerinden) */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
