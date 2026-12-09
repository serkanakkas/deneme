'use strict';
/* Merkezi ısıtma yakıt faturası paylaştırma: ortak pay m² oranında, kalan pay ölçer (bölücü) tüketimine göre */
(() => {
  const fatura = (id) => SY.veri.yakitFaturalari.find((f) => f.id === id);
  const dahilBolumler = () => SY.siraliBolumler().filter((b) => b.yakitDahil !== false);

  /** Son faturalandırılmış faturadaki "son okuma" değerleri → yeni faturanın "önceki okuma"sı */
  const oncekiOkumalar = (haric) => {
    const son = SY.veri.yakitFaturalari.filter((f) => f.id !== haric && f.durum === 'faturalandi').sort((a, b) => b.tarih.localeCompare(a.tarih))[0];
    const r = {};
    if (son) for (const [id, o] of Object.entries(son.okumalar || {})) r[id] = o.son;
    return r;
  };

  /** Paylaştırma hesabı */
  SY.yakitHesapla = (f) => {
    const bolumler = f.durum === 'faturalandi' ? Object.keys(f.okumalar).map(SY.bolum).filter(Boolean) : dahilBolumler();
    const satir = bolumler.map((b) => {
      const o = f.okumalar[b.id] || {};
      const tuketim = Math.max(0, SY.yuvarla((Number(o.son) || 0) - (Number(o.onceki) || 0)));
      return { b, m2: Number(b.m2) || 0, onceki: o.onceki ?? '', son: o.son ?? '', tuketim, hata: o.son !== '' && o.son != null && Number(o.son) < Number(o.onceki || 0) };
    });
    const tutar = Number(f.tutar) || 0;
    const oran = Math.min(100, Math.max(0, Number(f.ortakPay) || 0));
    const ortakTutar = SY.yuvarla(tutar * oran / 100);
    const tuketimTutar = SY.yuvarla(tutar - ortakTutar);
    const toplamM2 = satir.reduce((s, x) => s + x.m2, 0);
    const toplamTuketim = satir.reduce((s, x) => s + x.tuketim, 0);
    const ortakPaylar = SY.dagit(ortakTutar, satir.map((x) => x.m2));
    const tuketimYok = toplamTuketim <= 0;
    const tuketimPaylar = SY.dagit(tuketimTutar, satir.map((x) => tuketimYok ? x.m2 : x.tuketim));
    satir.forEach((x, i) => {
      x.ortak = ortakPaylar[i];
      x.tuketimPay = tuketimPaylar[i];
      x.toplam = SY.yuvarla(x.ortak + x.tuketimPay);
    });
    const uyarilar = [];
    if (!satir.length) uyarilar.push('Yakıta dahil bağımsız bölüm yok.');
    if (satir.some((x) => !x.m2)) uyarilar.push('Bazı bölümlerin m² bilgisi eksik: bu bölümler ortak paydan pay alamaz. Daireler sayfasından m² girin.');
    if (tuketimYok && satir.length) uyarilar.push('Hiç pay ölçer tüketimi girilmedi: tüketim payı da m² oranında dağıtılacak.');
    if (satir.some((x) => x.hata)) uyarilar.push('Bazı bölümlerde son okuma, önceki okumadan küçük (kırmızı satırlar). Pay ölçerler sıfırlandıysa önceki okumayı 0 yapın.');
    return { satir, tutar, oran, ortakTutar, tuketimTutar, toplamM2, toplamTuketim, tuketimYok, uyarilar, birimOrtak: toplamM2 ? ortakTutar / toplamM2 : 0, birimTuketim: toplamTuketim ? tuketimTutar / toplamTuketim : 0 };
  };

  const listeCiz = (el) => {
    const liste = [...SY.veri.yakitFaturalari].sort((a, b) => b.tarih.localeCompare(a.tarih));
    el.innerHTML = `
      <div class="baslik-satir"><h1>🔥 Merkezi Sistem Yakıt Paylaştırma</h1>${SY.dugme('yeni', '➕ Yeni yakıt faturası', '', 'ana')}</div>
      <div class="bilgi">Yakıt (doğalgaz / mazot / kömür) faturasını girin, her daire ve dükkânın <b>pay ölçer (ısı bölücü) okumalarını</b> yazın; program
        faturanın <b>ortak kullanım payını m² oranında</b>, kalanını <b>tüketim oranında</b> paylaştırır ve tek tuşla her bölüme yakıt borcu yazar.
        Ortak pay oranını (varsayılan %${SY.sayiYaz(SY.veri.ayarlar.yakitOrtakPay)}) kat malikleri kurulu kararınıza ve ilgili yönetmeliğe göre ayarlayın.</div>
      ${SY.tablo([
        { b: 'Dönem', f: (f) => `<b>${SY.esc(f.donemAdi || SY.ayAdi(f.donem))}</b>` },
        { b: 'Fatura tarihi', f: (f) => SY.tarih(f.tarih) },
        { b: 'Fatura no', f: (f) => SY.esc(f.faturaNo || '') },
        { b: 'Tedarikçi', f: (f) => SY.esc(f.tedarikci || '') },
        { b: 'Ortak pay', s: 'sag', f: (f) => '%' + SY.sayiYaz(f.ortakPay) },
        { b: 'Tutar', s: 'sag', f: (f) => SY.para(f.tutar) },
        { b: 'Durum', f: (f) => f.durum === 'faturalandi' ? '<span class="rozet yesil">Faturalandı</span>' : '<span class="rozet turuncu">Taslak</span>' },
        { b: '', s: 'islemler', f: (f) => SY.kucuk('ac', '📂 Aç', f.id) + (f.durum !== 'faturalandi' ? SY.kucuk('sil', '🗑️', f.id, 'Sil') : '') }
      ], liste, { bos: 'Henüz yakıt faturası girilmedi.' })}`;
  };

  const duzenleCiz = (el, f) => {
    const kilitli = f.durum === 'faturalandi';
    const h = SY.yakitHesapla(f);
    const dis = kilitli ? ' disabled' : '';
    el.innerHTML = `
      <div class="baslik-satir"><h1>🔥 Yakıt faturası — ${SY.esc(f.donemAdi || SY.ayAdi(f.donem))}</h1>
        <a class="dugme" href="#/yakit">← Listeye dön</a>
        ${SY.dugme('yazdir', '🖨️ Dağıtım listesi', f.id)}${SY.dugme('excel', '📥 Excel', f.id)}
        ${kilitli ? SY.dugme('geriAl', '↩️ Faturalandırmayı geri al', f.id, 'tehlike') : SY.dugme('faturalandir', '✅ Kaydet ve bölümlere borç yaz', f.id, 'ana')}</div>
      ${kilitli ? `<div class="basari">Bu fatura ${SY.tarih(f.faturalamaTarihi)} tarihinde ${h.satir.length} bölüme borç olarak yazıldı${f.giderHesap ? ` ve ${f.giderHesap === 'Banka' ? 'bankadan' : 'kasadan'} gider kaydedildi` : ''}. Değişiklik için önce geri alın.</div>` : ''}
      <div class="panel"><div class="alanlar" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">
        <div class="alan"><label>Dönem</label><input type="month" data-f="donem" value="${SY.esc(f.donem)}"${dis}></div>
        <div class="alan"><label>Dönem adı (isteğe bağlı)</label><input data-f="donemAdi" value="${SY.esc(f.donemAdi || '')}" placeholder="Örn. Ocak 2026 ısınma"${dis}></div>
        <div class="alan"><label>Fatura tarihi</label><input type="date" data-f="tarih" value="${SY.esc(f.tarih)}"${dis}></div>
        <div class="alan"><label>Fatura no</label><input data-f="faturaNo" value="${SY.esc(f.faturaNo || '')}"${dis}></div>
        <div class="alan"><label>Tedarikçi</label><input data-f="tedarikci" value="${SY.esc(f.tedarikci || '')}"${dis}></div>
        <div class="alan"><label>Fatura tutarı (₺)</label><input inputmode="decimal" data-f="tutar" data-sayi value="${f.tutar ? SY.para(f.tutar) : ''}"${dis}></div>
        <div class="alan"><label>Ortak kullanım payı (%)</label><input inputmode="decimal" data-f="ortakPay" data-sayi value="${SY.sayiYaz(f.ortakPay)}"${dis}></div>
        <div class="alan"><label>Sakinler için son ödeme</label><input type="date" data-f="vade" value="${SY.esc(f.vade || '')}"${dis}></div>
        <div class="alan"><label>Fatura bedeli ödendi mi?</label><select data-f="giderHesap"${dis}><option value="">Henüz ödenmedi (gider yazma)</option><option value="Kasa"${f.giderHesap === 'Kasa' ? ' selected' : ''}>Kasadan ödendi</option><option value="Banka"${f.giderHesap === 'Banka' ? ' selected' : ''}>Bankadan ödendi</option></select></div>
      </div></div>
      <div id="yakit-ozet"></div>
      <p class="soluk">Okumaları yazın; <b>Enter</b> ile alt satıra geçilir. Birden çok radyatörü olan bölümlerde tüm pay ölçerlerin toplamını girin.
        ${kilitli ? '' : SY.dugme('oncekiDoldur', '⤵️ Önceki okumaları son faturadan al', f.id) + ' ' + SY.dugme('sifirla', 'Önceki okumaları sıfırla', f.id)}</p>
      <div class="tablo-kap"><table class="tablo izgara" id="yakit-tablo"><thead><tr>
        <th>Bölüm</th><th>Oturan</th><th class="sag">m²</th><th class="sag">Önceki okuma</th><th class="sag">Son okuma</th><th class="sag">Tüketim</th>
        <th class="sag">Ortak pay ₺</th><th class="sag">Tüketim payı ₺</th><th class="sag">Toplam ₺</th></tr></thead>
        <tbody>${h.satir.map((x) => `<tr data-bolum="${x.b.id}">
          <td class="salt"><b>${SY.esc(SY.bolumKisa(x.b))}</b>${x.b.tip === 'dukkan' ? ' <span class="rozet">dükkân</span>' : ''}</td>
          <td class="salt">${SY.esc(SY.oturan(x.b))}</td>
          <td class="salt sag">${SY.sayiYaz(x.m2)}</td>
          <td><input class="sag" inputmode="decimal" data-okuma="onceki" value="${x.onceki === '' ? '' : SY.sayiYaz(x.onceki)}"${dis}></td>
          <td><input class="sag" inputmode="decimal" data-okuma="son" value="${x.son === '' ? '' : SY.sayiYaz(x.son)}"${dis}></td>
          <td class="salt sag" data-h="tuketim"></td><td class="salt sag" data-h="ortak"></td><td class="salt sag" data-h="tuketimPay"></td><td class="salt sag kalin" data-h="toplam"></td></tr>`).join('')}</tbody>
        <tfoot><tr><td colspan="2">Toplam</td><td class="sag">${SY.sayiYaz(h.toplamM2)}</td><td></td><td></td><td class="sag" data-t="tuketim"></td><td class="sag" data-t="ortak"></td><td class="sag" data-t="tuketimPay"></td><td class="sag" data-t="toplam"></td></tr></tfoot>
      </table></div>`;

    const guncelle = () => {
      const hh = SY.yakitHesapla(f);
      SY.$('#yakit-ozet', el).innerHTML = `
        <div class="kartlar">
          <div class="kart"><div class="etiket">Fatura tutarı</div><div class="deger">${SY.tl(hh.tutar)}</div></div>
          <div class="kart"><div class="etiket">Ortak pay (%${SY.sayiYaz(hh.oran)}, m² oranında)</div><div class="deger">${SY.tl(hh.ortakTutar)}</div><div class="alt">m² başına ${SY.tl(hh.birimOrtak)}</div></div>
          <div class="kart"><div class="etiket">Tüketim payı (pay ölçere göre)</div><div class="deger">${SY.tl(hh.tuketimTutar)}</div><div class="alt">${hh.tuketimYok ? 'tüketim girilmedi' : 'birim başına ' + SY.tl(hh.birimTuketim)}</div></div>
          <div class="kart"><div class="etiket">Toplam tüketim birimi</div><div class="deger">${SY.sayiYaz(hh.toplamTuketim)}</div><div class="alt">${hh.satir.length} bölüm</div></div>
        </div>${hh.uyarilar.map((u) => `<div class="uyari">⚠️ ${u}</div>`).join('')}`;
      for (const x of hh.satir) {
        const tr = SY.$(`tr[data-bolum="${x.b.id}"]`, el); if (!tr) continue;
        tr.querySelector('[data-h=tuketim]').textContent = SY.sayiYaz(x.tuketim);
        tr.querySelector('[data-h=ortak]').textContent = SY.para(x.ortak);
        tr.querySelector('[data-h=tuketimPay]').textContent = SY.para(x.tuketimPay);
        tr.querySelector('[data-h=toplam]').textContent = SY.para(x.toplam);
        tr.classList.toggle('borclu', x.hata);
      }
      const t = (k) => hh.satir.reduce((s, x) => s + x[k], 0);
      SY.$('[data-t=tuketim]', el).textContent = SY.sayiYaz(t('tuketim'));
      SY.$('[data-t=ortak]', el).textContent = SY.para(t('ortak'));
      SY.$('[data-t=tuketimPay]', el).textContent = SY.para(t('tuketimPay'));
      SY.$('[data-t=toplam]', el).textContent = SY.para(t('toplam'));
    };
    guncelle();
    if (kilitli) return;

    el.addEventListener('input', (e) => {
      const g = e.target;
      if (g.dataset.f) {
        f[g.dataset.f] = g.hasAttribute('data-sayi') ? SY.sayi(g.value) : g.value;
      } else if (g.dataset.okuma) {
        const id = g.closest('tr').dataset.bolum;
        f.okumalar[id] = f.okumalar[id] || { onceki: '', son: '' };
        f.okumalar[id][g.dataset.okuma] = g.value.trim() === '' ? '' : SY.sayi(g.value);
      } else return;
      SY.kaydet();
      guncelle();
    });
    el.addEventListener('change', (e) => {
      const g = e.target;
      if (g.dataset.f === 'tutar' && f.tutar) g.value = SY.para(f.tutar);
      if (g.dataset.okuma && g.value.trim() !== '') g.value = SY.sayiYaz(SY.sayi(g.value));
    });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !e.target.dataset.okuma) return;
      e.preventDefault();
      const tr = e.target.closest('tr');
      const sonraki = (e.shiftKey ? tr.previousElementSibling : tr.nextElementSibling)?.querySelector(`[data-okuma="${e.target.dataset.okuma}"]`);
      if (sonraki) { sonraki.focus(); sonraki.select(); }
    });
  };

  const ciz = (el, [id]) => {
    if (id) { const f = fatura(id); if (f) { const kap = document.createElement('div'); el.appendChild(kap); return duzenleCiz(kap, f); } }
    listeCiz(el);
  };

  const dagitimTablosu = (f) => {
    const h = SY.yakitHesapla(f);
    return `<table><thead><tr><th>Bölüm</th><th>Oturan</th><th class="sag">m²</th><th class="sag">Önceki</th><th class="sag">Son</th><th class="sag">Tüketim</th><th class="sag">Ortak pay</th><th class="sag">Tüketim payı</th><th class="sag">Ödenecek</th></tr></thead><tbody>
      ${h.satir.map((x) => `<tr><td>${SY.esc(SY.bolumAdi(x.b))}</td><td>${SY.esc(SY.oturan(x.b))}</td><td class="sag">${SY.sayiYaz(x.m2)}</td><td class="sag">${x.onceki === '' ? '' : SY.sayiYaz(x.onceki)}</td><td class="sag">${x.son === '' ? '' : SY.sayiYaz(x.son)}</td><td class="sag">${SY.sayiYaz(x.tuketim)}</td><td class="sag">${SY.para(x.ortak)}</td><td class="sag">${SY.para(x.tuketimPay)}</td><td class="sag"><b>${SY.para(x.toplam)}</b></td></tr>`).join('')}
      </tbody><tfoot><tr><th colspan="2">Toplam</th><th class="sag">${SY.sayiYaz(h.toplamM2)}</th><th></th><th></th><th class="sag">${SY.sayiYaz(h.toplamTuketim)}</th><th class="sag">${SY.para(h.ortakTutar)}</th><th class="sag">${SY.para(h.tuketimTutar)}</th><th class="sag">${SY.para(h.tutar)}</th></tr></tfoot></table>
      <p>Fatura tutarı ${SY.tl(h.tutar)}; bunun %${SY.sayiYaz(h.oran)}’ı (${SY.tl(h.ortakTutar)}) ortak kullanım payı olarak m² oranında (m² başına ${SY.tl(h.birimOrtak)}),
      kalan ${SY.tl(h.tuketimTutar)} ${h.tuketimYok ? 'yine m² oranında' : `pay ölçer tüketimi oranında (birim başına ${SY.tl(h.birimTuketim)})`} paylaştırılmıştır.
      ${f.vade ? `Son ödeme tarihi: <b>${SY.tarih(f.vade)}</b>.` : ''}${SY.veri.ayarlar.iban ? ` IBAN: <b>${SY.esc(SY.veri.ayarlar.iban)}</b>` : ''}</p>`;
  };

  const islemler = {
    yeni: () => {
      const a = SY.veri.ayarlar;
      const once = oncekiOkumalar();
      const okumalar = {};
      dahilBolumler().forEach((b) => { okumalar[b.id] = { onceki: once[b.id] ?? '', son: '' }; });
      const f = { id: SY.id(), donem: SY.ayEkle(SY.buAy(), -1), donemAdi: '', tarih: SY.bugun(), faturaNo: '', tedarikci: '', tutar: 0, ortakPay: Number(a.yakitOrtakPay) || 30, vade: SY.gunEkle(SY.bugun(), 15), giderHesap: '', okumalar, durum: 'taslak' };
      SY.veri.yakitFaturalari.push(f); SY.kaydet();
      SY.git('yakit/' + f.id);
    },
    ac: (id) => SY.git('yakit/' + id),
    sil: (id) => { if (!SY.onayla('Taslak fatura silinsin mi?')) return; SY.veri.yakitFaturalari = SY.veri.yakitFaturalari.filter((f) => f.id !== id); SY.kaydet(); SY.ciz(); },
    oncekiDoldur: (id) => {
      const f = fatura(id); const once = oncekiOkumalar(id);
      if (!Object.keys(once).length) return alert('Daha önce faturalandırılmış yakıt faturası yok.');
      dahilBolumler().forEach((b) => { f.okumalar[b.id] = Object.assign(f.okumalar[b.id] || { son: '' }, { onceki: once[b.id] ?? '' }); });
      SY.kaydet(); SY.ciz();
    },
    sifirla: (id) => {
      const f = fatura(id);
      if (!SY.onayla('Tüm önceki okumalar 0 yapılsın mı? (Pay ölçerler yeni sezonda sıfırlandıysa)')) return;
      dahilBolumler().forEach((b) => { f.okumalar[b.id] = Object.assign(f.okumalar[b.id] || { son: '' }, { onceki: 0 }); });
      SY.kaydet(); SY.ciz();
    },
    faturalandir: (id) => {
      const f = fatura(id);
      // Yakıta dahil olup listede olmayan yeni bölümleri ekle
      dahilBolumler().forEach((b) => { if (!f.okumalar[b.id]) f.okumalar[b.id] = { onceki: '', son: '' }; });
      // Artık dahil olmayanları çıkar
      for (const bid of Object.keys(f.okumalar)) { const b = SY.bolum(bid); if (!b || b.yakitDahil === false) delete f.okumalar[bid]; }
      const h = SY.yakitHesapla(f);
      if (!(h.tutar > 0)) return alert('Fatura tutarını girin.');
      if (!h.satir.length) return alert('Yakıta dahil bölüm yok.');
      if (h.satir.some((x) => x.hata)) return alert('Son okuması önceki okumadan küçük satırlar var. Lütfen düzeltin.');
      const eksik = h.satir.filter((x) => x.son === '' || x.son == null).length;
      if (!SY.onayla(`${h.satir.length} bölüme toplam ${SY.tl(h.tutar)} yakıt borcu yazılacak.${eksik ? `\n\n${eksik} bölümde son okuma girilmemiş; bu bölümler yalnızca ortak pay ödeyecek.` : ''}${f.giderHesap ? `\n\nAyrıca ${f.giderHesap.toLowerCase()}dan ${SY.tl(h.tutar)} yakıt gideri yazılacak.` : ''}\n\nOnaylıyor musunuz?`)) return;
      // Boş okumaları kalıcı hale getir
      for (const x of h.satir) { const o = f.okumalar[x.b.id]; if (o.son === '' || o.son == null) o.son = o.onceki === '' ? '' : o.onceki; }
      const ad = f.donemAdi || `${SY.ayAdi(f.donem)} yakıt`;
      for (const x of h.satir) {
        if (x.toplam <= 0) continue;
        SY.veri.tahakkuklar.push({ id: SY.id(), bolumId: x.b.id, tur: 'yakit', yakitId: f.id, donem: f.donem, tarih: f.tarih, vade: f.vade || f.tarih, aciklama: `${ad} (tüketim ${SY.sayiYaz(x.tuketim)}, ${SY.sayiYaz(x.m2)} m²)`, tutar: x.toplam });
      }
      if (f.giderHesap) SY.veri.giderler.push({ id: SY.id(), yakitId: f.id, tarih: f.tarih, tutar: SY.yuvarla(h.tutar), kategori: 'Yakıt', hesap: f.giderHesap, firma: f.tedarikci, belgeNo: f.faturaNo, aciklama: `${ad} faturası` });
      f.durum = 'faturalandi'; f.faturalamaTarihi = SY.bugun();
      SY.kaydet(); SY.ciz(); SY.bildir('Yakıt borçları bölümlere yazıldı.');
    },
    geriAl: (id) => {
      const f = fatura(id);
      const odeme = SY.veri.tahakkuklar.some((t) => t.yakitId === id);
      if (!SY.onayla(`Bu faturadan yazılmış ${SY.veri.tahakkuklar.filter((t) => t.yakitId === id).length} yakıt borcu${f.giderHesap ? ' ve gider kaydı' : ''} silinecek ve fatura taslağa dönecek. Yapılmış tahsilatlar silinmez (bölüm bakiyesinde alacak olarak kalır).\n\nDevam edilsin mi?`)) return;
      if (odeme) SY.veri.tahakkuklar = SY.veri.tahakkuklar.filter((t) => t.yakitId !== id);
      SY.veri.giderler = SY.veri.giderler.filter((g) => g.yakitId !== id);
      f.durum = 'taslak';
      SY.kaydet(); SY.ciz();
    },
    yazdir: (id) => {
      const f = fatura(id);
      SY.yazdir(`<div class="belge">${SY.belgeBasligi('Merkezi Isıtma Yakıt Gideri Dağıtım Listesi', `${SY.esc(f.donemAdi || SY.ayAdi(f.donem))} · Fatura: ${SY.esc(f.faturaNo || '-')} / ${SY.tarih(f.tarih)} ${f.tedarikci ? '· ' + SY.esc(f.tedarikci) : ''}`)}${dagitimTablosu(f)}
        <div class="imzalar"><div>Yönetici<div class="cizgi">${SY.esc(SY.veri.ayarlar.yonetici || '')}</div></div></div></div>`, true);
    },
    excel: (id) => {
      const f = fatura(id); const h = SY.yakitHesapla(f);
      SY.excel(`yakit-${f.donem}`, ['Bölüm', 'Oturan', 'm²', 'Önceki okuma', 'Son okuma', 'Tüketim', 'Ortak pay', 'Tüketim payı', 'Toplam'],
        h.satir.map((x) => [SY.bolumAdi(x.b), SY.oturan(x.b), x.m2, x.onceki, x.son, x.tuketim, x.ortak, x.tuketimPay, x.toplam]));
    }
  };

  SY.gorunum('yakit', { baslik: 'Yakıt Paylaştırma', simge: '🔥', sira: 5, ciz, islemler });
})();
