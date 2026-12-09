'use strict';
/* Bağımsız bölümler (daire / dükkân) ve sakinler — Excel benzeri düzenlenebilir tablo */
(() => {
  const ALANLAR = [
    { ad: 'blok', b: 'Blok', tip: 'metin', gen: 50 },
    { ad: 'no', b: 'No', tip: 'metin', gen: 50 },
    { ad: 'tip', b: 'Tür', tip: 'secim' },
    { ad: 'kat', b: 'Kat', tip: 'metin', gen: 50 },
    { ad: 'm2', b: 'Net m²', tip: 'sayi' },
    { ad: 'arsaPayi', b: 'Arsa payı', tip: 'sayi' },
    { ad: 'malik', b: 'Kat maliki', tip: 'metin', g: 1 },
    { ad: 'malikTel', b: 'Malik tel.', tip: 'metin' },
    { ad: 'kiraci', b: 'Kiracı', tip: 'metin', g: 1 },
    { ad: 'kiraciTel', b: 'Kiracı tel.', tip: 'metin' },
    { ad: 'kisi', b: 'Kişi', tip: 'sayi' },
    { ad: 'aidat', b: 'Özel aidat', tip: 'sayi' },
    { ad: 'yakitDahil', b: 'Yakıt', tip: 'onay' },
    { ad: 'not', b: 'Not', tip: 'metin', g: 1 }
  ];
  let arama = '';

  const yeniBolum = (ek = {}) => Object.assign({ id: SY.id(), blok: '', no: '', tip: 'daire', kat: '', m2: '', arsaPayi: '', malik: '', malikTel: '', kiraci: '', kiraciTel: '', kisi: '', aidat: '', yakitDahil: true, not: '' }, ek);
  SY.yeniBolum = yeniBolum;

  const hucre = (b, a) => {
    const v = b[a.ad] ?? '';
    const ortak = `data-degis="alan" data-id="${b.id}" data-alan="${a.ad}" aria-label="${a.b}"`;
    if (a.tip === 'secim') return `<select ${ortak}><option value="daire"${v === 'daire' ? ' selected' : ''}>Daire</option><option value="dukkan"${v === 'dukkan' ? ' selected' : ''}>Dükkân</option></select>`;
    if (a.tip === 'onay') return `<input type="checkbox" ${ortak}${v ? ' checked' : ''} title="Merkezi yakıt paylaştırmasına dahil">`;
    if (a.tip === 'sayi') return `<input class="sag" inputmode="decimal" ${ortak} value="${v === '' ? '' : SY.esc(SY.sayiYaz(v))}" placeholder="${a.ad === 'aidat' ? SY.esc(SY.para(b.tip === 'dukkan' ? SY.veri.ayarlar.aidatDukkan : SY.veri.ayarlar.aidatDaire)) : ''}">`;
    return `<input ${ortak} value="${SY.esc(v)}"${a.g ? ' class="gen"' : ''}${a.gen ? ` style="min-width:${a.gen}px"` : ''}>`;
  };

  const ciz = (el) => {
    const liste = SY.siraliBolumler().filter((b) => !arama || [b.blok, b.no, b.malik, b.kiraci, b.malikTel, b.kiraciTel, b.not].join(' ').toLocaleLowerCase('tr').includes(arama));
    const daire = SY.veri.bolumler.filter((b) => b.tip !== 'dukkan').length;
    const dukkan = SY.veri.bolumler.length - daire;
    const m2 = SY.veri.bolumler.reduce((s, b) => s + (Number(b.m2) || 0), 0);
    const arsaGirilen = SY.veri.bolumler.reduce((s, b) => s + (Number(b.arsaPayi) || 0), 0);
    const payda = Number(SY.veri.ayarlar.arsaPaydasi) || 0;
    el.innerHTML = `
      <div class="baslik-satir"><h1>🏠 Daireler ve Sakinler</h1>
        ${SY.dugme('ekle', '➕ Satır ekle', '', 'ana')}${SY.dugme('toplu', '🧱 Toplu ekle')}${SY.dugme('excel', '📥 Excel’e aktar')}${SY.dugme('ice', '📤 Excel’den (CSV) al')}${SY.dugme('liste', '🖨️ Sakin listesi')}</div>
      <p class="soluk">${daire} daire, ${dukkan} dükkân · toplam ${SY.sayiYaz(m2)} m² · arsa payı toplamı ${SY.sayiYaz(arsaGirilen)}${payda ? ' / ' + SY.sayiYaz(payda) : ''}.
        Hücreye tıklayıp yazın; değişiklikler anında kaydedilir. <b>Özel aidat</b> boşsa ayarlardaki aidat uygulanır. <b>Yakıt</b> işaretli bölümler merkezi yakıt paylaştırmasına girer.</p>
      ${payda && Math.abs(arsaGirilen - payda) > 0.0001 && SY.veri.bolumler.length ? `<div class="uyari">Girilen arsa payları toplamı (${SY.sayiYaz(arsaGirilen)}) tapudaki payda ile (${SY.sayiYaz(payda)}) eşit değil. Genel kurul yeter sayısı hesabı için kontrol edin.</div>` : ''}
      <div class="arac"><input type="search" id="bolum-ara" placeholder="Ara: no, isim, telefon…" value="${SY.esc(arama)}"></div>
      ${liste.length ? `<div class="tablo-kap"><table class="tablo izgara"><thead><tr>${ALANLAR.map((a) => `<th>${a.b}</th>`).join('')}<th class="sag">Bakiye</th><th></th></tr></thead><tbody>
        ${liste.map((b) => {
          const d = SY.hesapDurumu(b.id);
          return `<tr>${ALANLAR.map((a) => `<td>${hucre(b, a)}</td>`).join('')}
            <td class="salt sag ${d.bakiye > 0 ? 'kirmizi' : ''}">${SY.para(d.bakiye)}</td>
            <td class="islemler">${SY.kucuk('ekstre', '📄', b.id, 'Hesap ekstresi')}${SY.kucuk('sil', '🗑️', b.id, 'Sil')}</td></tr>`;
        }).join('')}
      </tbody></table></div>` : `<div class="bos">Henüz bağımsız bölüm yok. <b>Satır ekle</b> veya <b>Toplu ekle</b> ile başlayın (örn. A Blok 1–24 numaralı daireler).</div>`}`;
    const ara = SY.$('#bolum-ara', el);
    ara.oninput = () => { arama = ara.value.toLocaleLowerCase('tr'); const p = ara.selectionStart; ciz(el); const y = SY.$('#bolum-ara', el); y.focus(); y.setSelectionRange(p, p); };
  };

  const islemler = {
    alan: (id, girdi) => {
      const b = SY.bolum(id); if (!b) return;
      const a = ALANLAR.find((x) => x.ad === girdi.dataset.alan);
      if (a.tip === 'onay') b[a.ad] = girdi.checked;
      else if (a.tip === 'sayi') b[a.ad] = girdi.value.trim() === '' ? '' : SY.sayi(girdi.value);
      else b[a.ad] = girdi.value.trim();
      SY.kaydet();
      if (a.tip === 'sayi' && girdi.value.trim() !== '') girdi.value = SY.sayiYaz(b[a.ad]);
      if (a.ad === 'tip' || a.ad === 'aidat') { const odak = document.activeElement; SY.ciz(); if (odak) odak.blur(); }
    },
    ekle: () => {
      const son = SY.siraliBolumler().pop();
      const yeni = yeniBolum({ blok: son?.blok || '', no: son && /^\d+$/.test(son.no) ? String(+son.no + 1) : '' });
      SY.veri.bolumler.push(yeni); SY.kaydet(); arama = ''; SY.ciz();
      const g = SY.$(`[data-id="${yeni.id}"][data-alan="malik"]`); if (g) g.focus();
    },
    toplu: () => SY.form({
      baslik: 'Toplu bağımsız bölüm ekle',
      aciklama: 'Örneğin A Blok için 1’den 24’e kadar daireleri tek seferde oluşturur. Sonra tabloda isimleri girersiniz.',
      alanlar: [
        { ad: 'blok', etiket: 'Blok (yoksa boş)', tip: 'metin' },
        { ad: 'tip', etiket: 'Tür', tip: 'secim', secenekler: [['daire', 'Daire'], ['dukkan', 'Dükkân']] },
        { ad: 'bas', etiket: 'İlk no', tip: 'sayi', deger: 1, zorunlu: true },
        { ad: 'son', etiket: 'Son no', tip: 'sayi', deger: 12, zorunlu: true },
        { ad: 'katBasi', etiket: 'Kat başına bölüm (kat no için)', tip: 'sayi', deger: 2, ipucu: '0 = kat bilgisi doldurulmasın' },
        { ad: 'm2', etiket: 'Her birinin net m²’si', tip: 'sayi' },
        { ad: 'arsaPayi', etiket: 'Her birinin arsa payı', tip: 'sayi' }
      ],
      kaydet: (v) => {
        const bas = Math.round(v.bas), son = Math.round(v.son);
        if (son < bas || son - bas > 500) { alert('Numara aralığını kontrol edin.'); return false; }
        const var_ = new Set(SY.veri.bolumler.map((b) => `${b.blok}|${b.tip}|${b.no}`));
        let n = 0;
        for (let i = bas; i <= son; i++) {
          if (var_.has(`${v.blok}|${v.tip}|${i}`)) continue;
          SY.veri.bolumler.push(yeniBolum({ blok: v.blok, tip: v.tip, no: String(i), kat: v.katBasi > 0 ? String(Math.floor((i - 1) / v.katBasi)) : '', m2: v.m2, arsaPayi: v.arsaPayi }));
          n++;
        }
        SY.kaydet(); SY.ciz(); SY.bildir(`${n} bağımsız bölüm eklendi.`);
      }
    }),
    sil: (id) => {
      const b = SY.bolum(id);
      const kayit = SY.veri.tahakkuklar.some((t) => t.bolumId === id) || SY.veri.tahsilatlar.some((t) => t.bolumId === id);
      if (!SY.onayla(`${SY.bolumAdi(b)} silinsin mi?${kayit ? '\n\nDİKKAT: Bu bölüme ait borç/tahsilat kayıtları da silinecek!' : ''}`)) return;
      SY.veri.bolumler = SY.veri.bolumler.filter((x) => x.id !== id);
      SY.veri.tahakkuklar = SY.veri.tahakkuklar.filter((x) => x.bolumId !== id);
      SY.veri.tahsilatlar = SY.veri.tahsilatlar.filter((x) => x.bolumId !== id);
      SY.kaydet(); SY.ciz();
    },
    ekstre: (id) => SY.ekstre(id),
    excel: () => SY.excel('daireler', [...ALANLAR.map((a) => a.b), 'Bakiye'],
      SY.siraliBolumler().map((b) => [...ALANLAR.map((a) => a.tip === 'secim' ? (b.tip === 'dukkan' ? 'Dükkân' : 'Daire') : a.tip === 'onay' ? (b[a.ad] ? 'Evet' : 'Hayır') : (b[a.ad] ?? '')), SY.hesapDurumu(b.id).bakiye])),
    ice: async () => {
      const metin = await SY.dosyaOku('.csv,text/csv,text/plain');
      if (!metin) return;
      const satirlar = csvOku(metin.replace(/^﻿/, ''));
      if (satirlar.length < 2) return alert('Dosyada veri bulunamadı.');
      const bas = satirlar[0].map((x) => x.trim().toLocaleLowerCase('tr'));
      const sutun = (ad) => bas.indexOf(ALANLAR.find((a) => a.ad === ad).b.toLocaleLowerCase('tr'));
      if (sutun('no') < 0) return alert('İlk satırda en az "No" başlığı olmalı. Önce "Excel’e aktar" ile örnek dosya alıp onu doldurabilirsiniz.');
      let ekl = 0, gnc = 0;
      for (const r of satirlar.slice(1)) {
        if (!r.some((x) => x.trim())) continue;
        const v = {};
        for (const a of ALANLAR) {
          const i = sutun(a.ad); if (i < 0) continue;
          const h = (r[i] ?? '').trim();
          if (a.tip === 'secim') v.tip = /d[üu]kk[âa]n/i.test(h) ? 'dukkan' : 'daire';
          else if (a.tip === 'onay') v[a.ad] = !/^(hay[ıi]r|h|0|false)$/i.test(h);
          else if (a.tip === 'sayi') v[a.ad] = h === '' ? '' : SY.sayi(h);
          else v[a.ad] = h;
        }
        const mevcut = SY.veri.bolumler.find((b) => (b.blok || '') === (v.blok || '') && b.no === v.no && b.tip === (v.tip || 'daire'));
        if (mevcut) { Object.assign(mevcut, v); gnc++; } else { SY.veri.bolumler.push(yeniBolum(v)); ekl++; }
      }
      SY.kaydet(); SY.ciz(); SY.bildir(`${ekl} eklendi, ${gnc} güncellendi.`);
    },
    liste: () => {
      const satir = SY.siraliBolumler().map((b, i) => `<tr><td>${i + 1}</td><td>${SY.esc(SY.bolumAdi(b))}</td><td>${SY.esc(b.kat)}</td><td>${SY.esc(b.malik)}</td><td>${SY.esc(b.malikTel)}</td><td>${SY.esc(b.kiraci)}</td><td>${SY.esc(b.kiraciTel)}</td><td class="sag">${SY.esc(b.kisi)}</td></tr>`).join('');
      SY.yazdir(`<div class="belge">${SY.belgeBasligi('Kat Malikleri ve Sakinler Listesi', SY.tarih(SY.bugun()))}
        <table><thead><tr><th>#</th><th>Bölüm</th><th>Kat</th><th>Kat maliki</th><th>Telefon</th><th>Kiracı</th><th>Telefon</th><th>Kişi</th></tr></thead><tbody>${satir}</tbody></table></div>`, true);
    }
  };

  /* Basit CSV okuyucu: ; veya , ayraç, tırnak desteği */
  function csvOku(m) {
    const ilk = m.split(/\r?\n/)[0];
    const ayr = (ilk.match(/;/g) || []).length >= (ilk.match(/,/g) || []).length ? ';' : (ilk.includes('\t') ? '\t' : ',');
    const sonuc = []; let satir = [], h = '', t = false;
    for (let i = 0; i < m.length; i++) {
      const c = m[i];
      if (t) { if (c === '"') { if (m[i + 1] === '"') { h += '"'; i++; } else t = false; } else h += c; }
      else if (c === '"') t = true;
      else if (c === ayr) { satir.push(h); h = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && m[i + 1] === '\n') i++; satir.push(h); sonuc.push(satir); satir = []; h = ''; }
      else h += c;
    }
    if (h || satir.length) { satir.push(h); sonuc.push(satir); }
    return sonuc;
  }

  SY.gorunum('bolumler', { baslik: 'Daireler / Sakinler', simge: '🏠', sira: 2, ciz, islemler });
})();
