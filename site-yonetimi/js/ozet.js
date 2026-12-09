'use strict';
/* Özet / ana ekran */
(() => {
  SY.gorunum('ozet', {
    baslik: 'Özet', simge: '📋', sira: 1,
    ciz: (el) => {
      const v = SY.veri;
      if (!v.bolumler.length && !v.ayarlar.siteAdi) {
        el.innerHTML = `<h1>🏢 Site Yönetimine hoş geldiniz</h1>
          <div class="panel"><h2>Başlamak için üç adım</h2><ol>
            <li><a href="#/ayarlar">Ayarlar</a>’dan site adını, yöneticiyi, aidat tutarlarını ve açılış kasa bakiyesini girin.</li>
            <li><a href="#/bolumler">Daireler</a> sayfasında daire ve dükkânları ekleyin (toplu ekleme veya Excel’den alma mümkün).</li>
            <li><a href="#/aidat">Aidat</a> sayfasında aylık aidat tahakkuku yapın, tahsilatları girin.</li></ol>
            <p>Veriler yalnızca bu bilgisayardaki tarayıcıda saklanır. <b>Ayarlar → Yedek al</b> ile düzenli yedek almayı unutmayın.</p>
            <div class="arac">${SY.dugme('ayarlar', '⚙️ Ayarlara git', '', 'ana')}${SY.dugme('ornek', '🧪 Örnek verilerle dene')}</div></div>`;
        return;
      }
      const bak = SY.hesapBakiyeleri();
      const durum = v.bolumler.map((b) => ({ b, d: SY.hesapDurumu(b.id) }));
      const alacak = durum.reduce((s, x) => s + Math.max(0, x.d.bakiye), 0);
      const borclu = durum.filter((x) => x.d.bakiye > 0.004).sort((a, b) => b.d.bakiye - a.d.bakiye);
      const ay = SY.buAy();
      const har = SY.hareketler(ay + '-01', SY.ayinGunu(ay, 31)).filter((h) => !h.virman);
      const gel = har.reduce((s, h) => s + h.giris, 0), gid = har.reduce((s, h) => s + h.cikis, 0);
      const acikAriza = v.arizalar.filter((a) => a.durum !== 'cozuldu');
      const aidatYazildi = v.tahakkuklar.some((t) => t.tur === 'aidat' && t.donem === ay);
      const taslakYakit = v.yakitFaturalari.filter((f) => f.durum !== 'faturalandi');
      const yaklasan = v.toplantilar.filter((m) => m.ikinciTarih >= SY.bugun()).sort((a, b) => a.tarih.localeCompare(b.tarih))[0];
      const sonYedek = localStorage.getItem('siteYonetimi.v1.yedek');
      const yedekGun = sonYedek ? Math.floor((Date.now() - new Date(sonYedek)) / 864e5) : null;
      el.innerHTML = `<div class="baslik-satir"><h1>📋 ${SY.esc(v.ayarlar.siteAdi || 'Özet')}</h1>${SY.dugme('tahsilat', '💵 Tahsilat gir', '', 'ana')}${SY.dugme('gider', '➖ Gider gir')}</div>
        ${yedekGun === null || yedekGun > 7 ? `<div class="uyari">💾 ${yedekGun === null ? 'Henüz hiç yedek almadınız.' : `Son yedek ${yedekGun} gün önce alındı.`} Veriler yalnızca bu tarayıcıda duruyor. ${SY.dugme('yedek', 'Şimdi yedek al')}</div>` : ''}
        ${!aidatYazildi && v.bolumler.length ? `<div class="bilgi">🗓️ ${SY.ayAdi(ay)} aidatı henüz tahakkuk ettirilmedi. <a href="#/aidat">Aidat sayfasına git →</a></div>` : ''}
        ${taslakYakit.length ? `<div class="bilgi">🔥 ${taslakYakit.length} yakıt faturası taslak durumda, henüz bölümlere yazılmadı. <a href="#/yakit">Yakıt sayfasına git →</a></div>` : ''}
        ${yaklasan ? `<div class="bilgi">🗳️ Kat malikleri kurulu toplantısı: <b>${SY.tarih(yaklasan.tarih)} ${SY.esc(yaklasan.saat || '')}</b> (ikinci toplantı ${SY.tarih(yaklasan.ikinciTarih)}). <a href="#/genel-kurul/${yaklasan.id}/hazirun">Hazirun →</a></div>` : ''}
        <div class="kartlar">
          <div class="kart"><div class="etiket">💰 Kasa</div><div class="deger">${SY.tl(bak.Kasa)}</div></div>
          <div class="kart"><div class="etiket">🏦 Banka</div><div class="deger">${SY.tl(bak.Banka)}</div></div>
          <div class="kart"><div class="etiket">Toplam alacak</div><div class="deger ${alacak ? 'kirmizi' : ''}">${SY.tl(alacak)}</div><div class="alt">${borclu.length} borçlu bölüm</div></div>
          <div class="kart"><div class="etiket">${SY.ayAdi(ay)} gelir / gider</div><div class="deger" style="font-size:1.05rem"><span class="yesil">+${SY.para(gel)}</span> / <span class="kirmizi">−${SY.para(gid)}</span></div></div>
          <div class="kart"><div class="etiket">Bölümler</div><div class="deger">${v.bolumler.length}</div><div class="alt">${v.bolumler.filter((b) => b.tip === 'dukkan').length} dükkân · ${v.bolumler.reduce((s, b) => s + (Number(b.kisi) || 0), 0)} kişi</div></div>
          <div class="kart"><div class="etiket">Açık arıza / talep</div><div class="deger ${acikAriza.length ? 'kirmizi' : ''}">${acikAriza.length}</div></div>
        </div>
        <div class="iki-kolon">
          <div class="panel"><h3>En yüksek borçlar</h3>${SY.tablo([
            { b: 'Bölüm', f: (x) => SY.esc(SY.bolumKisa(x.b)) }, { b: 'Kat maliki', f: (x) => SY.esc(x.b.malik || '') },
            { b: 'Borç', s: 'sag', f: (x) => `<span class="kirmizi">${SY.para(x.d.bakiye)}</span>` }, { b: '', s: 'islemler', f: (x) => SY.kucuk('ode', '💵', x.b.id, 'Tahsilat gir') }
          ], borclu.slice(0, 8), { bos: 'Borçlu bölüm yok 🎉' })}</div>
          <div class="panel"><h3>Bekleyen arızalar</h3>${SY.tablo([
            { b: 'Tarih', f: (a) => SY.tarih(a.tarih) }, { b: 'Konu', f: (a) => (a.oncelik === 'acil' ? '❗ ' : '') + SY.esc(a.konu) }, { b: 'Yer', f: (a) => a.bolumId ? SY.esc(SY.bolumKisa(a.bolumId)) : 'Ortak' }
          ], acikAriza.slice(0, 8), { bos: 'Bekleyen arıza yok.' })}
          <h3>Son duyurular</h3>${v.duyurular.slice().sort((a, b) => b.tarih.localeCompare(a.tarih)).slice(0, 3).map((d) => `<p><b>${SY.esc(d.baslik)}</b> <small class="soluk">${SY.tarih(d.tarih)}</small></p>`).join('') || '<p class="soluk">Duyuru yok.</p>'}</div>
        </div>`;
    },
    islemler: {
      ayarlar: () => SY.git('ayarlar'),
      ornek: () => SY.ornekVeri(),
      tahsilat: () => SY.tahsilatFormu(),
      ode: (id) => SY.tahsilatFormu({ bolumId: id }),
      gider: () => { history.replaceState(null, '', '#/kasa'); SY.ciz(); SY.aktif.islemler.gider(); },
      yedek: () => SY.yedekAl()
    }
  });
})();
