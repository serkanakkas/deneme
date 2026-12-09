'use strict';
/* Kat malikleri kurulu (genel kurul): çağrı, hazirun cetveli, yeter sayı, karar tutanağı,
   yönetici faaliyet raporu, denetim raporu, işletme projesi (bütçe) */
(() => {
  const SEKMELER = [
    ['bilgi', '📝 Bilgiler ve gündem'], ['davet', '✉️ Çağrı'], ['hazirun', '✍️ Hazirun cetveli'],
    ['tutanak', '📜 Karar tutanağı'], ['faaliyet', '📊 Faaliyet raporu'], ['denetim', '🔎 Denetim raporu'], ['butce', '🧮 İşletme projesi']
  ];
  const VARSAYILAN_GUNDEM = [
    'Açılış ve yoklama',
    'Toplantı başkanı ve yazmanın (divan heyeti) seçilmesi',
    'Yönetici faaliyet raporunun ve gelir-gider hesaplarının okunması ve görüşülmesi',
    'Denetçi raporunun okunması ve görüşülmesi',
    'Yönetici ve denetçinin ayrı ayrı ibra edilmesi',
    'Yeni dönem yönetici ve denetçi seçimi',
    'Yeni dönem işletme projesinin (bütçe ve aidat) görüşülerek karara bağlanması',
    'Dilek ve temenniler, kapanış'
  ];
  const toplanti = (id) => SY.veri.toplantilar.find((m) => m.id === id);
  const gundem = (m) => String(m.gundem || '').split('\n').map((s) => s.replace(/^\s*\d+[.)-]\s*/, '').trim()).filter(Boolean);
  const turAdi = (m) => m.tur === 'olaganustu' ? 'Olağanüstü' : 'Olağan';
  const zaman = (t, s) => `${SY.tarih(t)}${s ? ' saat ' + s : ''}`;

  const yeniToplanti = () => {
    const y = new Date().getFullYear();
    const a = SY.veri.ayarlar;
    return {
      id: SY.id(), tur: 'olagan', tarih: SY.gunEkle(SY.bugun(), 20), saat: '19:00', yer: a.siteAdi ? `${a.siteAdi} toplantı salonu` : '',
      ikinciTarih: SY.gunEkle(SY.bugun(), 27), ikinciSaat: '19:00', ikinciYer: '',
      gundem: VARSAYILAN_GUNDEM.map((g, i) => `${i + 1}. ${g}`).join('\n'),
      donemBas: `${y - 1}-01-01`, donemBit: `${y - 1}-12-31`,
      katilim: {}, hangi: '1', divanBaskan: '', divanYazman: '', divanOy: '', kararlar: {}, secilenYonetici: '', secilenDenetci: '',
      yapilanIsler: '', denetimGorus: '', butce: { kalemler: [], artis: 0, ay: 12 }
    };
  };

  /* ---------- Hazirun ve yeter sayı ---------- */
  const yeterSayi = (m) => {
    const bolumler = SY.siraliBolumler();
    const N = bolumler.length;
    const P = SY.toplamArsaPayi();
    let n = 0, p = 0, asil = 0, vek = 0;
    const vekiller = {}, malikOy = {};
    for (const b of bolumler) {
      const k = m.katilim[b.id] || {};
      const ad = (b.malik || '').trim().toLocaleLowerCase('tr');
      if (ad) malikOy[ad] = (malikOy[ad] || 0) + 1;
      if (k.d === 'asaleten' || k.d === 'vekaleten') {
        n++; p += Number(b.arsaPayi) || 0;
        if (k.d === 'asaleten') asil++; else { vek++; const v = (k.vekil || '').trim().toLocaleLowerCase('tr'); if (v) vekiller[v] = (vekiller[v] || 0) + 1; }
      }
    }
    const uyarilar = [];
    if (N > 20) {
      const sinir = Math.floor(N * 0.05);
      for (const [v, s] of Object.entries(vekiller)) if (s > sinir) uyarilar.push(`“${v}” ${s} kat malikini temsil ediyor. Kat maliki sayısı 20’den fazla olduğunda bir kişi kat maliklerinin %5’inden (${sinir}) fazlasını temsil edemez (KMK md. 31).`);
    }
    for (const [ad, s] of Object.entries(malikOy)) if (N && s > N / 3) uyarilar.push(`“${ad}” ${s} bölüme sahip; bir kat malikinin oy sayısı tüm oyların üçte birinden fazla olamaz (KMK md. 31).`);
    if (!P) uyarilar.push('Arsa payları girilmemiş; arsa payı çoğunluğu hesaplanamıyor. Daireler sayfasından girin.');
    const sayiTamam = n > N / 2, payTamam = P > 0 && p > P / 2;
    return { N, P, n, p, asil, vek, sayiTamam, payTamam, ilkTamam: sayiTamam && payTamam, karar: Math.floor(n / 2) + 1, uyarilar };
  };

  const yeterHtml = (m) => {
    const y = yeterSayi(m);
    const yuzde = (a, b) => b ? Math.min(100, a * 100 / b) : 0;
    return `<div class="yeter">
      <div class="kart"><div class="etiket">Katılan bağımsız bölüm (oy)</div><div class="deger">${y.n} / ${y.N}</div><div class="alt">${y.asil} asaleten, ${y.vek} vekaleten · gereken: ${Math.floor(y.N / 2) + 1}</div><div class="cubuk"><span style="width:${yuzde(y.n, y.N)}%"></span></div></div>
      <div class="kart"><div class="etiket">Katılan arsa payı</div><div class="deger">${SY.sayiYaz(y.p)} / ${SY.sayiYaz(y.P)}</div><div class="alt">%${SY.sayiYaz(SY.yuvarla(yuzde(y.p, y.P)))} · yarıdan fazlası gerekir</div><div class="cubuk"><span style="width:${yuzde(y.p, y.P)}%"></span></div></div>
      <div class="kart"><div class="etiket">Sonuç</div><div class="deger ${m.hangi === '2' || y.ilkTamam ? 'yesil' : 'kirmizi'}" style="font-size:1.05rem">${m.hangi === '2' ? 'İkinci toplantı: yeter sayı aranmaz' : y.ilkTamam ? '✅ Toplantı yeter sayısı sağlandı' : '❌ Sağlanamadı'}</div>
        <div class="alt">${m.hangi === '2' ? 'Kararlar katılanların oy çokluğu ile alınır' : y.ilkTamam ? `Kararlar için en az ${y.karar} oy gerekir (oy çokluğu)` : 'Sayı ve arsa payı çoğunluğu birlikte gerekir (KMK md. 30). İkinci toplantıya kalır.'}</div></div>
    </div>${y.uyarilar.map((u) => `<div class="uyari">⚠️ ${SY.esc(u)}</div>`).join('')}`;
  };

  /* ---------- Faaliyet raporu verileri ---------- */
  const donemVerisi = (m) => {
    const b1 = m.donemBas, b2 = m.donemBit;
    const icinde = (t) => (!b1 || t >= b1) && (!b2 || t <= b2);
    const tah = SY.veri.tahakkuklar.filter((t) => icinde(t.tarih));
    const tahTur = {};
    tah.forEach((t) => { tahTur[t.tur] = (tahTur[t.tur] || 0) + t.tutar; });
    const tahsilat = SY.veri.tahsilatlar.filter((t) => icinde(t.tarih)).reduce((s, t) => s + t.tutar, 0);
    const borclular = SY.siraliBolumler().map((b) => ({ b, d: SY.hesapDurumuTarihte(b.id, b2 || SY.bugun()) })).filter((x) => x.d > 0.004);
    const yakit = SY.veri.yakitFaturalari.filter((f) => f.durum === 'faturalandi' && icinde(f.tarih));
    const ariza = SY.veri.arizalar.filter((a) => icinde(a.tarih));
    return { tahTur, tahToplam: tah.reduce((s, t) => s + t.tutar, 0), tahsilat, borclular, yakit, ariza };
  };

  /** Belirli tarihteki bakiye (o tarihe kadarki borç - ödeme) */
  SY.hesapDurumuTarihte = (bolumId, tarih) => SY.yuvarla(
    SY.veri.tahakkuklar.filter((t) => t.bolumId === bolumId && t.tarih <= tarih).reduce((s, t) => s + t.tutar, 0) -
    SY.veri.tahsilatlar.filter((t) => t.bolumId === bolumId && t.tarih <= tarih).reduce((s, t) => s + t.tutar, 0));

  /* ---------- İşletme projesi ---------- */
  const ESIT_KALEM = /personel|maaş|maas|sgk|kapıcı|kapici|kalorifer|bahçıvan|bahcivan|bekçi|bekci|güvenlik|guvenlik/i;
  const butceHesapla = (m) => {
    const bt = m.butce || (m.butce = { kalemler: [], artis: 0, ay: 12 });
    const bolumler = SY.siraliBolumler();
    const ay = Math.max(1, Number(bt.ay) || 12);
    const paylar = bolumler.map(() => 0);
    let toplam = 0;
    for (const k of bt.kalemler) {
      const t = Number(k.tutar) || 0; toplam += t;
      const w = bolumler.map((b) => k.yontem === 'esit' ? 1 : k.yontem === 'm2' ? Number(b.m2) || 0 : Number(b.arsaPayi) || 0);
      const d = w.some((x) => x > 0) ? SY.dagit(t, w) : SY.dagit(t, bolumler.map(() => 1));
      d.forEach((x, i) => { paylar[i] += x; });
    }
    return { bt, ay, toplam: SY.yuvarla(toplam), aylikToplam: SY.yuvarla(toplam / ay), satir: bolumler.map((b, i) => ({ b, yillik: SY.yuvarla(paylar[i]), aylik: Math.ceil(paylar[i] / ay * 100) / 100 })) };
  };

  /* ---------- Belgeler ---------- */
  const davetMetni = (m, kime = 'Sayın Kat Maliki') => {
    const a = SY.veri.ayarlar;
    return `<p>${SY.esc(kime)},</p>
      <p>${SY.esc(a.siteAdi || 'Apartmanımız')} kat malikleri kurulu <b>${turAdi(m).toLocaleLowerCase('tr')} toplantısı</b>, aşağıdaki gündemi görüşmek üzere
      <b>${zaman(m.tarih, m.saat)}</b>’de <b>${SY.esc(m.yer || '……………')}</b> adresinde yapılacaktır.</p>
      <p>İlk toplantıda Kat Mülkiyeti Kanunu’nun 30. maddesinde öngörülen toplantı yeter sayısı sağlanamadığı takdirde ikinci toplantı
      <b>${zaman(m.ikinciTarih, m.ikinciSaat)}</b>’de <b>${SY.esc(m.ikinciYer || m.yer || '……………')}</b> adresinde yapılacaktır.</p>
      <p>Toplantıya bizzat katılamayacak kat maliklerimizin, kendilerini temsil edecek kişiye yazılı vekâletname vermeleri rica olunur.</p>
      <h2>GÜNDEM</h2><ol>${gundem(m).map((g) => `<li>${SY.esc(g)}</li>`).join('')}</ol>
      <div class="imzalar"><div>Yönetici<div class="cizgi">${SY.esc(a.yonetici || '')}</div></div></div>`;
  };

  const vekaletname = (m) => `<div class="belge">${SY.belgeBasligi('VEKÂLETNAME')}
    <p>${SY.esc(SY.veri.ayarlar.siteAdi || '……… Apartmanı')} kat malikleri kurulunun <b>${zaman(m.tarih, m.saat)}</b> tarihinde yapılacak ${turAdi(m).toLocaleLowerCase('tr')} toplantısında
    ve çoğunluk sağlanamaması halinde <b>${zaman(m.ikinciTarih, m.ikinciSaat)}</b> tarihinde yapılacak ikinci toplantıda, maliki bulunduğum ……… numaralı bağımsız bölüm adına
    beni temsile, gündem maddelerini görüşmeye, oy kullanmaya ve tutanakları imzalamaya</p>
    <p>Sayın ……………………………………………… (T.C. Kimlik No: ……………………) ’yi vekil tayin ettim.</p>
    <table style="margin-top:30px"><tr><th style="width:35%">Vekâlet veren kat maliki</th><td></td></tr><tr><th>Bağımsız bölüm</th><td></td></tr><tr><th>Tarih</th><td></td></tr><tr><th>İmza</th><td style="height:50px"></td></tr></table></div>`;

  const hazirunBelgesi = (m, bosImza = true) => {
    const y = yeterSayi(m);
    const satir = SY.siraliBolumler().map((b, i) => {
      const k = m.katilim[b.id] || {};
      return `<tr><td>${i + 1}</td><td>${SY.esc(SY.bolumAdi(b))}</td><td class="sag">${b.arsaPayi === '' || b.arsaPayi == null ? '' : SY.sayiYaz(b.arsaPayi)}</td><td>${SY.esc(b.malik || '')}</td>
        <td>${bosImza ? '' : k.d === 'asaleten' ? 'Asaleten' : k.d === 'vekaleten' ? 'Vekaleten' : '—'}</td><td>${bosImza ? '' : SY.esc(k.d === 'vekaleten' ? k.vekil || '' : '')}</td><td class="imza"></td></tr>`;
    }).join('');
    return `<div class="belge">${SY.belgeBasligi('HAZİRUN CETVELİ', `Kat Malikleri Kurulu ${turAdi(m)} Toplantısı — ${zaman(m.hangi === '2' ? m.ikinciTarih : m.tarih, m.hangi === '2' ? m.ikinciSaat : m.saat)} (${m.hangi === '2' ? 'ikinci' : 'ilk'} toplantı) · ${SY.esc(m.hangi === '2' ? m.ikinciYer || m.yer : m.yer)}`)}
      <table><thead><tr><th>#</th><th>Bağımsız bölüm</th><th class="sag">Arsa payı</th><th>Kat maliki</th><th>Katılım</th><th>Vekil adı soyadı</th><th>İmza</th></tr></thead><tbody>${satir}</tbody></table>
      ${bosImza ? `<p>Toplam bağımsız bölüm: <b>${y.N}</b> · Toplam arsa payı: <b>${SY.sayiYaz(y.P)}</b> · Toplantı yeter sayısı (ilk toplantı): <b>${Math.floor(y.N / 2) + 1}</b> bölüm ve <b>${SY.sayiYaz(y.P / 2)}</b>’den fazla arsa payı.</p>`
        : `<p>Toplantıya ${y.N} bağımsız bölümden <b>${y.n}</b>’i (${y.asil} asaleten, ${y.vek} vekaleten) katılmış olup katılanların arsa payı toplamı <b>${SY.sayiYaz(y.p)} / ${SY.sayiYaz(y.P)}</b>’dir.
          ${m.hangi === '2' ? 'İkinci toplantı olduğundan toplantı yeter sayısı aranmamıştır.' : y.ilkTamam ? 'Toplantı yeter sayısı sağlanmıştır.' : 'Toplantı yeter sayısı sağlanamamıştır.'}</p>`}
      <div class="imzalar"><div>Toplantı başkanı<div class="cizgi">${SY.esc(m.divanBaskan || '')}</div></div><div>Yazman<div class="cizgi">${SY.esc(m.divanYazman || '')}</div></div><div>Yönetici<div class="cizgi">${SY.esc(SY.veri.ayarlar.yonetici || '')}</div></div></div></div>`;
  };

  const tutanakBelgesi = (m) => {
    const y = yeterSayi(m);
    const a = SY.veri.ayarlar;
    const tarih = m.hangi === '2' ? m.ikinciTarih : m.tarih, saat = m.hangi === '2' ? m.ikinciSaat : m.saat, yer = m.hangi === '2' ? m.ikinciYer || m.yer : m.yer;
    return `<div class="belge">${SY.belgeBasligi('KAT MALİKLERİ KURULU TOPLANTI TUTANAĞI', `${turAdi(m)} toplantı · ${zaman(tarih, saat)}`)}
      <p>${SY.esc(a.siteAdi || '……… Apartmanı')} kat malikleri kurulu ${turAdi(m).toLocaleLowerCase('tr')} toplantısı, ${zaman(tarih, saat)}’de ${SY.esc(yer || '……')} adresinde
      ${m.hangi === '2' ? 'ilk toplantıda yeter sayı sağlanamadığından ikinci toplantı olarak ' : ''}yapılmıştır. Hazirun cetveline göre ${y.N} bağımsız bölümden ${y.n}’i
      (${y.asil} asaleten, ${y.vek} vekaleten), toplam ${SY.sayiYaz(y.P)} arsa payının ${SY.sayiYaz(y.p)}’i toplantıda temsil edilmiştir.
      ${m.hangi === '2' ? 'Kararlar katılanların oy çokluğu ile alınmıştır.' : y.ilkTamam ? 'Toplantı yeter sayısının sağlandığı görülerek gündemin görüşülmesine geçilmiştir.' : '<b>Toplantı yeter sayısı sağlanamamıştır.</b>'}</p>
      ${gundem(m).map((g, i) => `<h2>${i + 1}. ${SY.esc(g)}</h2><p class="metin">${SY.esc(m.kararlar[i] || '……………………………………………………………………………………')}</p>`).join('')}
      ${m.secilenYonetici || m.secilenDenetci ? `<p><b>Seçim sonucu:</b> ${m.secilenYonetici ? `Yönetici: <b>${SY.esc(m.secilenYonetici)}</b>. ` : ''}${m.secilenDenetci ? `Denetçi: <b>${SY.esc(m.secilenDenetci)}</b>.` : ''}</p>` : ''}
      <p>Gündemde görüşülecek başka konu kalmadığından toplantıya son verilmiş, işbu tutanak düzenlenerek hazır bulunanlarca imza altına alınmıştır.</p>
      <div class="imzalar"><div>Toplantı başkanı<div class="cizgi">${SY.esc(m.divanBaskan || '')}</div></div><div>Yazman<div class="cizgi">${SY.esc(m.divanYazman || '')}</div></div>${m.divanOy ? `<div>Oy toplayıcı<div class="cizgi">${SY.esc(m.divanOy)}</div></div>` : ''}</div>
      <p style="margin-top:24px;font-size:9pt">Not: Kararların karar defterine yazılarak toplantıya katılanlarca imzalanması gerekir (KMK md. 32). Hazirun cetveli tutanağın ekidir.</p></div>`;
  };

  const faaliyetBelgesi = (m) => {
    const d = donemVerisi(m);
    const a = SY.veri.ayarlar;
    const tur = SY.TAHAKKUK_TURLERI;
    const arizaCoz = d.ariza.filter((x) => x.durum === 'cozuldu');
    return SY.gelirGiderRaporu(m.donemBas, m.donemBit, 'YÖNETİCİ FAALİYET RAPORU', false).replace(/<\/div>\s*$/, '') + `
      <h2>Aidat ve borç tahakkuk / tahsilat durumu</h2>
      <table><thead><tr><th>Kalem</th><th class="sag">Tutar</th></tr></thead><tbody>
        ${Object.entries(d.tahTur).map(([k, v]) => `<tr><td>Tahakkuk eden ${tur[k] || k}</td><td class="sag">${SY.para(v)}</td></tr>`).join('')}
        <tr><th>Toplam tahakkuk</th><th class="sag">${SY.para(d.tahToplam)}</th></tr>
        <tr><th>Dönem içinde tahsil edilen</th><th class="sag">${SY.para(d.tahsilat)}</th></tr>
        <tr><th>Dönem sonu toplam alacak (borçlu bölümler)</th><th class="sag">${SY.para(d.borclular.reduce((s, x) => s + x.d, 0))}</th></tr></tbody></table>
      ${d.borclular.length ? `<h2>Dönem sonu itibarıyla borçlu bölümler</h2><table><thead><tr><th>Bölüm</th><th>Kat maliki</th><th class="sag">Borç</th></tr></thead><tbody>${d.borclular.map((x) => `<tr><td>${SY.esc(SY.bolumAdi(x.b))}</td><td>${SY.esc(x.b.malik || '')}</td><td class="sag">${SY.para(x.d)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${d.yakit.length ? `<h2>Merkezi ısıtma yakıt giderleri</h2><table><thead><tr><th>Dönem</th><th>Fatura</th><th class="sag">Ortak pay</th><th class="sag">Tutar</th></tr></thead><tbody>${d.yakit.map((f) => `<tr><td>${SY.esc(f.donemAdi || SY.ayAdi(f.donem))}</td><td>${SY.esc(f.faturaNo || '')} ${SY.tarih(f.tarih)}</td><td class="sag">%${SY.sayiYaz(f.ortakPay)}</td><td class="sag">${SY.para(f.tutar)}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">Toplam</th><th class="sag">${SY.para(d.yakit.reduce((s, f) => s + Number(f.tutar), 0))}</th></tr></tfoot></table>` : ''}
      <h2>Arıza ve talepler</h2><p>Dönem içinde ${d.ariza.length} arıza/talep kaydı açılmış, bunlardan ${arizaCoz.length}’i çözülmüştür.</p>
      ${arizaCoz.length ? `<table><thead><tr><th>Tarih</th><th>Konu</th><th>Yapılan işlem</th><th class="sag">Maliyet</th></tr></thead><tbody>${arizaCoz.map((x) => `<tr><td>${SY.tarih(x.cozumTarihi || x.tarih)}</td><td>${SY.esc(x.konu)}</td><td>${SY.esc(x.cozum || '')}</td><td class="sag">${x.maliyet ? SY.para(x.maliyet) : ''}</td></tr>`).join('')}</tbody></table>` : ''}
      ${m.yapilanIsler ? `<h2>Dönem içinde yapılan işler</h2><p class="metin">${SY.esc(m.yapilanIsler)}</p>` : ''}
      <p>Yukarıda özetlenen faaliyet ve hesaplar kat malikleri kurulunun bilgi ve onayına sunulur.</p>
      <div class="imzalar"><div>Yönetici<div class="cizgi">${SY.esc(a.yonetici || '')}</div></div></div></div>`;
  };

  const denetimBelgesi = (m) => {
    const d = donemVerisi(m);
    const once = m.donemBas ? SY.hesapBakiyeleri(SY.gunEkle(m.donemBas, -1)) : { Toplam: (Number(SY.veri.ayarlar.acilisKasa) || 0) + (Number(SY.veri.ayarlar.acilisBanka) || 0) };
    const sonra = SY.hesapBakiyeleri(m.donemBit || undefined);
    const oz = SY.kategoriOzeti(SY.hareketler(m.donemBas, m.donemBit));
    const tg = oz.gelir.reduce((s, x) => s + x[1], 0), tc = oz.gider.reduce((s, x) => s + x[1], 0);
    return `<div class="belge">${SY.belgeBasligi('DENETİM RAPORU', `${SY.tarih(m.donemBas)} – ${SY.tarih(m.donemBit)} dönemi`)}
      <p>${SY.esc(SY.veri.ayarlar.siteAdi || 'Apartmanımız')} yönetiminin yukarıda belirtilen döneme ait hesap ve işlemleri, Kat Mülkiyeti Kanunu’nun 41. maddesi uyarınca incelenmiştir.</p>
      <table><tr><th>Dönem başı devir</th><td class="sag">${SY.tl(once.Toplam)}</td></tr><tr><th>Toplam gelir</th><td class="sag">${SY.tl(tg)}</td></tr>
      <tr><th>Toplam gider</th><td class="sag">${SY.tl(tc)}</td></tr><tr><th>Dönem sonu mevcut (kasa ${SY.tl(sonra.Kasa)}, banka ${SY.tl(sonra.Banka)})</th><td class="sag"><b>${SY.tl(once.Toplam + tg - tc)}</b></td></tr>
      <tr><th>Dönem sonu tahsil edilemeyen alacak</th><td class="sag">${SY.tl(d.borclular.reduce((s, x) => s + x.d, 0))}</td></tr></table>
      <h2>Denetçi görüşü</h2><p class="metin">${SY.esc(m.denetimGorus || 'Yönetimin gelir ve giderlerine ilişkin belgeler incelenmiş, kayıtların belgelere uygun olduğu, kasa ve banka mevcudunun kayıtlarla uyumlu olduğu görülmüştür. Yöneticinin ibra edilmesini kat malikleri kurulunun takdirine sunarım.')}</p>
      <div class="imzalar"><div>Denetçi<div class="cizgi">${SY.esc(SY.veri.ayarlar.denetci || '')}</div></div></div></div>`;
  };

  const butceBelgesi = (m) => {
    const h = butceHesapla(m);
    const y = { esit: 'Eşit', arsa: 'Arsa payı', m2: 'm²' };
    return `<div class="belge">${SY.belgeBasligi('İŞLETME PROJESİ', `${h.ay} aylık tahmini bütçe`)}
      <table><thead><tr><th>Gider kalemi</th><th>Paylaşım</th><th class="sag">Tahmini tutar</th></tr></thead><tbody>${h.bt.kalemler.map((k) => `<tr><td>${SY.esc(k.ad)}</td><td>${y[k.yontem] || ''}</td><td class="sag">${SY.para(k.tutar)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th colspan="2">Toplam (${h.ay} ay)</th><th class="sag">${SY.para(h.toplam)}</th></tr><tr><th colspan="2">Aylık ortalama</th><th class="sag">${SY.para(h.aylikToplam)}</th></tr></tfoot></table>
      <h2>Bağımsız bölümlerin aylık avans (aidat) payları</h2>
      <table><thead><tr><th>Bölüm</th><th>Kat maliki</th><th class="sag">Arsa payı</th><th class="sag">m²</th><th class="sag">Yıllık pay</th><th class="sag">Aylık aidat</th></tr></thead><tbody>
      ${h.satir.map((x) => `<tr><td>${SY.esc(SY.bolumAdi(x.b))}</td><td>${SY.esc(x.b.malik || '')}</td><td class="sag">${SY.sayiYaz(x.b.arsaPayi)}</td><td class="sag">${SY.sayiYaz(x.b.m2)}</td><td class="sag">${SY.para(x.yillik)}</td><td class="sag"><b>${SY.para(x.aylik)}</b></td></tr>`).join('')}</tbody></table>
      <p style="font-size:9pt">Kat Mülkiyeti Kanunu md. 20 uyarınca, aksine bir anlaşma yoksa kapıcı, kaloriferci, bahçıvan ve bekçi giderlerine eşit olarak; yönetim, bakım, koruma, onarım ve sigorta giderlerine arsa payı oranında katılınır. Merkezi ısıtma yakıt gideri bu projeye dahil değildir; pay ölçer okumalarına göre ayrıca paylaştırılır.</p>
      <div class="imzalar"><div>Yönetici<div class="cizgi">${SY.esc(SY.veri.ayarlar.yonetici || '')}</div></div></div></div>`;
  };

  /* ---------- Ekranlar ---------- */
  const listeCiz = (el) => {
    const liste = [...SY.veri.toplantilar].sort((a, b) => b.tarih.localeCompare(a.tarih));
    el.innerHTML = `<div class="baslik-satir"><h1>🗳️ Genel Kurul (Kat Malikleri Kurulu)</h1>${SY.dugme('yeni', '➕ Yeni toplantı', '', 'ana')}</div>
      <div class="bilgi">Her toplantı için çağrı mektubu ve tebliğ listesi, vekâletname, <b>hazirun cetveli</b> (yeter sayı otomatik hesaplanır), karar tutanağı,
      <b>yönetici faaliyet raporu</b>, denetim raporu ve yeni dönem <b>işletme projesi</b> hazırlanır. Olağan toplantı yılda en az bir kez yapılır; çağrı toplantıdan en az 15 gün önce imza karşılığı veya iadeli taahhütlü mektupla yapılmalıdır (KMK md. 29).</div>
      ${SY.tablo([
        { b: 'Tarih', f: (m) => `<b>${zaman(m.tarih, m.saat)}</b>` },
        { b: 'Tür', f: (m) => `<span class="rozet ${m.tur === 'olaganustu' ? 'turuncu' : 'mavi'}">${turAdi(m)}</span>` },
        { b: 'Yer', f: (m) => SY.esc(m.yer) },
        { b: 'Rapor dönemi', f: (m) => `${SY.tarih(m.donemBas)} – ${SY.tarih(m.donemBit)}` },
        { b: 'Katılım', f: (m) => { const y = yeterSayi(m); return y.n ? `${y.n}/${y.N}` : '—'; } },
        { b: '', s: 'islemler', f: (m) => SY.kucuk('ac', '📂 Aç', m.id) + SY.kucuk('sil', '🗑️', m.id) }
      ], liste, { bos: 'Henüz toplantı oluşturulmadı.' })}`;
  };

  const alan = (m, yol, etiket, tip = 'text', ek = '') => {
    const v = yol.split('.').reduce((o, k) => o?.[k], m) ?? '';
    return `<div class="alan${tip === 'uzun' ? ' genis' : ''}"><label>${etiket}</label>${tip === 'uzun' ? `<textarea rows="${ek || 5}" data-yol="${yol}">${SY.esc(v)}</textarea>` : `<input type="${tip}" data-yol="${yol}" value="${SY.esc(v)}"${ek}>`}</div>`;
  };

  const detayCiz = (el, m, sekme) => {
    const y = yeterSayi(m);
    let govde = '';
    if (sekme === 'bilgi') {
      const gun = Math.round((new Date(m.tarih) - new Date(SY.bugun())) / 864e5);
      const fark = Math.round((new Date(m.ikinciTarih) - new Date(m.tarih)) / 864e5);
      govde = `<div class="panel"><div class="alanlar" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
        <div class="alan"><label>Toplantı türü</label><select data-yol="tur"><option value="olagan"${m.tur === 'olagan' ? ' selected' : ''}>Olağan</option><option value="olaganustu"${m.tur === 'olaganustu' ? ' selected' : ''}>Olağanüstü</option></select></div>
        ${alan(m, 'tarih', 'İlk toplantı tarihi', 'date')}${alan(m, 'saat', 'Saat', 'time')}${alan(m, 'yer', 'Yer')}
        ${alan(m, 'ikinciTarih', 'İkinci toplantı tarihi', 'date')}${alan(m, 'ikinciSaat', 'Saat', 'time')}${alan(m, 'ikinciYer', 'Yer (boşsa aynı)')}
        ${alan(m, 'donemBas', 'Faaliyet dönemi başı', 'date')}${alan(m, 'donemBit', 'Faaliyet dönemi sonu', 'date')}
        ${alan(m, 'gundem', 'Gündem (her satıra bir madde)', 'uzun', 10)}</div>
        ${gun < 15 && gun >= 0 ? `<div class="uyari">⚠️ Toplantıya ${gun} gün var. Çağrı en az 15 gün önce yapılmalıdır.</div>` : ''}
        ${fark > 15 ? '<div class="uyari">⚠️ İkinci toplantı, ilk toplantıdan en geç 15 gün sonra yapılmalıdır (KMK md. 30).</div>' : ''}
        ${fark <= 0 ? '<div class="uyari">⚠️ İkinci toplantı tarihi ilk toplantıdan sonra olmalı.</div>' : ''}
        <div class="arac">${SY.dugme('gundemSifirla', '↺ Varsayılan olağan gündem', m.id)}</div></div>`;
    } else if (sekme === 'davet') {
      govde = `<div class="arac">${SY.dugme('davetYazdir', '🖨️ Genel çağrı (pano)', m.id, 'ana')}${SY.dugme('davetKisiye', '🖨️ Her malike ayrı mektup', m.id)}${SY.dugme('teblig', '🖨️ Tebliğ – imza listesi', m.id)}${SY.dugme('vekalet', '🖨️ Boş vekâletname', m.id)}${SY.dugme('davetDuyuru', '📢 Duyuru olarak ekle', m.id)}</div>
        <div class="onizleme belge">${SY.belgeBasligi(`KAT MALİKLERİ KURULU ${turAdi(m).toLocaleUpperCase('tr')} TOPLANTI ÇAĞRISI`)}${davetMetni(m)}</div>`;
    } else if (sekme === 'hazirun') {
      govde = `<div class="arac"><label>Hangi toplantı: <select data-yol="hangi"><option value="1"${m.hangi !== '2' ? ' selected' : ''}>İlk toplantı (${SY.tarih(m.tarih)})</option><option value="2"${m.hangi === '2' ? ' selected' : ''}>İkinci toplantı (${SY.tarih(m.ikinciTarih)})</option></select></label>
          ${SY.dugme('hazirunBos', '🖨️ Boş hazirun (imza için)', m.id)}${SY.dugme('hazirunDolu', '🖨️ Doldurulmuş hazirun', m.id, 'ana')}${SY.dugme('hepsiAsil', 'Herkes katılmadı yap', m.id)}</div>
        <div id="yeter-kutu">${yeterHtml(m)}</div>
        <div class="tablo-kap" style="margin-top:12px"><table class="tablo izgara"><thead><tr><th>#</th><th>Bölüm</th><th class="sag">Arsa payı</th><th>Kat maliki</th><th>Katılım</th><th>Vekil adı soyadı</th></tr></thead><tbody>
        ${SY.siraliBolumler().map((b, i) => { const k = m.katilim[b.id] || {}; return `<tr><td class="salt">${i + 1}</td><td class="salt"><b>${SY.esc(SY.bolumKisa(b))}</b></td><td class="salt sag">${SY.sayiYaz(b.arsaPayi)}</td><td class="salt">${SY.esc(b.malik || '')}</td>
          <td><select data-yol="katilim.${b.id}.d"><option value="">— Katılmadı</option><option value="asaleten"${k.d === 'asaleten' ? ' selected' : ''}>✔ Asaleten</option><option value="vekaleten"${k.d === 'vekaleten' ? ' selected' : ''}>✍ Vekaleten</option></select></td>
          <td><input data-yol="katilim.${b.id}.vekil" value="${SY.esc(k.vekil || '')}" placeholder="${k.d === 'vekaleten' ? 'Vekil adı' : ''}" class="gen"></td></tr>`; }).join('') || '<tr><td colspan="6">Önce daireleri ekleyin.</td></tr>'}
        </tbody></table></div>`;
    } else if (sekme === 'tutanak') {
      govde = `<div class="arac">${SY.dugme('tutanakYazdir', '🖨️ Tutanağı yazdır', m.id, 'ana')}${SY.dugme('hazirunDolu', '🖨️ Hazirun (ek)', m.id)}</div>
        <div class="panel">${yeterHtml(m)}</div>
        <div class="panel"><div class="alanlar" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${alan(m, 'divanBaskan', 'Toplantı başkanı')}${alan(m, 'divanYazman', 'Yazman')}${alan(m, 'divanOy', 'Oy toplayıcı (isteğe bağlı)')}
          ${alan(m, 'secilenYonetici', 'Seçilen yönetici')}${alan(m, 'secilenDenetci', 'Seçilen denetçi')}</div>
          ${m.secilenYonetici || m.secilenDenetci ? `<div class="arac">${SY.dugme('secimiUygula', '✔ Seçilenleri ayarlara işle', m.id)}</div>` : ''}</div>
        ${gundem(m).map((g, i) => `<div class="panel"><h3>${i + 1}. ${SY.esc(g)}</h3><div class="alan genis"><textarea rows="3" data-yol="kararlar.${i}" placeholder="Görüşme özeti ve karar (örn. Oy birliği ile kabul edildi.)">${SY.esc(m.kararlar[i] || '')}</textarea></div></div>`).join('')}`;
    } else if (sekme === 'faaliyet') {
      govde = `<div class="arac">${SY.dugme('faaliyetYazdir', '🖨️ Faaliyet raporunu yazdır', m.id, 'ana')}${SY.dugme('gelirGiderAyrinti', '🖨️ Ayrıntılı gelir-gider dökümü', m.id)}</div>
        <div class="panel"><div class="alanlar" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${alan(m, 'donemBas', 'Dönem başı', 'date')}${alan(m, 'donemBit', 'Dönem sonu', 'date')}
          ${alan(m, 'yapilanIsler', 'Dönem içinde yapılan işler (rapora eklenir)', 'uzun', 6)}</div></div>
        <div class="onizleme">${faaliyetBelgesi(m)}</div>`;
    } else if (sekme === 'denetim') {
      govde = `<div class="arac">${SY.dugme('denetimYazdir', '🖨️ Denetim raporunu yazdır', m.id, 'ana')}</div>
        <div class="panel">${alan(m, 'denetimGorus', 'Denetçi görüşü (boşsa standart metin kullanılır)', 'uzun', 5)}</div>
        <div class="onizleme">${denetimBelgesi(m)}</div>`;
    } else if (sekme === 'butce') {
      const h = butceHesapla(m);
      govde = `<div class="arac">${SY.dugme('butceDoldur', '⤵️ Geçen dönem giderlerinden doldur', m.id)}${SY.dugme('kalemEkle', '➕ Kalem ekle', m.id)}${SY.dugme('butceYazdir', '🖨️ İşletme projesini yazdır', m.id, 'ana')}${SY.dugme('butceUygula', '✔ Aidatları bölümlere uygula', m.id)}
          <label>Süre (ay) <input style="width:70px" inputmode="numeric" data-yol="butce.ay" value="${h.ay}"></label></div>
        <p class="soluk">Kapıcı, kaloriferci, bahçıvan, bekçi giderleri eşit; yönetim, bakım, onarım, sigorta giderleri arsa payı oranında paylaştırılır (KMK md. 20, aksine anlaşma yoksa). Yakıt, pay ölçere göre ayrıca paylaştırıldığından buraya eklemeyin.</p>
        <div class="iki-kolon"><div>${SY.tablo([
          { b: 'Gider kalemi', f: (k) => `<input data-yol="butce.kalemler.${h.bt.kalemler.indexOf(k)}.ad" value="${SY.esc(k.ad)}" class="gen">` },
          { b: 'Paylaşım', f: (k) => `<select data-yol="butce.kalemler.${h.bt.kalemler.indexOf(k)}.yontem">${[['arsa', 'Arsa payı'], ['esit', 'Eşit'], ['m2', 'm²']].map(([a, b]) => `<option value="${a}"${k.yontem === a ? ' selected' : ''}>${b}</option>`).join('')}</select>` },
          { b: 'Tutar (₺)', s: 'sag', f: (k) => `<input class="sag" inputmode="decimal" data-sayi data-yol="butce.kalemler.${h.bt.kalemler.indexOf(k)}.tutar" value="${SY.para(k.tutar)}">` },
          { b: '', s: 'islemler', f: (k) => SY.kucuk('kalemSil', '🗑️', m.id + ':' + h.bt.kalemler.indexOf(k)) }
        ], h.bt.kalemler, { bos: 'Kalem yok. “Geçen dönem giderlerinden doldur” ile başlayabilirsiniz.', alt: ['Toplam', '', SY.para(h.toplam), ''] }).replace('class="tablo"', 'class="tablo izgara"')}
          <p>Aylık toplam ihtiyaç: <b>${SY.tl(h.aylikToplam)}</b></p></div>
        <div>${SY.tablo([
          { b: 'Bölüm', f: (x) => SY.esc(SY.bolumKisa(x.b)) },
          { b: 'Kat maliki', f: (x) => SY.esc(x.b.malik || '') },
          { b: 'Mevcut aidat', s: 'sag', f: (x) => SY.para(SY.bolumAidati(x.b)) },
          { b: 'Önerilen aylık', s: 'sag', f: (x) => `<b>${SY.para(x.aylik)}</b>` }
        ], h.satir, { bos: 'Bölüm yok.' })}</div></div>`;
    }
    el.innerHTML = `<div class="baslik-satir"><h1>🗳️ ${turAdi(m)} toplantı — ${SY.tarih(m.tarih)}</h1><a class="dugme" href="#/genel-kurul">← Toplantılar</a></div>
      <div class="sekmeler">${SEKMELER.map(([k, yz]) => `<button data-islem="sekme" data-id="${m.id}/${k}" class="${sekme === k ? 'etkin' : ''}">${yz}</button>`).join('')}</div>
      <p class="soluk" style="margin-top:-6px" id="katilim-ozet">Katılım: ${y.n}/${y.N} bölüm · ${m.hangi === '2' ? 'ikinci toplantı' : y.ilkTamam ? 'yeter sayı sağlandı' : 'yeter sayı sağlanmadı'}</p>${govde}`;

    // Alan değişiklikleri (yol ile toplantı nesnesine yazılır)
    el.addEventListener('change', (e) => {
      const g = e.target; if (!g.dataset.yol) return;
      const anahtarlar = g.dataset.yol.split('.');
      let o = m;
      for (const k of anahtarlar.slice(0, -1)) o = o[k] = o[k] ?? {};
      o[anahtarlar.at(-1)] = g.hasAttribute('data-sayi') ? SY.sayi(g.value) : g.value;
      SY.kaydet();
      if (sekme === 'hazirun') {
        SY.$('#yeter-kutu', el).innerHTML = yeterHtml(m);
        const yy = yeterSayi(m);
        SY.$('#katilim-ozet', el).textContent = `Katılım: ${yy.n}/${yy.N} bölüm · ${m.hangi === '2' ? 'ikinci toplantı' : yy.ilkTamam ? 'yeter sayı sağlandı' : 'yeter sayı sağlanmadı'}`;
        if (g.tagName === 'SELECT' && g.dataset.yol === 'hangi') SY.ciz();
        if (g.tagName === 'SELECT' && g.value === 'vekaleten') { const v = g.closest('tr').querySelector('input'); v.placeholder = 'Vekil adı'; v.focus(); }
      } else if (['faaliyet', 'denetim', 'butce'].includes(sekme) || g.tagName === 'SELECT' || /^(tarih|ikinciTarih|gundem)$/.test(g.dataset.yol)) {
        const y0 = window.scrollY; SY.ciz(); window.scrollTo(0, y0);
      }
    });
  };

  const ciz = (el, [id, sekme]) => {
    const m = id && toplanti(id);
    if (!m) return listeCiz(el);
    m.katilim = m.katilim || {}; m.kararlar = m.kararlar || {};
    const kap = document.createElement('div'); el.appendChild(kap);
    detayCiz(kap, m, SEKMELER.some((s) => s[0] === sekme) ? sekme : 'bilgi');
  };

  const islemler = {
    yeni: () => { const m = yeniToplanti(); SY.veri.toplantilar.push(m); SY.kaydet(); SY.git('genel-kurul/' + m.id + '/bilgi'); },
    ac: (id) => SY.git('genel-kurul/' + id + '/bilgi'),
    sil: (id) => { if (!SY.onayla('Toplantı ve tüm belgeleri silinsin mi?')) return; SY.veri.toplantilar = SY.veri.toplantilar.filter((m) => m.id !== id); SY.kaydet(); SY.ciz(); },
    sekme: (yol) => SY.git('genel-kurul/' + yol),
    gundemSifirla: (id) => { const m = toplanti(id); if (!SY.onayla('Gündem varsayılan olağan toplantı gündemi ile değiştirilsin mi?')) return; m.gundem = VARSAYILAN_GUNDEM.map((g, i) => `${i + 1}. ${g}`).join('\n'); SY.kaydet(); SY.ciz(); },
    davetYazdir: (id) => { const m = toplanti(id); SY.yazdir(`<div class="belge">${SY.belgeBasligi(`KAT MALİKLERİ KURULU ${turAdi(m).toLocaleUpperCase('tr')} TOPLANTI ÇAĞRISI`, SY.tarih(SY.bugun()))}${davetMetni(m)}</div>`); },
    davetKisiye: (id) => {
      const m = toplanti(id);
      const b = SY.siraliBolumler();
      if (!b.length) return alert('Bölüm yok.');
      SY.yazdir(b.map((x, i) => `<div class="belge${i < b.length - 1 ? ' sayfa-sonu' : ''}">${SY.belgeBasligi(`KAT MALİKLERİ KURULU ${turAdi(m).toLocaleUpperCase('tr')} TOPLANTI ÇAĞRISI`, SY.tarih(SY.bugun()))}
        <p><b>${SY.esc(SY.bolumAdi(x))}</b></p>${davetMetni(m, `Sayın ${x.malik || 'Kat Maliki'}`)}
        <p style="margin-top:30px;font-size:9pt">Tebellüğ eden: ……………………… Tarih: ……………… İmza: ………………</p></div>`).join(''));
    },
    teblig: (id) => {
      const m = toplanti(id);
      SY.yazdir(`<div class="belge">${SY.belgeBasligi('TOPLANTI ÇAĞRISI TEBLİĞ – TEBELLÜĞ LİSTESİ', `${turAdi(m)} toplantı: ${zaman(m.tarih, m.saat)} · İkinci toplantı: ${zaman(m.ikinciTarih, m.ikinciSaat)}`)}
        <table><thead><tr><th>#</th><th>Bölüm</th><th>Kat maliki</th><th>Teslim alan</th><th>Tebliğ tarihi</th><th>İmza</th></tr></thead><tbody>
        ${SY.siraliBolumler().map((b, i) => `<tr><td>${i + 1}</td><td>${SY.esc(SY.bolumAdi(b))}</td><td>${SY.esc(b.malik || '')}</td><td></td><td></td><td class="imza"></td></tr>`).join('')}</tbody></table>
        <p style="font-size:9pt">Çağrı, toplantı tarihinden en az 15 gün önce imza karşılığı tebliğ edilmiştir. İmza alınamayan kat maliklerine iadeli taahhütlü mektupla gönderilmiştir.</p></div>`, true);
    },
    vekalet: (id) => SY.yazdir(vekaletname(toplanti(id))),
    davetDuyuru: (id) => {
      const m = toplanti(id);
      SY.veri.duyurular.push({ id: SY.id(), baslik: `Kat malikleri kurulu ${turAdi(m).toLocaleLowerCase('tr')} toplantısı`, tarih: SY.bugun(), bitis: m.ikinciTarih, onemli: true,
        metin: `Kat malikleri kurulu ${turAdi(m).toLocaleLowerCase('tr')} toplantısı ${zaman(m.tarih, m.saat)}’de ${m.yer || ''} adresinde yapılacaktır. Çoğunluk sağlanamazsa ikinci toplantı ${zaman(m.ikinciTarih, m.ikinciSaat)}’de ${m.ikinciYer || m.yer || ''} adresinde yapılacaktır.\n\nGündem:\n${gundem(m).map((g, i) => `${i + 1}. ${g}`).join('\n')}` });
      SY.kaydet(); SY.bildir('Duyurulara eklendi.');
    },
    hazirunBos: (id) => SY.yazdir(hazirunBelgesi(toplanti(id), true), true),
    hazirunDolu: (id) => SY.yazdir(hazirunBelgesi(toplanti(id), false), true),
    hepsiAsil: (id) => { const m = toplanti(id); if (!SY.onayla('Tüm katılım bilgileri temizlensin mi?')) return; m.katilim = {}; SY.kaydet(); SY.ciz(); },
    tutanakYazdir: (id) => SY.yazdir(tutanakBelgesi(toplanti(id))),
    secimiUygula: (id) => {
      const m = toplanti(id); const a = SY.veri.ayarlar;
      if (!SY.onayla(`Ayarlarda yönetici "${m.secilenYonetici || a.yonetici}" ve denetçi "${m.secilenDenetci || a.denetci}" olarak güncellensin mi?`)) return;
      if (m.secilenYonetici) a.yonetici = m.secilenYonetici;
      if (m.secilenDenetci) a.denetci = m.secilenDenetci;
      SY.kaydet(); SY.bildir('Ayarlar güncellendi.');
    },
    faaliyetYazdir: (id) => SY.yazdir(faaliyetBelgesi(toplanti(id))),
    gelirGiderAyrinti: (id) => { const m = toplanti(id); SY.yazdir(SY.gelirGiderRaporu(m.donemBas, m.donemBit, 'Gelir – Gider Dökümü (Faaliyet raporu eki)', true)); },
    denetimYazdir: (id) => SY.yazdir(denetimBelgesi(toplanti(id))),
    butceYazdir: (id) => SY.yazdir(butceBelgesi(toplanti(id))),
    kalemEkle: (id) => { const m = toplanti(id); butceHesapla(m); m.butce.kalemler.push({ ad: 'Yeni kalem', yontem: 'arsa', tutar: 0 }); SY.kaydet(); SY.ciz(); },
    kalemSil: (a) => { const [id, i] = a.split(':'); const m = toplanti(id); m.butce.kalemler.splice(+i, 1); SY.kaydet(); SY.ciz(); },
    butceDoldur: (id) => {
      const m = toplanti(id);
      SY.form({
        baslik: 'Geçen dönem giderlerinden doldur',
        aciklama: `${SY.tarih(m.donemBas)} – ${SY.tarih(m.donemBit)} dönemindeki giderler kategori bazında alınır (yakıt hariç) ve artış oranı uygulanır. Mevcut kalemlerin yerine geçer.`,
        alanlar: [{ ad: 'artis', etiket: 'Beklenen artış (%)', tip: 'sayi', deger: m.butce?.artis || 0 }],
        kaydet: (v) => {
          const oz = SY.kategoriOzeti(SY.hareketler(m.donemBas, m.donemBit)).gider.filter(([k]) => !/yak[ıi]t/i.test(k));
          if (!oz.length) { alert('Bu dönemde gider kaydı yok. Kalemleri elle ekleyin.'); return false; }
          butceHesapla(m);
          m.butce.artis = v.artis;
          m.butce.kalemler = oz.map(([ad, t]) => ({ ad, yontem: ESIT_KALEM.test(ad) ? 'esit' : 'arsa', tutar: Math.ceil(t * (1 + (v.artis || 0) / 100)) }));
          SY.kaydet(); SY.ciz();
        }
      });
    },
    butceUygula: (id) => {
      const h = butceHesapla(toplanti(id));
      if (!h.toplam) return alert('Bütçe boş.');
      if (!SY.onayla(`Önerilen aylık aidatlar her bölüme "özel aidat" olarak yazılsın mı? (Kat malikleri kurulunda kabul edildikten sonra yapın.)\n\nBundan sonraki aylık aidat tahakkukları bu tutarlarla yapılır.`)) return;
      h.satir.forEach((x) => { x.b.aidat = x.aylik; });
      SY.kaydet(); SY.ciz(); SY.bildir('Aidatlar güncellendi.');
    }
  };

  SY.gorunum('genel-kurul', { baslik: 'Genel Kurul / Seçim', simge: '🗳️', sira: 8, ciz, islemler });
})();
