'use strict';
/* Aidat ve borç takibi: tahakkuk, tahsilat, borçlu listesi, ekstre, makbuz, gecikme tazminatı */
(() => {
  let sekme = 'durum';
  let ayFiltre = '';
  const TURLER = { aidat: 'Aidat', yakit: 'Yakıt', gecikme: 'Gecikme tazminatı', ek: 'Ek bütçe', devir: 'Devir borcu', diger: 'Diğer' };
  SY.TAHAKKUK_TURLERI = TURLER;

  const turRozet = (t) => `<span class="rozet ${t === 'yakit' ? 'turuncu' : t === 'gecikme' ? 'kirmizi' : t === 'aidat' ? 'mavi' : ''}">${TURLER[t] || t}</span>`;

  const ciz = (el) => {
    const bolumler = SY.siraliBolumler();
    const durumlar = bolumler.map((b) => ({ b, d: SY.hesapDurumu(b.id) }));
    const alacak = durumlar.reduce((s, x) => s + Math.max(0, x.d.bakiye), 0);
    const gecikmis = durumlar.reduce((s, x) => s + x.d.gecikmis, 0);
    const borclu = durumlar.filter((x) => x.d.bakiye > 0.004).length;
    const buAyTah = SY.veri.tahsilatlar.filter((t) => t.tarih.startsWith(SY.buAy())).reduce((s, t) => s + t.tutar, 0);
    el.innerHTML = `
      <div class="baslik-satir"><h1>💳 Aidat ve Borç Takibi</h1>
        ${SY.dugme('tahsilat', '💵 Tahsilat gir', '', 'ana')}${SY.dugme('aylik', '🗓️ Aylık aidat tahakkuku')}${SY.dugme('tekil', '➕ Borç / ek bütçe ekle')}${SY.dugme('gecikme', '⏰ Gecikme tazminatı')}</div>
      <div class="kartlar">
        <div class="kart"><div class="etiket">Toplam alacak</div><div class="deger ${alacak > 0 ? 'kirmizi' : ''}">${SY.tl(alacak)}</div><div class="alt">${borclu} borçlu bölüm</div></div>
        <div class="kart"><div class="etiket">Vadesi geçmiş</div><div class="deger">${SY.tl(gecikmis)}</div></div>
        <div class="kart"><div class="etiket">Bu ay tahsilat</div><div class="deger yesil">${SY.tl(buAyTah)}</div></div>
      </div>
      <div class="sekmeler">${[['durum', 'Borç durumu'], ['tahakkuk', 'Tahakkuklar (borçlandırma)'], ['tahsilat', 'Tahsilatlar']].map(([k, y]) => `<button data-islem="sekme" data-id="${k}" class="${sekme === k ? 'etkin' : ''}">${y}</button>`).join('')}</div>
      <div id="aidat-govde"></div>`;
    const g = SY.$('#aidat-govde', el);
    if (!bolumler.length) { g.innerHTML = '<div class="bos">Önce <a href="#/bolumler">Daireler</a> bölümünden bağımsız bölümleri ekleyin.</div>'; return; }

    if (sekme === 'durum') {
      g.innerHTML = `<div class="arac">${SY.dugme('borcluListe', '🖨️ Borçlu listesi yazdır')}${SY.dugme('durumExcel', '📥 Excel’e aktar')}</div>` +
        SY.tablo([
          { b: 'Bölüm', f: (x) => `<b>${SY.esc(SY.bolumAdi(x.b))}</b>` },
          { b: 'Malik / Oturan', f: (x) => SY.esc(x.b.malik) + (x.b.kiraci ? `<br><small class="soluk">Kiracı: ${SY.esc(x.b.kiraci)}</small>` : '') },
          { b: 'Toplam borç', s: 'sag', f: (x) => SY.para(x.d.borc) },
          { b: 'Ödenen', s: 'sag', f: (x) => SY.para(x.d.odenen) },
          { b: 'Bakiye', s: 'sag', f: (x) => `<b class="${x.d.bakiye > 0 ? 'kirmizi' : x.d.bakiye < 0 ? 'yesil' : ''}">${SY.para(x.d.bakiye)}</b>${x.d.bakiye < 0 ? '<br><small class="soluk">alacaklı</small>' : ''}` },
          { b: 'Vadesi geçen', s: 'sag', f: (x) => x.d.gecikmis ? `<span class="kirmizi">${SY.para(x.d.gecikmis)}</span>` : '—' },
          { b: '', s: 'islemler', f: (x) => SY.kucuk('tahsilat', '💵 Öde', x.b.id) + SY.kucuk('ekstre', '📄 Ekstre', x.b.id) }
        ], durumlar, {
          satirSinif: (x) => x.d.bakiye > 0.004 ? 'borclu' : '',
          alt: ['Toplam', '', SY.para(durumlar.reduce((s, x) => s + x.d.borc, 0)), SY.para(durumlar.reduce((s, x) => s + x.d.odenen, 0)), SY.para(durumlar.reduce((s, x) => s + x.d.bakiye, 0)), SY.para(gecikmis), '']
        });
    } else {
      const kayitlar = sekme === 'tahakkuk' ? SY.veri.tahakkuklar : SY.veri.tahsilatlar;
      const aylar = [...new Set(kayitlar.map((t) => t.tarih.slice(0, 7)))].sort().reverse();
      if (ayFiltre && !aylar.includes(ayFiltre)) ayFiltre = '';
      const liste = kayitlar.filter((t) => !ayFiltre || t.tarih.startsWith(ayFiltre)).sort((a, b) => b.tarih.localeCompare(a.tarih) || SY.bolumKisa(a.bolumId).localeCompare(SY.bolumKisa(b.bolumId), 'tr', { numeric: true }));
      const toplam = liste.reduce((s, t) => s + t.tutar, 0);
      g.innerHTML = `<div class="arac"><select data-degis="ayFiltre"><option value="">Tüm aylar</option>${aylar.map((a) => `<option value="${a}"${a === ayFiltre ? ' selected' : ''}>${SY.ayAdi(a)}</option>`).join('')}</select>
        ${SY.dugme('listeExcel', '📥 Excel’e aktar')} <span class="soluk">${liste.length} kayıt · toplam ${SY.tl(toplam)}</span></div>` +
        (sekme === 'tahakkuk'
          ? SY.tablo([
            { b: 'Tarih', f: (t) => SY.tarih(t.tarih) },
            { b: 'Vade', f: (t) => SY.tarih(t.vade) },
            { b: 'Bölüm', f: (t) => SY.esc(SY.bolumAdi(t.bolumId)) },
            { b: 'Tür', f: (t) => turRozet(t.tur) },
            { b: 'Açıklama', f: (t) => SY.esc(t.aciklama) },
            { b: 'Tutar', s: 'sag', f: (t) => SY.para(t.tutar) },
            { b: '', s: 'islemler', f: (t) => t.yakitId ? '<small class="soluk">yakıt faturasından</small>' : SY.kucuk('tahakkukDuzenle', '✏️', t.id, 'Düzenle') + SY.kucuk('tahakkukSil', '🗑️', t.id, 'Sil') }
          ], liste, { bos: 'Bu dönemde borçlandırma yok.' })
          : SY.tablo([
            { b: 'Tarih', f: (t) => SY.tarih(t.tarih) },
            { b: 'Makbuz', f: (t) => SY.esc(t.makbuzNo || '') },
            { b: 'Bölüm', f: (t) => SY.esc(SY.bolumAdi(t.bolumId)) },
            { b: 'Ödeyen', f: (t) => SY.esc(t.odeyen || '') },
            { b: 'Hesap', f: (t) => t.hesap === 'Banka' ? '🏦 Banka' : '💰 Kasa' },
            { b: 'Açıklama', f: (t) => SY.esc(t.aciklama) },
            { b: 'Tutar', s: 'sag', f: (t) => SY.para(t.tutar) },
            { b: '', s: 'islemler', f: (t) => SY.kucuk('makbuz', '🧾', t.id, 'Makbuz yazdır') + SY.kucuk('tahsilatDuzenle', '✏️', t.id, 'Düzenle') + SY.kucuk('tahsilatSil', '🗑️', t.id, 'Sil') }
          ], liste, { bos: 'Bu dönemde tahsilat yok.' }));
    }
  };

  const sonrakiMakbuz = () => {
    const n = SY.veri.tahsilatlar.map((t) => parseInt(t.makbuzNo, 10)).filter((x) => !isNaN(x));
    return String((n.length ? Math.max(...n) : 0) + 1);
  };

  const tahsilatFormu = (t = {}) => {
    const b = t.bolumId ? SY.bolum(t.bolumId) : null;
    const d = b ? SY.hesapDurumu(b.id) : null;
    SY.form({
      baslik: t.id ? 'Tahsilatı düzenle' : 'Tahsilat gir',
      alanlar: [
        { ad: 'bolumId', etiket: 'Bağımsız bölüm', tip: 'secim', secenekler: SY.bolumSecenekleri('— Seçin —'), deger: t.bolumId || '', zorunlu: true, genis: true },
        { ad: 'tarih', etiket: 'Tarih', tip: 'tarih', deger: t.tarih || SY.bugun(), zorunlu: true },
        { ad: 'tutar', etiket: 'Tutar (₺)', tip: 'para', deger: t.tutar ?? (d && d.bakiye > 0 ? d.bakiye : ''), zorunlu: true, ipucu: d ? `Güncel bakiye: ${SY.tl(d.bakiye)}` : '' },
        { ad: 'hesap', etiket: 'Ödeme yeri', tip: 'secim', secenekler: [['Kasa', 'Nakit (kasa)'], ['Banka', 'Banka / EFT']], deger: t.hesap || 'Kasa' },
        { ad: 'makbuzNo', etiket: 'Makbuz no', tip: 'metin', deger: t.makbuzNo ?? sonrakiMakbuz() },
        { ad: 'odeyen', etiket: 'Ödeyen', tip: 'metin', deger: t.odeyen ?? (b ? (b.kiraci || b.malik) : ''), liste: b ? [b.malik, b.kiraci].filter(Boolean) : [] },
        { ad: 'aciklama', etiket: 'Açıklama', tip: 'metin', deger: t.aciklama ?? 'Aidat ödemesi', genis: true }
      ],
      degisince: (v, form) => {
        if (v.bolumId && v.bolumId !== form.dataset.son) {
          form.dataset.son = v.bolumId;
          const bb = SY.bolum(v.bolumId), dd = SY.hesapDurumu(v.bolumId);
          const ip = form.elements.tutar.parentElement.querySelector('small') || form.elements.tutar.insertAdjacentElement('afterend', document.createElement('small'));
          ip.textContent = `Güncel bakiye: ${SY.tl(dd.bakiye)}`;
          if (!t.id) { if (dd.bakiye > 0) form.elements.tutar.value = SY.para(dd.bakiye); form.elements.odeyen.value = bb.kiraci || bb.malik || ''; }
        }
      },
      kaydet: (v) => {
        if (!(v.tutar > 0)) { alert('Tutar sıfırdan büyük olmalı.'); return false; }
        const kayit = Object.assign(t.id ? t : { id: SY.id() }, v, { tutar: SY.yuvarla(v.tutar) });
        if (!t.id) SY.veri.tahsilatlar.push(kayit);
        SY.kaydet(); SY.ciz();
        SY.bildir('Tahsilat kaydedildi.');
        if (!t.id && SY.onayla('Makbuz yazdırılsın mı?')) makbuz(kayit.id);
      }
    });
  };

  const makbuz = (id) => {
    const t = SY.veri.tahsilatlar.find((x) => x.id === id); if (!t) return;
    const a = SY.veri.ayarlar;
    const d = SY.hesapDurumu(t.bolumId);
    const tek = (kopya) => `<div class="belge" style="border:1px solid #000;padding:14px 18px;margin-bottom:18px">
      ${SY.belgeBasligi('TAHSİLAT MAKBUZU', `No: ${SY.esc(t.makbuzNo || '-')} · Tarih: ${SY.tarih(t.tarih)} · ${kopya}`)}
      <table><tr><th style="width:30%">Bağımsız bölüm</th><td>${SY.esc(SY.bolumAdi(t.bolumId))}</td></tr>
      <tr><th>Ödeyen</th><td>${SY.esc(t.odeyen || '')}</td></tr>
      <tr><th>Açıklama</th><td>${SY.esc(t.aciklama || '')}</td></tr>
      <tr><th>Ödeme şekli</th><td>${t.hesap === 'Banka' ? 'Banka / EFT' : 'Nakit'}</td></tr>
      <tr><th>Tutar</th><td><b>${SY.tl(t.tutar)}</b> (${yaziyla(t.tutar)})</td></tr>
      <tr><th>Kalan bakiye (bugün)</th><td>${SY.tl(d.bakiye)}</td></tr></table>
      <div class="imzalar"><div>Teslim eden<div class="cizgi">${SY.esc(t.odeyen || '')}</div></div><div>Teslim alan<div class="cizgi">${SY.esc(a.yonetici || 'Yönetici')}</div></div></div></div>`;
    SY.yazdir(tek('Sakin nüshası') + tek('Yönetim nüshası'));
  };

  /* Ekstre: bölümün tüm borç ve ödemeleri, yürüyen bakiye */
  SY.ekstre = (bolumId) => {
    const b = SY.bolum(bolumId);
    const hareket = [
      ...SY.veri.tahakkuklar.filter((t) => t.bolumId === bolumId).map((t) => ({ tarih: t.tarih, aciklama: `${TURLER[t.tur] || ''} — ${t.aciklama || ''}`, borc: t.tutar, alacak: 0, vade: t.vade })),
      ...SY.veri.tahsilatlar.filter((t) => t.bolumId === bolumId).map((t) => ({ tarih: t.tarih, aciklama: `Ödeme${t.makbuzNo ? ' (makbuz ' + t.makbuzNo + ')' : ''} — ${t.aciklama || ''}`, borc: 0, alacak: t.tutar }))
    ].sort((x, y) => x.tarih.localeCompare(y.tarih) || (y.borc - x.borc));
    let bak = 0;
    const satir = hareket.map((h) => { bak = SY.yuvarla(bak + h.borc - h.alacak); return `<tr><td>${SY.tarih(h.tarih)}</td><td>${SY.esc(h.aciklama)}</td><td>${h.vade ? SY.tarih(h.vade) : ''}</td><td class="sag">${h.borc ? SY.para(h.borc) : ''}</td><td class="sag">${h.alacak ? SY.para(h.alacak) : ''}</td><td class="sag">${SY.para(bak)}</td></tr>`; }).join('');
    const govde = `<p><b>${SY.esc(SY.bolumAdi(b))}</b> · Kat maliki: ${SY.esc(b.malik || '-')}${b.kiraci ? ' · Kiracı: ' + SY.esc(b.kiraci) : ''}</p>
      <table class="tablo"><thead><tr><th>Tarih</th><th>Açıklama</th><th>Vade</th><th class="sag">Borç</th><th class="sag">Ödeme</th><th class="sag">Bakiye</th></tr></thead><tbody>${satir || '<tr><td colspan="6">Hareket yok.</td></tr>'}</tbody>
      <tfoot><tr><td colspan="5">Güncel bakiye ${bak > 0 ? '(borçlu)' : bak < 0 ? '(alacaklı)' : ''}</td><td class="sag">${SY.para(bak)}</td></tr></tfoot></table>`;
    SY.pencere('Hesap ekstresi', govde, [
      { yazi: '🖨️ Yazdır', f: (dlg) => { dlg.close(); SY.yazdir(`<div class="belge">${SY.belgeBasligi('Hesap Ekstresi', SY.tarih(SY.bugun()))}${govde}${SY.veri.ayarlar.iban ? `<p>Ödemeler için IBAN: <b>${SY.esc(SY.veri.ayarlar.iban)}</b> (açıklamaya bölüm numaranızı yazınız)</p>` : ''}</div>`); } },
      { yazi: '💵 Tahsilat gir', f: (dlg) => { dlg.close(); tahsilatFormu({ bolumId }); } }
    ]);
  };

  const islemler = {
    sekme: (k) => { sekme = k; ayFiltre = ''; SY.ciz(); },
    ayFiltre: (_, s) => { ayFiltre = s.value; SY.ciz(); },
    tahsilat: (bolumId) => tahsilatFormu(bolumId ? { bolumId } : {}),
    tahsilatDuzenle: (id) => tahsilatFormu(SY.veri.tahsilatlar.find((x) => x.id === id)),
    tahsilatSil: (id) => { if (!SY.onayla('Bu tahsilat silinsin mi?')) return; SY.veri.tahsilatlar = SY.veri.tahsilatlar.filter((x) => x.id !== id); SY.kaydet(); SY.ciz(); },
    makbuz,
    ekstre: (id) => SY.ekstre(id),
    aylik: () => {
      const a = SY.veri.ayarlar;
      const ay = SY.buAy();
      SY.form({
        baslik: 'Aylık aidat tahakkuku',
        aciklama: `Seçilen ay için tüm bölümlere aidat borcu yazılır. Daire: <b>${SY.tl(a.aidatDaire)}</b>, dükkân: <b>${SY.tl(a.aidatDukkan)}</b> (bölüme özel aidat girilmişse o kullanılır). Aynı ay için daha önce aidat yazılmış bölümler atlanır.`,
        alanlar: [
          { ad: 'ay', etiket: 'Dönem (ay)', tip: 'ay', deger: ay, zorunlu: true },
          { ad: 'adet', etiket: 'Kaç ay birden', tip: 'sayi', deger: 1, ipucu: 'Örn. 12 yazarsanız yılın tamamı tahakkuk eder.' },
          { ad: 'vadeGun', etiket: 'Son ödeme günü', tip: 'sayi', deger: a.sonOdemeGunu || 10 }
        ],
        kaydet: (v) => {
          if (!a.aidatDaire && !a.aidatDukkan && !SY.veri.bolumler.some((b) => Number(b.aidat) > 0)) { alert('Önce Ayarlar’dan aidat tutarını girin.'); return false; }
          let n = 0, toplam = 0;
          const adet = Math.min(24, Math.max(1, Math.round(v.adet || 1)));
          for (let i = 0; i < adet; i++) {
            const donem = SY.ayEkle(v.ay, i);
            for (const b of SY.veri.bolumler) {
              const tutar = SY.bolumAidati(b);
              if (!tutar) continue;
              if (SY.veri.tahakkuklar.some((t) => t.bolumId === b.id && t.tur === 'aidat' && t.donem === donem)) continue;
              SY.veri.tahakkuklar.push({ id: SY.id(), bolumId: b.id, tur: 'aidat', donem, tarih: `${donem}-01`, vade: SY.ayinGunu(donem, v.vadeGun), aciklama: `${SY.ayAdi(donem)} aidatı`, tutar });
              n++; toplam += tutar;
            }
          }
          SY.kaydet(); SY.ciz(); SY.bildir(`${n} bölüme toplam ${SY.tl(toplam)} aidat yazıldı.`);
        }
      });
    },
    tekil: () => SY.form({
      baslik: 'Borç / ek bütçe ekle',
      aciklama: 'Tek bir bölüme veya tüm bölümlere borç yazar. Tüm bölümlere yazarken toplam tutarı eşit, arsa payına ya da m²’ye göre paylaştırabilirsiniz.',
      alanlar: [
        { ad: 'kime', etiket: 'Kime', tip: 'secim', secenekler: [['', 'Tüm bölümler'], ...SY.bolumSecenekleri()], genis: true },
        { ad: 'tur', etiket: 'Tür', tip: 'secim', secenekler: Object.entries(TURLER).filter(([k]) => k !== 'yakit'), deger: 'ek' },
        { ad: 'yontem', etiket: 'Tüm bölümlere ise', tip: 'secim', secenekler: [['her', 'Her bölüme bu tutar'], ['esit', 'Toplam tutarı eşit böl'], ['arsa', 'Toplamı arsa payına göre böl'], ['m2', 'Toplamı m²’ye göre böl']] },
        { ad: 'tutar', etiket: 'Tutar (₺)', tip: 'para', zorunlu: true },
        { ad: 'tarih', etiket: 'Tarih', tip: 'tarih', deger: SY.bugun(), zorunlu: true },
        { ad: 'vade', etiket: 'Son ödeme', tip: 'tarih', deger: SY.gunEkle(SY.bugun(), 15) },
        { ad: 'aciklama', etiket: 'Açıklama', tip: 'metin', zorunlu: true, genis: true, ipucu: 'Örn. "Çatı onarımı ek bütçe (Genel kurul kararı 12.03.2026)"' }
      ],
      kaydet: (v) => {
        if (!(v.tutar > 0)) { alert('Tutar girin.'); return false; }
        const hedef = v.kime ? [SY.bolum(v.kime)] : SY.siraliBolumler();
        let tutarlar;
        if (v.kime || v.yontem === 'her') tutarlar = hedef.map(() => SY.yuvarla(v.tutar));
        else {
          const w = hedef.map((b) => v.yontem === 'arsa' ? Number(b.arsaPayi) || 0 : v.yontem === 'm2' ? Number(b.m2) || 0 : 1);
          if (!w.some((x) => x > 0)) { alert(v.yontem === 'arsa' ? 'Arsa payları girilmemiş.' : 'm² bilgileri girilmemiş.'); return false; }
          tutarlar = SY.dagit(v.tutar, w);
        }
        hedef.forEach((b, i) => { if (tutarlar[i] > 0) SY.veri.tahakkuklar.push({ id: SY.id(), bolumId: b.id, tur: v.tur, donem: v.tarih.slice(0, 7), tarih: v.tarih, vade: v.vade || v.tarih, aciklama: v.aciklama, tutar: tutarlar[i] }); });
        SY.kaydet(); SY.ciz(); SY.bildir(`${hedef.length} bölüme borç yazıldı.`);
      }
    }),
    tahakkukDuzenle: (id) => {
      const t = SY.veri.tahakkuklar.find((x) => x.id === id);
      SY.form({
        baslik: 'Borç kaydını düzenle',
        alanlar: [
          { ad: 'bolumId', etiket: 'Bölüm', tip: 'secim', secenekler: SY.bolumSecenekleri(), deger: t.bolumId, genis: true },
          { ad: 'tur', etiket: 'Tür', tip: 'secim', secenekler: Object.entries(TURLER), deger: t.tur },
          { ad: 'tutar', etiket: 'Tutar', tip: 'para', deger: t.tutar, zorunlu: true },
          { ad: 'tarih', etiket: 'Tarih', tip: 'tarih', deger: t.tarih, zorunlu: true },
          { ad: 'vade', etiket: 'Vade', tip: 'tarih', deger: t.vade },
          { ad: 'aciklama', etiket: 'Açıklama', tip: 'metin', deger: t.aciklama, genis: true }
        ],
        kaydet: (v) => { Object.assign(t, v, { tutar: SY.yuvarla(v.tutar) }); SY.kaydet(); SY.ciz(); }
      });
    },
    tahakkukSil: (id) => { if (!SY.onayla('Bu borç kaydı silinsin mi?')) return; SY.veri.tahakkuklar = SY.veri.tahakkuklar.filter((x) => x.id !== id); SY.kaydet(); SY.ciz(); },
    gecikme: () => {
      const a = SY.veri.ayarlar;
      SY.form({
        baslik: 'Gecikme tazminatı tahakkuku',
        aciklama: `Kat Mülkiyeti Kanunu md. 20’ye göre ödemeyi geciktiren kat maliki, geciktiği günler için <b>aylık %5</b> gecikme tazminatı öder. Bu işlem, seçilen tarihte vadesi geçmiş ve ödenmemiş borçların (gecikme tazminatı borçları hariç) üzerinden, son tahakkuktan bu yana geçen gün sayısına göre hesaplar.`,
        alanlar: [
          { ad: 'tarih', etiket: 'Hesap tarihi', tip: 'tarih', deger: SY.bugun(), zorunlu: true },
          { ad: 'oran', etiket: 'Aylık oran (%)', tip: 'sayi', deger: a.gecikmeOrani ?? 5 }
        ],
        kaydet: (v) => {
          const satirlar = [];
          for (const b of SY.siraliBolumler()) {
            const d = SY.hesapDurumu(b.id, v.tarih);
            let tutar = 0;
            for (const t of d.acik) {
              if (t.tur === 'gecikme') continue;
              const vade = t.vade || t.tarih;
              if (vade >= v.tarih) continue;
              const son = t.gecikmeSon && t.gecikmeSon > vade ? t.gecikmeSon : vade;
              const gun = Math.round((new Date(v.tarih) - new Date(son)) / 864e5);
              if (gun <= 0) continue;
              tutar += t.acik * (v.oran / 100) * (gun / 30);
            }
            tutar = SY.yuvarla(tutar);
            if (tutar > 0) satirlar.push({ b, tutar, acik: d.acik });
          }
          if (!satirlar.length) { alert('Gecikme tazminatı doğacak borç bulunamadı.'); return false; }
          const ozet = satirlar.map((s) => `${SY.bolumKisa(s.b)}: ${SY.tl(s.tutar)}`).join('\n');
          if (!SY.onayla(`Aşağıdaki gecikme tazminatları yazılsın mı?\n\n${ozet}`)) return false;
          for (const s of satirlar) {
            SY.veri.tahakkuklar.push({ id: SY.id(), bolumId: s.b.id, tur: 'gecikme', donem: v.tarih.slice(0, 7), tarih: v.tarih, vade: v.tarih, aciklama: `Gecikme tazminatı (%${SY.sayiYaz(v.oran)}/ay, ${SY.tarih(v.tarih)} itibarıyla)`, tutar: s.tutar });
            for (const t of s.acik) { const asil = SY.veri.tahakkuklar.find((x) => x.id === t.id); if (asil && asil.tur !== 'gecikme' && (asil.vade || asil.tarih) < v.tarih) asil.gecikmeSon = v.tarih; }
          }
          SY.kaydet(); SY.ciz(); SY.bildir(`${satirlar.length} bölüme gecikme tazminatı yazıldı.`);
        }
      });
    },
    borcluListe: () => {
      const liste = SY.siraliBolumler().map((b) => ({ b, d: SY.hesapDurumu(b.id) })).filter((x) => x.d.bakiye > 0.004);
      const satir = liste.map((x, i) => `<tr><td>${i + 1}</td><td>${SY.esc(SY.bolumAdi(x.b))}</td><td>${SY.esc(x.b.malik)}</td><td>${SY.esc(x.b.kiraci || '')}</td><td class="sag">${SY.para(x.d.gecikmis)}</td><td class="sag">${SY.para(x.d.bakiye)}</td></tr>`).join('');
      SY.yazdir(`<div class="belge">${SY.belgeBasligi('Borçlu Bağımsız Bölümler Listesi', SY.tarih(SY.bugun()) + ' itibarıyla')}
        <table><thead><tr><th>#</th><th>Bölüm</th><th>Kat maliki</th><th>Kiracı</th><th class="sag">Vadesi geçen</th><th class="sag">Toplam borç</th></tr></thead><tbody>${satir || '<tr><td colspan="6">Borçlu bölüm yok.</td></tr>'}</tbody>
        <tfoot><tr><th colspan="4">Toplam</th><th class="sag">${SY.para(liste.reduce((s, x) => s + x.d.gecikmis, 0))}</th><th class="sag">${SY.para(liste.reduce((s, x) => s + x.d.bakiye, 0))}</th></tr></tfoot></table></div>`);
    },
    durumExcel: () => SY.excel('borc-durumu', ['Bölüm', 'Kat maliki', 'Kiracı', 'Toplam borç', 'Ödenen', 'Bakiye', 'Vadesi geçen'],
      SY.siraliBolumler().map((b) => { const d = SY.hesapDurumu(b.id); return [SY.bolumAdi(b), b.malik, b.kiraci, d.borc, d.odenen, d.bakiye, d.gecikmis]; })),
    listeExcel: () => {
      if (sekme === 'tahakkuk') SY.excel('tahakkuklar', ['Tarih', 'Vade', 'Bölüm', 'Tür', 'Açıklama', 'Tutar'], SY.veri.tahakkuklar.filter((t) => !ayFiltre || t.tarih.startsWith(ayFiltre)).map((t) => [SY.tarih(t.tarih), SY.tarih(t.vade), SY.bolumAdi(t.bolumId), TURLER[t.tur], t.aciklama, t.tutar]));
      else SY.excel('tahsilatlar', ['Tarih', 'Makbuz', 'Bölüm', 'Ödeyen', 'Hesap', 'Açıklama', 'Tutar'], SY.veri.tahsilatlar.filter((t) => !ayFiltre || t.tarih.startsWith(ayFiltre)).map((t) => [SY.tarih(t.tarih), t.makbuzNo, SY.bolumAdi(t.bolumId), t.odeyen, t.hesap, t.aciklama, t.tutar]));
    }
  };

  /* Tutarı yazıyla (makbuz için) */
  function yaziyla(n) {
    const bir = ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz'];
    const on = ['', 'On', 'Yirmi', 'Otuz', 'Kırk', 'Elli', 'Altmış', 'Yetmiş', 'Seksen', 'Doksan'];
    const uc = (x) => { const y = Math.floor(x / 100), o = Math.floor((x % 100) / 10), b = x % 10; return (y ? (y > 1 ? bir[y] : '') + 'Yüz' : '') + on[o] + bir[b]; };
    const kurus = Math.round(n * 100) % 100;
    let tl = Math.floor(Math.round(n * 100) / 100);
    if (tl === 0 && kurus === 0) return 'Sıfır TL';
    const birim = ['', 'Bin', 'Milyon', 'Milyar'];
    let s = '', i = 0;
    while (tl > 0) {
      const p = tl % 1000;
      if (p) s = (i === 1 && p === 1 ? '' : uc(p)) + birim[i] + s;
      tl = Math.floor(tl / 1000); i++;
    }
    return (s ? s + ' TL' : '') + (kurus ? (s ? ' ' : '') + uc(kurus) + ' Kuruş' : '');
  }
  SY.yaziyla = yaziyla;

  SY.tahsilatFormu = tahsilatFormu;
  SY.gorunum('aidat', { baslik: 'Aidat / Borçlar', simge: '💳', sira: 3, ciz, islemler });
})();
