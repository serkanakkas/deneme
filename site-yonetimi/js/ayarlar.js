'use strict';
/* Ayarlar, yedekleme ve örnek veri */
(() => {
  const AYAR_ALANLARI = [
    ['Site bilgileri', [
      ['siteAdi', 'Site / apartman adı', 'metin'], ['adres', 'Adres', 'metin'],
      ['yonetici', 'Yönetici', 'metin'], ['yoneticiTel', 'Yönetici telefonu', 'metin'],
      ['denetci', 'Denetçi', 'metin'], ['iban', 'Yönetim IBAN', 'metin']]],
    ['Aidat', [
      ['aidatDaire', 'Daire aylık aidatı (₺)', 'para'], ['aidatDukkan', 'Dükkân aylık aidatı (₺)', 'para'],
      ['sonOdemeGunu', 'Son ödeme günü (ayın)', 'sayi'], ['gecikmeOrani', 'Gecikme tazminatı (% / ay)', 'sayi']]],
    ['Açılış bakiyeleri (programa geçiş)', [
      ['acilisTarih', 'Açılış tarihi', 'tarih'], ['acilisKasa', 'Açılış kasa (nakit) bakiyesi', 'para'], ['acilisBanka', 'Açılış banka bakiyesi', 'para']]],
    ['Genel kurul ve yakıt', [
      ['arsaPaydasi', 'Arsa payı paydası (tapudaki toplam)', 'sayi', 'Boşsa bölümlerin arsa payları toplanır. Örn. 1000, 2400'],
      ['yakitOrtakPay', 'Yakıt ortak kullanım payı (%)', 'sayi', 'Fatura tutarının m² oranında dağıtılacak kısmı. Her faturada ayrıca değiştirilebilir.']]],
    ['Kategoriler (virgülle ayırın)', [
      ['giderKategorileri', 'Gider kategorileri', 'uzun'], ['gelirKategorileri', 'Diğer gelir kategorileri', 'uzun']]]
  ];

  SY.yedekAl = () => {
    const ad = (SY.veri.ayarlar.siteAdi || 'site').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/gi, '-');
    SY.indir(`yedek-${ad}-${SY.bugun()}.json`, JSON.stringify(SY.veri, null, 1), 'application/json');
    localStorage.setItem('siteYonetimi.v1.yedek', new Date().toISOString());
    SY.bildir('Yedek dosyası indirildi.');
  };

  const ciz = (el) => {
    const a = SY.veri.ayarlar;
    const v = SY.veri;
    const boyut = new Blob([JSON.stringify(v)]).size;
    el.innerHTML = `<div class="baslik-satir"><h1>⚙️ Ayarlar ve Yedekleme</h1></div>
      <form id="ayar-form">
      ${AYAR_ALANLARI.map(([baslik, alanlar]) => `<div class="panel"><h3>${baslik}</h3><div class="alanlar">
        ${alanlar.map(([ad, et, tip, ip]) => `<div class="alan${tip === 'uzun' ? ' genis' : ''}"><label for="a_${ad}">${et}</label>
          ${tip === 'uzun' ? `<textarea id="a_${ad}" name="${ad}" rows="2">${SY.esc(a[ad])}</textarea>`
            : `<input id="a_${ad}" name="${ad}" ${tip === 'tarih' ? 'type="date"' : tip === 'metin' ? 'type="text"' : 'type="text" inputmode="decimal"'} data-tip="${tip}" value="${SY.esc(tip === 'para' ? SY.para(a[ad]) : tip === 'sayi' ? (a[ad] === '' || a[ad] == null ? '' : SY.sayiYaz(a[ad])) : a[ad] ?? '')}">`}
          ${ip ? `<small>${ip}</small>` : ''}</div>`).join('')}</div></div>`).join('')}
      <div class="arac"><button type="submit" class="dugme ana">💾 Ayarları kaydet</button></div></form>

      <div class="panel"><h3>💾 Yedekleme</h3>
        <p>Tüm veriler bu bilgisayardaki tarayıcının içinde saklanır (${SY.sayiYaz(Math.round(boyut / 1024))} KB). Tarayıcı geçmişi temizlenirse veya bilgisayar değişirse veriler kaybolabilir.
        <b>Düzenli olarak yedek alın</b> ve dosyayı USB belleğe / e-postaya / buluta kopyalayın. Başka bir bilgisayarda devam etmek için yedeği orada geri yükleyin.</p>
        <div class="arac">${SY.dugme('yedek', '⬇️ Yedek al (JSON)', '', 'ana')}${SY.dugme('geriYukle', '⬆️ Yedekten geri yükle')}${SY.dugme('ornek', '🧪 Örnek verileri yükle')}${SY.dugme('sifirla', '🗑️ Tüm verileri sil', '', 'tehlike')}</div>
        <p class="soluk">Kayıt sayıları: ${v.bolumler.length} bölüm, ${v.tahakkuklar.length} borç kaydı, ${v.tahsilatlar.length} tahsilat, ${v.giderler.length} gider, ${v.gelirler.length} gelir, ${v.yakitFaturalari.length} yakıt faturası, ${v.toplantilar.length} toplantı.</p></div>`;
    SY.$('#ayar-form', el).addEventListener('submit', (e) => {
      e.preventDefault();
      for (const g of SY.$$('[name]', e.target)) {
        const t = g.dataset.tip;
        a[g.name] = (t === 'para' || t === 'sayi') ? (g.value.trim() === '' ? (g.name === 'arsaPaydasi' ? 0 : '') : SY.sayi(g.value)) : g.value.trim();
      }
      SY.kaydet(); SY.ustBilgi(); SY.bildir('Ayarlar kaydedildi.'); SY.ciz();
    });
  };

  const islemler = {
    yedek: () => SY.yedekAl(),
    geriYukle: async () => {
      const m = await SY.dosyaOku('.json,application/json');
      if (!m) return;
      let v;
      try { v = JSON.parse(m); } catch { return alert('Dosya okunamadı: geçerli bir yedek dosyası değil.'); }
      if (!v || !Array.isArray(v.bolumler) || !v.ayarlar) return alert('Bu dosya Site Yönetimi yedeği gibi görünmüyor.');
      if (!SY.onayla(`Yedekteki veriler (${v.bolumler.length} bölüm, ${v.tahsilatlar?.length || 0} tahsilat) yüklenecek ve MEVCUT VERİLERİN YERİNE GEÇECEK.\n\nDevam edilsin mi?`)) return;
      SY.veri = SY.birlestir(v); SY.kaydet(); SY.ustBilgi(); SY.bildir('Yedek geri yüklendi.'); SY.git('ozet');
    },
    ornek: () => SY.ornekVeri(),
    sifirla: () => {
      if (!SY.onayla('TÜM VERİLER SİLİNECEK. Önce yedek aldınız mı?')) return;
      if (prompt('Onaylamak için SİL yazın') !== 'SİL') return;
      SY.veri = SY.bosVeri(); SY.kaydet(); SY.ustBilgi(); SY.git('ozet');
    }
  };

  /* Örnek veri: programı denemek için küçük bir apartman */
  SY.ornekVeri = () => {
    if ((SY.veri.bolumler.length || SY.veri.tahsilatlar.length) && !SY.onayla('Örnek veriler mevcut verilerin YERİNE yüklenecek. Devam edilsin mi?')) return;
    const v = SY.bosVeri();
    Object.assign(v.ayarlar, { siteAdi: 'Örnek Apartmanı', adres: 'Çiçek Sok. No: 5, Örnek Mah.', yonetici: 'Ayşe Yılmaz', yoneticiTel: '0555 000 00 00', denetci: 'Mehmet Kaya',
      iban: 'TR00 0000 0000 0000 0000 0000 00', aidatDaire: 1500, aidatDukkan: 2000, acilisTarih: `${new Date().getFullYear() - 1}-01-01`, acilisKasa: 5000, acilisBanka: 20000, arsaPaydasi: 1000 });
    const isim = ['Ahmet Demir', 'Fatma Şahin', 'Ali Çelik', 'Zeynep Arslan', 'Mustafa Koç', 'Elif Aydın', 'Hasan Öztürk', 'Ayşe Yılmaz', 'Emre Kılıç', 'Selin Doğan'];
    for (let i = 1; i <= 10; i++) v.bolumler.push(SY.yeniBolum({ no: String(i), kat: String(Math.ceil(i / 2)), m2: i % 2 ? 110 : 95, arsaPayi: i % 2 ? 90 : 80, malik: isim[i - 1], malikTel: `0532 000 00 ${String(i).padStart(2, '0')}`, kiraci: i === 3 ? 'Burak Tekin' : i === 6 ? 'Deniz Acar' : '', kisi: 2 + (i % 3) }));
    v.bolumler.push(SY.yeniBolum({ tip: 'dukkan', no: '1', kat: '0', m2: 75, arsaPayi: 75, malik: 'Kemal Uçar', malikTel: '0533 000 00 11', kiraci: 'Uçar Market' }));
    v.bolumler.push(SY.yeniBolum({ tip: 'dukkan', no: '2', kat: '0', m2: 60, arsaPayi: 75, malik: 'Kemal Uçar', kiraci: 'Berber Salonu', yakitDahil: false }));
    const ay = SY.buAy();
    for (let k = 2; k >= 0; k--) {
      const d = SY.ayEkle(ay, -k);
      for (const b of v.bolumler) {
        const tutar = b.tip === 'dukkan' ? 2000 : 1500;
        v.tahakkuklar.push({ id: SY.id(), bolumId: b.id, tur: 'aidat', donem: d, tarih: d + '-01', vade: d + '-10', aciklama: `${SY.ayAdi(d)} aidatı`, tutar });
        if (k > 0 && b.no !== '4' && !(b.no === '7' && k === 1)) v.tahsilatlar.push({ id: SY.id(), bolumId: b.id, tarih: d + '-0' + (3 + (+b.no % 6)), tutar, hesap: +b.no % 3 ? 'Banka' : 'Kasa', makbuzNo: String(v.tahsilatlar.length + 1), odeyen: b.kiraci || b.malik, aciklama: 'Aidat ödemesi' });
      }
      v.giderler.push({ id: SY.id(), tarih: d + '-05', tutar: 9000, kategori: 'Personel maaşı', hesap: 'Banka', firma: 'Görevli', aciklama: 'Görevli maaşı' });
      v.giderler.push({ id: SY.id(), tarih: d + '-12', tutar: 1850, kategori: 'Elektrik', hesap: 'Banka', firma: 'Elektrik dağıtım', aciklama: 'Ortak alan elektriği' });
      v.giderler.push({ id: SY.id(), tarih: d + '-15', tutar: 1200, kategori: 'Asansör bakımı', hesap: 'Kasa', firma: 'Asansör servisi', aciklama: 'Aylık bakım' });
    }
    const okumalar = {};
    v.bolumler.filter((b) => b.yakitDahil).forEach((b, i) => { okumalar[b.id] = { onceki: 0, son: [820, 640, 0, 910, 700, 560, 1020, 480, 750, 690, 300][i] ?? 500 }; });
    v.yakitFaturalari.push({ id: SY.id(), donem: SY.ayEkle(ay, -1), donemAdi: '', tarih: SY.bugun(), faturaNo: 'DG-2026-001', tedarikci: 'Doğalgaz dağıtım', tutar: 48750, ortakPay: 30, vade: SY.gunEkle(SY.bugun(), 15), giderHesap: 'Banka', okumalar, durum: 'taslak' });
    v.duyurular.push({ id: SY.id(), baslik: 'Asansör bakımı', tarih: SY.bugun(), bitis: SY.gunEkle(SY.bugun(), 7), metin: 'Cuma günü 10:00–12:00 arasında asansör bakımı yapılacaktır.', onemli: false });
    v.arizalar.push({ id: SY.id(), konu: 'Merdiven lambası yanmıyor', bolumId: '', tarih: SY.bugun(), oncelik: 'normal', durum: 'acik', aciklama: '3. kat sahanlığı' });
    v.arizalar.push({ id: SY.id(), konu: 'Su kaçağı', bolumId: v.bolumler[1].id, tarih: SY.gunEkle(SY.bugun(), -20), oncelik: 'acil', durum: 'cozuldu', cozum: 'Kolon vanası değiştirildi', maliyet: 1500, cozumTarihi: SY.gunEkle(SY.bugun(), -18), sorumlu: 'Tesisatçı' });
    SY.veri = v; SY.kaydet(); SY.ustBilgi(); SY.bildir('Örnek veriler yüklendi.'); SY.git('ozet');
  };

  SY.gorunum('ayarlar', { baslik: 'Ayarlar / Yedek', simge: '⚙️', sira: 9, ciz, islemler });
})();
