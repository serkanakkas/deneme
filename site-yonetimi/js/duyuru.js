'use strict';
/* Duyuru panosu ve arıza / talep takibi */
(() => {
  /* ---------- Duyurular ---------- */
  const duyuruFormu = (d = {}) => SY.form({
    baslik: d.id ? 'Duyuruyu düzenle' : 'Yeni duyuru',
    alanlar: [
      { ad: 'baslik', etiket: 'Başlık', tip: 'metin', deger: d.baslik || '', zorunlu: true, genis: true },
      { ad: 'tarih', etiket: 'Tarih', tip: 'tarih', deger: d.tarih || SY.bugun(), zorunlu: true },
      { ad: 'bitis', etiket: 'Geçerlilik sonu', tip: 'tarih', deger: d.bitis || '', ipucu: 'Boşsa süresiz' },
      { ad: 'metin', etiket: 'Metin', tip: 'uzun', satir: 8, deger: d.metin || '', zorunlu: true },
      { ad: 'onemli', etiket: '', tip: 'onay', onayYazi: 'Önemli / acil duyuru', deger: d.onemli }
    ],
    kaydet: (v) => {
      if (d.id) Object.assign(d, v); else SY.veri.duyurular.push(Object.assign({ id: SY.id() }, v));
      SY.kaydet(); SY.ciz();
    }
  });

  const duyuruBelgesi = (d) => `<div class="belge">${SY.belgeBasligi('DUYURU', SY.tarih(d.tarih))}
    <h2 style="text-align:center;font-size:16pt">${SY.esc(d.baslik)}</h2><p class="metin" style="font-size:13pt;line-height:1.7">${SY.esc(d.metin)}</p>
    <div class="imzalar"><div>Yönetim<div class="cizgi">${SY.esc(SY.veri.ayarlar.yonetici || '')}</div></div></div></div>`;

  SY.gorunum('duyurular', {
    baslik: 'Duyurular', simge: '📢', sira: 6,
    ciz: (el) => {
      const bugun = SY.bugun();
      const liste = [...SY.veri.duyurular].sort((a, b) => b.tarih.localeCompare(a.tarih));
      const aktif = liste.filter((d) => !d.bitis || d.bitis >= bugun);
      const eski = liste.filter((d) => d.bitis && d.bitis < bugun);
      const kart = (d) => `<div class="duyuru${d.onemli ? ' onemli' : ''}"><h3>${d.onemli ? '❗ ' : ''}${SY.esc(d.baslik)}</h3>
        <small class="soluk">${SY.tarih(d.tarih)}${d.bitis ? ' · ' + SY.tarih(d.bitis) + ' tarihine kadar' : ''}</small>
        <div class="metin">${SY.esc(d.metin)}</div>
        <div class="arac">${SY.kucuk('yazdir', '🖨️ Panoya asmak için yazdır', d.id)}${SY.kucuk('kopyala', '📋 Metni kopyala (WhatsApp)', d.id)}${SY.kucuk('duzenle', '✏️ Düzenle', d.id)}${SY.kucuk('sil', '🗑️ Sil', d.id)}</div></div>`;
      el.innerHTML = `<div class="baslik-satir"><h1>📢 Duyurular</h1>${SY.dugme('yeni', '➕ Yeni duyuru', '', 'ana')}${SY.dugme('sablon', '📄 Hazır şablonlar')}</div>
        ${aktif.length ? aktif.map(kart).join('') : '<div class="bos">Yayında duyuru yok.</div>'}
        ${eski.length ? `<h2>Süresi geçmiş duyurular</h2>${eski.map(kart).join('')}` : ''}`;
    },
    islemler: {
      yeni: () => duyuruFormu(),
      duzenle: (id) => duyuruFormu(SY.veri.duyurular.find((d) => d.id === id)),
      sil: (id) => { if (!SY.onayla('Duyuru silinsin mi?')) return; SY.veri.duyurular = SY.veri.duyurular.filter((d) => d.id !== id); SY.kaydet(); SY.ciz(); },
      yazdir: (id) => SY.yazdir(duyuruBelgesi(SY.veri.duyurular.find((d) => d.id === id))),
      kopyala: async (id) => {
        const d = SY.veri.duyurular.find((x) => x.id === id);
        const m = `📢 *${d.baslik}*\n\n${d.metin}\n\n— ${SY.veri.ayarlar.siteAdi || 'Yönetim'}`;
        try { await navigator.clipboard.writeText(m); SY.bildir('Kopyalandı.'); } catch { prompt('Metni kopyalayın:', m); }
      },
      sablon: () => {
        const a = SY.veri.ayarlar;
        const s = {
          su: ['Su kesintisi', 'Değerli sakinlerimiz,\n\n.... tarihinde saat .... ile .... arasında bakım çalışması nedeniyle sular kesik olacaktır.\n\nAnlayışınız için teşekkür ederiz.'],
          aidat: ['Aidat ödemeleri hakkında', `Değerli kat maliklerimiz ve sakinlerimiz,\n\nAylık aidatların her ayın ${a.sonOdemeGunu || 10}. gününe kadar ödenmesi gerekmektedir. Kat Mülkiyeti Kanunu’nun 20. maddesi gereğince geciken ödemelere aylık %5 gecikme tazminatı uygulanır.${a.iban ? `\n\nIBAN: ${a.iban}\nAçıklamaya blok ve daire numaranızı yazınız.` : ''}`],
          yakit: ['Yakıt (ısınma) paylaşım listesi', 'Değerli sakinlerimiz,\n\n.... dönemine ait yakıt faturası, pay ölçer okumalarına göre paylaştırılmış ve hesaplarınıza yansıtılmıştır. Dağıtım listesi panoda asılıdır.\n\nSon ödeme tarihi: ....'],
          temizlik: ['Ortak alan temizliği', 'Değerli sakinlerimiz,\n\nMerdiven ve ortak alan temizliği .... günleri yapılacaktır. Ayakkabı ve eşyaların kapı önlerinde bırakılmamasını rica ederiz.'],
          toplanti: ['Kat malikleri kurulu toplantısı', 'Değerli kat maliklerimiz,\n\nOlağan kat malikleri kurulu toplantısı .... tarihinde saat ....’da .... adresinde yapılacaktır. Çoğunluk sağlanamazsa ikinci toplantı .... tarihinde aynı yer ve saatte yapılacaktır.\n\nGündem: ...']
        };
        SY.form({
          baslik: 'Hazır duyuru şablonu', dugmeYazi: 'Şablonu aç',
          alanlar: [{ ad: 's', etiket: 'Şablon', tip: 'secim', genis: true, secenekler: [['su', 'Su / elektrik kesintisi'], ['aidat', 'Aidat hatırlatma'], ['yakit', 'Yakıt paylaşım listesi'], ['temizlik', 'Ortak alan temizliği'], ['toplanti', 'Kat malikleri toplantısı']] }],
          kaydet: (v) => { setTimeout(() => duyuruFormu({ baslik: s[v.s][0], metin: s[v.s][1] }), 0); }
        });
      }
    }
  });

  /* ---------- Arızalar / talepler ---------- */
  const DURUM = { acik: ['Açık', 'kirmizi'], islemde: ['İşlemde', 'turuncu'], cozuldu: ['Çözüldü', 'yesil'] };
  const ONCELIK = { dusuk: 'Düşük', normal: 'Normal', acil: 'Acil' };
  let filtre = 'acikOlanlar';

  const arizaFormu = (k = {}) => SY.form({
    baslik: k.id ? 'Kaydı düzenle' : 'Yeni arıza / talep',
    alanlar: [
      { ad: 'konu', etiket: 'Konu', tip: 'metin', deger: k.konu || '', zorunlu: true, genis: true, liste: ['Asansör arızası', 'Kalorifer / kazan', 'Su kaçağı', 'Elektrik / aydınlatma', 'Çatı akıntısı', 'Kapı / otomat', 'Gürültü şikâyeti', 'Temizlik', 'Otopark', 'Bahçe'] },
      { ad: 'bolumId', etiket: 'Bildiren / yer', tip: 'secim', secenekler: SY.bolumSecenekleri('Ortak alan / yönetim'), deger: k.bolumId || '', genis: true },
      { ad: 'tarih', etiket: 'Bildirim tarihi', tip: 'tarih', deger: k.tarih || SY.bugun(), zorunlu: true },
      { ad: 'oncelik', etiket: 'Öncelik', tip: 'secim', secenekler: Object.entries(ONCELIK), deger: k.oncelik || 'normal' },
      { ad: 'durum', etiket: 'Durum', tip: 'secim', secenekler: Object.entries(DURUM).map(([a, b]) => [a, b[0]]), deger: k.durum || 'acik' },
      { ad: 'sorumlu', etiket: 'Sorumlu / usta / firma', tip: 'metin', deger: k.sorumlu || '' },
      { ad: 'aciklama', etiket: 'Açıklama', tip: 'uzun', deger: k.aciklama || '' },
      { ad: 'cozum', etiket: 'Yapılan işlem', tip: 'uzun', satir: 2, deger: k.cozum || '' },
      { ad: 'maliyet', etiket: 'Maliyet (₺)', tip: 'para', deger: k.maliyet ?? '' },
      { ad: 'cozumTarihi', etiket: 'Çözüm tarihi', tip: 'tarih', deger: k.cozumTarihi || '' }
    ],
    kaydet: (v) => {
      if (v.durum === 'cozuldu' && !v.cozumTarihi) v.cozumTarihi = SY.bugun();
      if (k.id) Object.assign(k, v); else SY.veri.arizalar.push(Object.assign({ id: SY.id() }, v));
      SY.kaydet(); SY.ciz();
      if (v.maliyet > 0 && v.durum === 'cozuldu' && !k.giderId && SY.onayla(`${SY.tl(v.maliyet)} tutarındaki onarım bedeli kasaya gider olarak yazılsın mı?`)) {
        const kayit = k.id ? k : SY.veri.arizalar[SY.veri.arizalar.length - 1];
        const gid = SY.id();
        SY.veri.giderler.push({ id: gid, tarih: v.cozumTarihi, tutar: SY.yuvarla(v.maliyet), kategori: 'Onarım-tadilat', hesap: 'Kasa', firma: v.sorumlu, belgeNo: '', aciklama: v.konu });
        kayit.giderId = gid; SY.kaydet(); SY.bildir('Gider kaydedildi.');
      }
    }
  });

  SY.gorunum('arizalar', {
    baslik: 'Arıza / Talepler', simge: '🛠️', sira: 7,
    ciz: (el) => {
      const say = (d) => SY.veri.arizalar.filter((a) => a.durum === d).length;
      const liste = SY.veri.arizalar.filter((a) => filtre === 'tum' || (filtre === 'acikOlanlar' ? a.durum !== 'cozuldu' : a.durum === filtre))
        .sort((a, b) => (a.durum === 'cozuldu') - (b.durum === 'cozuldu') || (b.oncelik === 'acil') - (a.oncelik === 'acil') || b.tarih.localeCompare(a.tarih));
      el.innerHTML = `<div class="baslik-satir"><h1>🛠️ Arıza ve Talepler</h1>${SY.dugme('yeni', '➕ Yeni kayıt', '', 'ana')}${SY.dugme('excel', '📥 Excel’e aktar')}</div>
        <div class="sekmeler">${[['acikOlanlar', `Bekleyenler (${say('acik') + say('islemde')})`], ['cozuldu', `Çözülenler (${say('cozuldu')})`], ['tum', 'Tümü']].map(([k, y]) => `<button data-islem="filtre" data-id="${k}" class="${filtre === k ? 'etkin' : ''}">${y}</button>`).join('')}</div>
        ${SY.tablo([
          { b: 'Tarih', f: (a) => SY.tarih(a.tarih) },
          { b: 'Konu', f: (a) => `<b>${SY.esc(a.konu)}</b>${a.aciklama ? `<br><small class="soluk">${SY.esc(a.aciklama)}</small>` : ''}` },
          { b: 'Yer', f: (a) => a.bolumId ? SY.esc(SY.bolumKisa(a.bolumId)) : 'Ortak alan' },
          { b: 'Öncelik', f: (a) => a.oncelik === 'acil' ? '<span class="rozet kirmizi">Acil</span>' : ONCELIK[a.oncelik] || '' },
          { b: 'Durum', f: (a) => `<select data-degis="durum" data-id="${a.id}">${Object.entries(DURUM).map(([k, [y]]) => `<option value="${k}"${a.durum === k ? ' selected' : ''}>${y}</option>`).join('')}</select>` },
          { b: 'Sorumlu', f: (a) => SY.esc(a.sorumlu || '') },
          { b: 'Maliyet', s: 'sag', f: (a) => a.maliyet ? SY.para(a.maliyet) : '' },
          { b: '', s: 'islemler', f: (a) => SY.kucuk('duzenle', '✏️', a.id) + SY.kucuk('sil', '🗑️', a.id) }
        ], liste, { bos: 'Kayıt yok.' })}`;
    },
    islemler: {
      filtre: (k) => { filtre = k; SY.ciz(); },
      yeni: () => arizaFormu(),
      duzenle: (id) => arizaFormu(SY.veri.arizalar.find((a) => a.id === id)),
      durum: (id, s) => {
        const a = SY.veri.arizalar.find((x) => x.id === id);
        a.durum = s.value;
        if (s.value === 'cozuldu') { a.cozumTarihi = a.cozumTarihi || SY.bugun(); SY.kaydet(); arizaFormu(a); }
        else { SY.kaydet(); SY.ciz(); }
      },
      sil: (id) => { if (!SY.onayla('Kayıt silinsin mi?')) return; SY.veri.arizalar = SY.veri.arizalar.filter((a) => a.id !== id); SY.kaydet(); SY.ciz(); },
      excel: () => SY.excel('arizalar', ['Tarih', 'Konu', 'Yer', 'Öncelik', 'Durum', 'Sorumlu', 'Açıklama', 'Yapılan işlem', 'Maliyet', 'Çözüm tarihi'],
        SY.veri.arizalar.map((a) => [SY.tarih(a.tarih), a.konu, a.bolumId ? SY.bolumAdi(a.bolumId) : 'Ortak alan', ONCELIK[a.oncelik], DURUM[a.durum]?.[0], a.sorumlu, a.aciklama, a.cozum, a.maliyet || '', SY.tarih(a.cozumTarihi)]))
    }
  });
})();
