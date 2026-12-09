'use strict';
/* Kasa ve banka: giderler, diğer gelirler, tüm para hareketleri */
(() => {
  let bas = '', bit = '';

  /** Belirli tarih aralığındaki tüm para hareketleri (tahsilatlar dahil) */
  SY.hareketler = (b1 = '', b2 = '') => {
    const uygun = (x) => (!b1 || x.tarih >= b1) && (!b2 || x.tarih <= b2);
    return [
      ...SY.veri.tahsilatlar.filter(uygun).map((x) => ({ kaynak: 'tahsilat', id: x.id, tarih: x.tarih, hesap: x.hesap || 'Kasa', kategori: 'Aidat / borç tahsilatı', aciklama: `${SY.bolumKisa(x.bolumId)} — ${x.aciklama || ''}`, giris: x.tutar, cikis: 0 })),
      ...SY.veri.gelirler.filter(uygun).map((x) => ({ kaynak: 'gelir', id: x.id, tarih: x.tarih, hesap: x.hesap || 'Kasa', kategori: x.kategori, aciklama: x.aciklama, belgeNo: x.belgeNo, giris: x.tutar, cikis: 0, virman: x.virman })),
      ...SY.veri.giderler.filter(uygun).map((x) => ({ kaynak: 'gider', id: x.id, tarih: x.tarih, hesap: x.hesap || 'Kasa', kategori: x.kategori, aciklama: x.aciklama + (x.firma ? ` (${x.firma})` : ''), belgeNo: x.belgeNo, giris: 0, cikis: x.tutar, yakitId: x.yakitId, virman: x.virman }))
    ].sort((a, b) => a.tarih.localeCompare(b.tarih) || b.giris - a.giris);
  };

  SY.kategoriOzeti = (hareketler) => {
    const gel = {}, gid = {};
    for (const h of hareketler) {
      if (h.virman) continue;
      if (h.giris) gel[h.kategori] = (gel[h.kategori] || 0) + h.giris;
      if (h.cikis) gid[h.kategori] = (gid[h.kategori] || 0) + h.cikis;
    }
    const sirala = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return { gelir: sirala(gel), gider: sirala(gid) };
  };

  const ciz = (el) => {
    const bak = SY.hesapBakiyeleri();
    const once = bas ? SY.hesapBakiyeleri(SY.gunEkle(bas, -1)) : { Toplam: (Number(SY.veri.ayarlar.acilisKasa) || 0) + (Number(SY.veri.ayarlar.acilisBanka) || 0) };
    const liste = SY.hareketler(bas, bit);
    const top = { g: 0, c: 0 };
    liste.forEach((h) => { if (!h.virman) { top.g += h.giris; top.c += h.cikis; } });
    const oz = SY.kategoriOzeti(liste);
    let yur = once.Toplam;
    const satirlar = liste.map((h) => { yur = SY.yuvarla(yur + h.giris - h.cikis); return { ...h, yur }; }).reverse();
    const aylar = [...new Set(SY.hareketler().map((h) => h.tarih.slice(0, 7)))].sort().reverse();
    el.innerHTML = `
      <div class="baslik-satir"><h1>💰 Kasa ve Gelir–Gider</h1>
        ${SY.dugme('gider', '➖ Gider ekle', '', 'ana')}${SY.dugme('gelir', '➕ Diğer gelir ekle')}${SY.dugme('virman', '🔁 Kasa ↔ Banka')}${SY.dugme('rapor', '🖨️ Gelir-gider raporu')}${SY.dugme('excel', '📥 Excel’e aktar')}</div>
      <div class="kartlar">
        <div class="kart"><div class="etiket">💰 Kasa (nakit)</div><div class="deger">${SY.tl(bak.Kasa)}</div></div>
        <div class="kart"><div class="etiket">🏦 Banka</div><div class="deger">${SY.tl(bak.Banka)}</div></div>
        <div class="kart"><div class="etiket">Toplam mevcut</div><div class="deger ${bak.Toplam < 0 ? 'kirmizi' : ''}">${SY.tl(bak.Toplam)}</div></div>
      </div>
      <div class="arac">
        <label>Dönem: <select data-degis="ay"><option value="">Seçiniz…</option>${aylar.map((a) => `<option value="${a}"${bas === a + '-01' && bit === SY.ayinGunu(a, 31) ? ' selected' : ''}>${SY.ayAdi(a)}</option>`).join('')}</select></label>
        <label>Başlangıç <input type="date" data-degis="bas" value="${bas}"></label>
        <label>Bitiş <input type="date" data-degis="bit" value="${bit}"></label>
        ${bas || bit ? SY.dugme('temizle', 'Tümünü göster') : ''}
      </div>
      <div class="kartlar">
        <div class="kart"><div class="etiket">Dönem başı devir</div><div class="deger">${SY.tl(once.Toplam)}</div></div>
        <div class="kart"><div class="etiket">Dönem gelirleri</div><div class="deger yesil">${SY.tl(top.g)}</div></div>
        <div class="kart"><div class="etiket">Dönem giderleri</div><div class="deger kirmizi">${SY.tl(top.c)}</div></div>
        <div class="kart"><div class="etiket">Dönem sonu</div><div class="deger">${SY.tl(once.Toplam + top.g - top.c)}</div></div>
      </div>
      <div class="iki-kolon">
        <div class="panel"><h3>Gelirler (kategori)</h3>${SY.tablo([{ b: 'Kategori', f: (x) => SY.esc(x[0]) }, { b: 'Tutar', s: 'sag', f: (x) => SY.para(x[1]) }], oz.gelir, { bos: 'Gelir yok.' })}</div>
        <div class="panel"><h3>Giderler (kategori)</h3>${SY.tablo([{ b: 'Kategori', f: (x) => SY.esc(x[0]) }, { b: 'Tutar', s: 'sag', f: (x) => SY.para(x[1]) }, { b: '%', s: 'sag', f: (x) => top.c ? SY.sayiYaz(SY.yuvarla(x[1] * 100 / top.c)) : '' }], oz.gider, { bos: 'Gider yok.' })}</div>
      </div>
      <h2>Hareketler</h2>
      ${SY.tablo([
        { b: 'Tarih', f: (h) => SY.tarih(h.tarih) },
        { b: 'Hesap', f: (h) => h.hesap === 'Banka' ? '🏦' : '💰' },
        { b: 'Kategori', f: (h) => SY.esc(h.kategori) },
        { b: 'Açıklama', f: (h) => SY.esc(h.aciklama) + (h.belgeNo ? ` <small class="soluk">Belge: ${SY.esc(h.belgeNo)}</small>` : '') },
        { b: 'Giriş', s: 'sag', f: (h) => h.giris ? `<span class="yesil">${SY.para(h.giris)}</span>` : '' },
        { b: 'Çıkış', s: 'sag', f: (h) => h.cikis ? `<span class="kirmizi">${SY.para(h.cikis)}</span>` : '' },
        { b: 'Bakiye', s: 'sag', f: (h) => SY.para(h.yur) },
        { b: '', s: 'islemler', f: (h) => h.kaynak === 'tahsilat' ? '<small class="soluk">Aidat bölümünden</small>' : h.yakitId ? '<small class="soluk">Yakıt faturasından</small>' : SY.kucuk('duzenle', '✏️', h.kaynak + ':' + h.id) + SY.kucuk('sil', '🗑️', h.kaynak + ':' + h.id) }
      ], satirlar, { bos: 'Bu dönemde hareket yok.' })}`;
  };

  const kayitFormu = (tur, k = {}) => {
    const a = SY.veri.ayarlar;
    const kat = SY.listeyeAyir(tur === 'gider' ? a.giderKategorileri : a.gelirKategorileri);
    SY.form({
      baslik: (k.id ? 'Düzenle: ' : 'Yeni ') + (tur === 'gider' ? 'gider' : 'gelir'),
      alanlar: [
        { ad: 'tarih', etiket: 'Tarih', tip: 'tarih', deger: k.tarih || SY.bugun(), zorunlu: true },
        { ad: 'tutar', etiket: 'Tutar (₺)', tip: 'para', deger: k.tutar ?? '', zorunlu: true },
        { ad: 'kategori', etiket: 'Kategori', tip: 'metin', liste: kat, deger: k.kategori || '', zorunlu: true, ipucu: 'Listeden seçin veya yeni yazın' },
        { ad: 'hesap', etiket: tur === 'gider' ? 'Nereden ödendi' : 'Nereye girdi', tip: 'secim', secenekler: [['Kasa', 'Kasa (nakit)'], ['Banka', 'Banka']], deger: k.hesap || 'Kasa' },
        ...(tur === 'gider' ? [{ ad: 'firma', etiket: 'Firma / kişi', tip: 'metin', deger: k.firma || '' }] : []),
        { ad: 'belgeNo', etiket: 'Fatura / belge no', tip: 'metin', deger: k.belgeNo || '' },
        { ad: 'aciklama', etiket: 'Açıklama', tip: 'metin', deger: k.aciklama || '', genis: true }
      ],
      kaydet: (v) => {
        if (!(v.tutar > 0)) { alert('Tutar girin.'); return false; }
        const dizi = tur === 'gider' ? SY.veri.giderler : SY.veri.gelirler;
        if (k.id) Object.assign(k, v, { tutar: SY.yuvarla(v.tutar) });
        else dizi.push(Object.assign({ id: SY.id() }, v, { tutar: SY.yuvarla(v.tutar) }));
        SY.kaydet(); SY.ciz(); SY.bildir('Kaydedildi.');
      }
    });
  };

  const bul = (anahtar) => {
    const [tur, id] = anahtar.split(':');
    const dizi = tur === 'gider' ? SY.veri.giderler : SY.veri.gelirler;
    return { tur, id, dizi, k: dizi.find((x) => x.id === id) };
  };

  const islemler = {
    gider: () => kayitFormu('gider'),
    gelir: () => kayitFormu('gelir'),
    duzenle: (a) => {
      const { tur, k } = bul(a);
      if (k.virman) return alert('Virman kayıtlarını silip yeniden girin.');
      kayitFormu(tur, k);
    },
    sil: (a) => {
      const { tur, id, k } = bul(a);
      if (!SY.onayla('Kayıt silinsin mi?')) return;
      if (k?.virman) {
        SY.veri.giderler = SY.veri.giderler.filter((x) => x.virman !== k.virman);
        SY.veri.gelirler = SY.veri.gelirler.filter((x) => x.virman !== k.virman);
      } else if (tur === 'gider') SY.veri.giderler = SY.veri.giderler.filter((x) => x.id !== id);
      else SY.veri.gelirler = SY.veri.gelirler.filter((x) => x.id !== id);
      SY.kaydet(); SY.ciz();
    },
    virman: () => SY.form({
      baslik: 'Kasa ile banka arasında aktarım',
      aciklama: 'Örneğin nakit tahsilatları bankaya yatırdığınızda kullanın. Gelir-gider toplamlarını etkilemez.',
      alanlar: [
        { ad: 'yon', etiket: 'Yön', tip: 'secim', secenekler: [['KB', 'Kasadan bankaya'], ['BK', 'Bankadan kasaya']] },
        { ad: 'tarih', etiket: 'Tarih', tip: 'tarih', deger: SY.bugun(), zorunlu: true },
        { ad: 'tutar', etiket: 'Tutar', tip: 'para', zorunlu: true },
        { ad: 'aciklama', etiket: 'Açıklama', tip: 'metin', deger: 'Bankaya yatırılan nakit' }
      ],
      kaydet: (v) => {
        if (!(v.tutar > 0)) return false;
        const vid = SY.id();
        const [c, g] = v.yon === 'KB' ? ['Kasa', 'Banka'] : ['Banka', 'Kasa'];
        SY.veri.giderler.push({ id: SY.id(), virman: vid, tarih: v.tarih, tutar: SY.yuvarla(v.tutar), kategori: 'Virman', hesap: c, aciklama: v.aciklama });
        SY.veri.gelirler.push({ id: SY.id(), virman: vid, tarih: v.tarih, tutar: SY.yuvarla(v.tutar), kategori: 'Virman', hesap: g, aciklama: v.aciklama });
        SY.kaydet(); SY.ciz();
      }
    }),
    ay: (_, s) => { if (s.value) { bas = s.value + '-01'; bit = SY.ayinGunu(s.value, 31); } else { bas = bit = ''; } SY.ciz(); },
    bas: (_, i) => { bas = i.value; SY.ciz(); },
    bit: (_, i) => { bit = i.value; SY.ciz(); },
    temizle: () => { bas = bit = ''; SY.ciz(); },
    excel: () => SY.excel('kasa-hareketleri', ['Tarih', 'Hesap', 'Kategori', 'Açıklama', 'Belge no', 'Giriş', 'Çıkış'],
      SY.hareketler(bas, bit).map((h) => [SY.tarih(h.tarih), h.hesap, h.kategori, h.aciklama, h.belgeNo || '', h.giris || '', h.cikis || ''])),
    rapor: () => SY.yazdir(SY.gelirGiderRaporu(bas, bit))
  };

  /** Yazdırılabilir gelir-gider raporu (faaliyet raporunda da kullanılır) */
  SY.gelirGiderRaporu = (b1, b2, baslik = 'Gelir – Gider Raporu', ayrintili = true) => {
    const once = b1 ? SY.hesapBakiyeleri(SY.gunEkle(b1, -1)) : { Kasa: Number(SY.veri.ayarlar.acilisKasa) || 0, Banka: Number(SY.veri.ayarlar.acilisBanka) || 0 };
    once.Toplam = SY.yuvarla(once.Kasa + once.Banka);
    const sonra = SY.hesapBakiyeleri(b2 || undefined);
    const liste = SY.hareketler(b1, b2);
    const oz = SY.kategoriOzeti(liste);
    const tg = oz.gelir.reduce((s, x) => s + x[1], 0), tc = oz.gider.reduce((s, x) => s + x[1], 0);
    const donem = `${b1 ? SY.tarih(b1) : 'Başlangıç'} – ${b2 ? SY.tarih(b2) : SY.tarih(SY.bugun())}`;
    return `<div class="belge">${SY.belgeBasligi(baslik, donem)}
      <table><tr><th>Dönem başı devir (kasa + banka)</th><td class="sag">${SY.tl(once.Toplam)}</td></tr>
      <tr><th>Dönem gelirleri toplamı</th><td class="sag">${SY.tl(tg)}</td></tr>
      <tr><th>Dönem giderleri toplamı</th><td class="sag">${SY.tl(tc)}</td></tr>
      <tr><th>Dönem sonu mevcut</th><td class="sag"><b>${SY.tl(once.Toplam + tg - tc)}</b> (Kasa: ${SY.tl(sonra.Kasa)}, Banka: ${SY.tl(sonra.Banka)})</td></tr></table>
      <div style="display:flex;gap:16px"><div style="flex:1"><h2>Gelirler</h2><table><thead><tr><th>Kategori</th><th class="sag">Tutar</th></tr></thead><tbody>${oz.gelir.map((x) => `<tr><td>${SY.esc(x[0])}</td><td class="sag">${SY.para(x[1])}</td></tr>`).join('') || '<tr><td colspan="2">—</td></tr>'}</tbody><tfoot><tr><th>Toplam</th><th class="sag">${SY.para(tg)}</th></tr></tfoot></table></div>
      <div style="flex:1"><h2>Giderler</h2><table><thead><tr><th>Kategori</th><th class="sag">Tutar</th></tr></thead><tbody>${oz.gider.map((x) => `<tr><td>${SY.esc(x[0])}</td><td class="sag">${SY.para(x[1])}</td></tr>`).join('') || '<tr><td colspan="2">—</td></tr>'}</tbody><tfoot><tr><th>Toplam</th><th class="sag">${SY.para(tc)}</th></tr></tfoot></table></div></div>
      ${ayrintili ? `<h2>Gider ayrıntısı</h2><table><thead><tr><th>Tarih</th><th>Kategori</th><th>Açıklama</th><th>Belge</th><th class="sag">Tutar</th></tr></thead><tbody>
        ${liste.filter((h) => h.cikis && !h.virman).map((h) => `<tr><td>${SY.tarih(h.tarih)}</td><td>${SY.esc(h.kategori)}</td><td>${SY.esc(h.aciklama)}</td><td>${SY.esc(h.belgeNo || '')}</td><td class="sag">${SY.para(h.cikis)}</td></tr>`).join('') || '<tr><td colspan="5">—</td></tr>'}</tbody></table>` : ''}
    </div>`;
  };

  SY.gorunum('kasa', { baslik: 'Kasa / Gelir-Gider', simge: '💰', sira: 4, ciz, islemler });
})();
