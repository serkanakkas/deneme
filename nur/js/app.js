/* Nur Rehberim — kişisel İslam rehberi. Tüm veriler cihazda (localStorage) saklanır. */
{
  const A = window.ALFABE, K = window.KURAN, H = window.HADISLER, KS = window.HIKAYELER;
  const D = window.DUALAR, Z = window.ZIKIRLER, IL = window.ILMIHAL, G = window.GOREVLER;
  const HAL = window.HALLER, ILG = window.ILGILER;

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const etiketAd = Object.fromEntries(ILG);

  /* ---------- Kayıt ---------- */
  const ANAHTAR = "nur.v1";
  const varsayilan = () => ({
    profil: null, xp: 0, gunler: {},
    seri: { son: null, sayi: 0, enUzun: 0 },
    okunan: { hadis: [], hikaye: [], sure: [], ayet: [], dua: [] },
    harf: { ogrenilen: [], dersler: {} },
    fav: [], notlar: {},
    zikir: { i: 0, sayi: 0, toplam: 0 },
    ayar: { olcek: 1, okunus: true, meal: true },
    namaz: { sehir: "İstanbul", ulke: "Turkey", veri: null }
  });
  let S = varsayilan();
  const yukle = (ham) => {
    const v = varsayilan();
    const o = Object.assign(v, ham || {});
    for (const k of ["seri", "okunan", "harf", "zikir", "ayar", "namaz"]) o[k] = Object.assign(varsayilan()[k], (ham || {})[k] || {});
    return o;
  };
  try { S = yukle(JSON.parse(localStorage.getItem(ANAHTAR) || "null")); } catch (e) { S = varsayilan(); }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) { /* depolama yoksa sessizce devam */ } };

  /* ---------- Tarih ve rastgelelik ---------- */
  const ikiHane = (n) => String(n).padStart(2, "0");
  const tarihAnahtar = (d = new Date()) => `${d.getFullYear()}-${ikiHane(d.getMonth() + 1)}-${ikiHane(d.getDate())}`;
  const bugun = () => tarihAnahtar();
  const dun = () => { const d = new Date(); d.setDate(d.getDate() - 1); return tarihAnahtar(d); };
  const gunNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const rng = (tohum) => { let s = (tohum * 16807) % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const karistir = (dizi, r = Math.random) => { const a = dizi.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hicri = () => {
    try {
      const p = new Intl.DateTimeFormat("tr-TR-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).formatToParts(new Date());
      const g = (t) => (p.find((x) => x.type === t) || {}).value || "";
      return `${g("day")} ${g("month")} ${g("year")}`.trim();
    } catch (e) { return ""; }
  };
  const miladi = () => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", weekday: "long" }).format(new Date());

  /* ---------- Günlük görevler, puan, seri ---------- */
  const gunKaydi = () => {
    const k = bugun();
    if (!S.gunler[k]) {
      S.gunler[k] = { tamam: [], xp: 0 };
      const anahtarlar = Object.keys(S.gunler).sort();
      while (anahtarlar.length > 90) delete S.gunler[anahtarlar.shift()];
    }
    return S.gunler[k];
  };
  const hedef = () => (S.profil && S.profil.hedef) || 5;
  const gunGorevleri = () => {
    const sabit = G.filter((g) => g.sabit);
    const diger = karistir(G.filter((g) => !g.sabit), rng(gunNo() * 31 + 7));
    return sabit.concat(diger.slice(0, Math.max(0, hedef() - sabit.length)));
  };
  const seviye = () => Math.floor(Math.sqrt(S.xp / 40)) + 1;
  const seriSayi = () => (S.seri.son === bugun() || S.seri.son === dun() ? S.seri.sayi : 0);
  const puanEkle = (n) => { S.xp += n; gunKaydi().xp += n; };
  const seriKontrol = () => {
    const kayit = gunKaydi();
    if (S.seri.son === bugun()) return;
    if (kayit.tamam.length >= Math.min(3, hedef())) {
      S.seri.sayi = S.seri.son === dun() ? S.seri.sayi + 1 : 1;
      S.seri.son = bugun();
      S.seri.enUzun = Math.max(S.seri.enUzun, S.seri.sayi);
      toast(`Maşallah! ${S.seri.sayi} günlük seri`);
    }
  };
  const gorevIsaretle = (id, durum) => {
    const kayit = gunKaydi();
    const g = G.find((x) => x.id === id);
    if (!g) return;
    const var_ = kayit.tamam.includes(id);
    if (durum && !var_) { kayit.tamam.push(id); puanEkle(g.xp); toast(`+${g.xp} puan · ${g.ad}`); seriKontrol(); }
    if (!durum && var_) { kayit.tamam = kayit.tamam.filter((x) => x !== id); S.xp = Math.max(0, S.xp - g.xp); kayit.xp -= g.xp; }
    kaydet(); ustGuncelle();
  };
  const gorevYap = (oto) => {
    const g = gunGorevleri().find((x) => x.oto === oto);
    if (g && !gunKaydi().tamam.includes(g.id)) gorevIsaretle(g.id, true);
  };
  const okunduEkle = (tur, id, xp = 0) => {
    if (!S.okunan[tur].includes(id)) { S.okunan[tur].push(id); if (xp) puanEkle(xp); kaydet(); return true; }
    return false;
  };

  /* ---------- Günlük ve kişisel öneriler ---------- */
  const ilgiHavuzu = (dizi, ilgiler) => {
    const f = dizi.filter((x) => x.k.some((t) => ilgiler.includes(t)));
    return f.length ? f : dizi;
  };
  const gununOgesi = (dizi, tuz) => {
    const n = gunNo();
    const ilgiler = (S.profil && S.profil.ilgiler) || [];
    const havuz = ilgiler.length && n % 3 !== 0 ? ilgiHavuzu(dizi, ilgiler) : dizi;
    return havuz[Math.floor(rng(n * 13 + tuz)() * havuz.length)];
  };
  const gununAyeti = () => gununOgesi(K.ayetler, 1);
  const gununHadisi = () => gununOgesi(H, 2);
  let secHal = null, halSayac = 0;

  /* ---------- Ses: Arapça metin okuma ve ayet tilaveti ---------- */
  let arSes = null, sesUyarildi = false;
  const sesleriBul = () => { try { arSes = speechSynthesis.getVoices().find((v) => /^ar/i.test(v.lang)) || null; } catch (e) { arSes = null; } };
  if ("speechSynthesis" in window) { sesleriBul(); speechSynthesis.onvoiceschanged = sesleriBul; }
  const android = window.NurAndroid || null;
  const soyle = (metin) => {
    if (android) {
      try {
        if (!android.konus(metin)) toast("Arapça ses yok: Ayarlar → Metin okuma çıkışı'ndan Arapça ses paketini indir");
      } catch (e) { toast("Sesli okuma başlatılamadı"); }
      return;
    }
    if (!("speechSynthesis" in window)) { toast("Bu cihaz sesli okumayı desteklemiyor"); return; }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(metin);
      u.lang = "ar-SA"; u.rate = 0.7;
      if (arSes) u.voice = arSes;
      speechSynthesis.speak(u);
      if (!arSes && !sesUyarildi) { sesUyarildi = true; toast("Ses gelmezse cihaz ayarlarından Arapça okuma sesi indir"); }
    } catch (e) { toast("Sesli okuma başlatılamadı"); }
  };
  const tilavet = new Audio();
  let kuyruk = [];
  const uc = (n) => String(n).padStart(3, "0");
  const ayetIsaret = (s, a) => {
    document.querySelectorAll(".caliyor").forEach((x) => x.classList.remove("caliyor"));
    const el = document.getElementById(`ay-${s}-${a}`);
    if (el) { el.classList.add("caliyor"); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  };
  const siradakiAyet = () => {
    const n = kuyruk.shift();
    if (!n) { ayetIsaret(0, 0); return; }
    tilavet.src = `https://everyayah.com/data/Alafasy_128kbps/${uc(n[0])}${uc(n[1])}.mp3`;
    ayetIsaret(n[0], n[1]);
    tilavet.play().catch(() => { toast("Tilavet için internet bağlantısı gerekir"); kuyruk = []; ayetIsaret(0, 0); });
  };
  tilavet.addEventListener("ended", siradakiAyet);
  tilavet.addEventListener("error", () => { if (tilavet.src) { toast("Tilavet yüklenemedi (internet gerekir)"); kuyruk = []; ayetIsaret(0, 0); } });
  const tilavetBaslat = (liste) => { tilavet.pause(); kuyruk = liste.slice(); siradakiAyet(); };
  const tilavetDur = () => { tilavet.pause(); kuyruk = []; ayetIsaret(0, 0); };

  /* ---------- Küçük yardımcılar ---------- */
  let toastZaman;
  function toast(m) {
    const t = $("#toast"); t.textContent = m; t.classList.add("goster");
    clearTimeout(toastZaman); toastZaman = setTimeout(() => t.classList.remove("goster"), 2600);
  }
  let desenNo = 0;
  const desen = (renk = "rgba(255,255,255,.11)") => {
    const id = "p" + (++desenNo);
    return `<svg class="desen" aria-hidden="true"><defs><pattern id="${id}" width="64" height="64" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${renk}" stroke-width="1.5"><rect x="18" y="18" width="28" height="28"/><rect x="18" y="18" width="28" height="28" transform="rotate(45 32 32)"/>
      <circle cx="32" cy="32" r="6"/><path d="M0 0l12 12M64 0L52 12M0 64l12-12M64 64L52 52M32 0v8M32 56v8M0 32h8M56 32h8"/></g></pattern></defs>
      <rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
  };
  const ikon = {
    kalp: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    ses: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    oynat: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    dur: '<svg viewBox="0 0 24 24"><path d="M7 6h3.5v12H7zM13.5 6H17v12h-3.5z"/></svg>',
    tik: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    yildiz: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor" opacity=".9"><rect x="12" y="12" width="24" height="24" rx="2"/><rect x="12" y="12" width="24" height="24" rx="2" transform="rotate(45 24 24)"/></g><circle cx="24" cy="24" r="6" fill="var(--kart)"/></svg>'
  };
  const favMi = (id) => S.fav.includes(id);
  const favBtn = (id) => `<button class="btn ikon kucuk ${favMi(id) ? "fav-on" : ""}" data-act="fav" data-id="${id}" aria-label="${favMi(id) ? "Favorilerden çıkar" : "Favorilere ekle"}" aria-pressed="${favMi(id)}">${ikon.kalp}</button>`;
  const okunusSinif = () => `${S.ayar.okunus ? "" : "gizli-okunus"} ${S.ayar.meal ? "" : "gizli-meal"}`;

  /* ---------- Elif-Ba yardımcıları ---------- */
  const HR = { u: "َ", e: "ِ", o: "ُ", cezm: "ْ", sedde: "ّ", tu: "ً", te: "ٍ", to: "ٌ" };
  const ZWJ = "‍";
  const formlar = (L) => (L.b ? [L.h, L.h, ZWJ + L.h, ZWJ + L.h] : [L.h, L.h + ZWJ, ZWJ + L.h + ZWJ, ZWJ + L.h]);
  const sessiz = (L) => L.u.slice(0, -1);
  const onSes = (L) => (L.u.endsWith("a") ? "a" : "e");
  const heceUret = {
    hareke: (L) => [
      { ar: L.h + HR.u, ok: L.u, tur: "üstün" }, { ar: L.h + HR.e, ok: L.e, tur: "esre" }, { ar: L.h + HR.o, ok: L.o, tur: "ötre" }],
    cezm: (L) => (sessiz(L) ? [{ ar: "أَ" + L.h + HR.cezm, ok: onSes(L) + sessiz(L), tur: "cezm" }] : []),
    sedde: (L) => (sessiz(L) ? [{ ar: "أَ" + L.h + HR.sedde + HR.u, ok: `${onSes(L)}${sessiz(L)}-${L.u}`, tur: "şedde" }] : []),
    tenvin: (L) => (L.h === "ا" ? [] : [
      { ar: L.h + HR.tu + "ا", ok: L.u + "n", tur: "iki üstün" }, { ar: L.h + HR.te, ok: L.e + "n", tur: "iki esre" }, { ar: L.h + HR.to, ok: L.o + "n", tur: "iki ötre" }]),
    med: (L) => (L.h === "ا" ? [] : [
      { ar: L.h + HR.u + "ا", ok: sessiz(L) + "â", tur: "üstün + elif" }, { ar: L.h + HR.e + "ي", ok: sessiz(L) + "î", tur: "esre + ye" }, { ar: L.h + HR.o + "و", ok: sessiz(L) + "û", tur: "ötre + vav" }])
  };
  const dersHazirMi = (i) => i === 0 || !!S.harf.dersler[A.dersler[i - 1].id];
  const siradakiDers = () => A.dersler.find((d) => !S.harf.dersler[d.id]) || null;

  /* ---------- Sınav motoru ---------- */
  let sinav = null;
  const secenekHazirla = (dogru, adaylar, adet = 4) => {
    const set = [dogru];
    for (const a of karistir(adaylar)) { if (set.length >= adet) break; if (!set.some((x) => x.t === a.t)) set.push(a); }
    return karistir(set);
  };
  const sinavOlustur = (ders) => {
    const tum = A.harfler;
    const sorular = [];
    if (ders.konu === "harf") {
      const grup = ders.harfler.map((i) => tum[i]);
      karistir(grup.concat(karistir(grup).slice(0, 1))).forEach((L, n) => {
        const adaylar = karistir(grup.concat(tum)).filter((x) => x !== L);
        if (n % 2 === 0) {
          sorular.push({ ust: "Bu harfin adı ne?", ar: L.h, dogru: { t: L.ad }, sec: secenekHazirla({ t: L.ad }, adaylar.map((x) => ({ t: x.ad }))) });
        } else {
          sorular.push({ ust: `\"${L.ad}\" harfi hangisi?`, dogru: { t: L.h }, arSec: true, sec: secenekHazirla({ t: L.h }, adaylar.map((x) => ({ t: x.h }))) });
        }
      });
    } else if (ders.konu === "bitisme") {
      const adlar = ["başta", "ortada", "sonda"];
      karistir(tum).slice(0, 8).forEach((L) => {
        const f = formlar(L); const k = 1 + Math.floor(Math.random() * 3);
        sorular.push({ ust: `Bu şekil hangi harfin ${adlar[k - 1]} hâli?`, ar: f[k], dogru: { t: L.ad }, sec: secenekHazirla({ t: L.ad }, tum.filter((x) => x !== L).map((x) => ({ t: x.ad }))) });
      });
    } else if (ders.konu === "okuma") {
      karistir(A.kelimeler).slice(0, 8).forEach((w) => {
        sorular.push({ ust: "Bu kelime nasıl okunur?", ar: w[0], kucukAr: true, dogru: { t: w[1] }, sec: secenekHazirla({ t: w[1] }, A.kelimeler.filter((x) => x !== w).map((x) => ({ t: x[1] }))) });
      });
    } else {
      const uret = heceUret[ders.konu];
      const havuz = tum.flatMap((L) => uret(L).map((h) => Object.assign({ L }, h)));
      karistir(havuz).slice(0, 8).forEach((h) => {
        const yakin = havuz.filter((x) => x !== h && (x.L === h.L || x.tur === h.tur));
        sorular.push({ ust: "Bu hece nasıl okunur?", ar: h.ar, dogru: { t: h.ok }, sec: secenekHazirla({ t: h.ok }, yakin.map((x) => ({ t: x.ok }))) });
      });
    }
    return { ders, sorular, i: 0, puan: 0, cevap: null };
  };

  /* ---------- Görünümler ---------- */
  const V = {};

  V.karsilama = () => {
    const ilgiler = (S.profil && S.profil.ilgiler) || [];
    return `<div class="karsilama">
      <section class="bant">${desen()}<div style="grid-column:1/-1">
        <p class="ar" style="color:#fff;text-align:center;margin:0">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <h2>Hoş geldin</h2>
        <p class="tarih">Bu uygulama sana özel bir rehber olacak: Arap harflerini sıfırdan öğreneceksin, her gün bir ayet ve hadis okuyacak, küçük görevlerle iyi alışkanlıklar edineceksin.</p>
      </div></section>
      <form id="karsilamaForm" class="bolum">
        <label class="alan" for="adGir">Sana nasıl hitap edelim?</label>
        <input type="text" id="adGir" maxlength="30" placeholder="Adın" autocomplete="given-name" value="${esc(S.profil && S.profil.ad)}">
        <label class="alan">Hangi konular seni daha çok ilgilendiriyor?</label>
        <p class="aciklama" style="margin:0 0 8px">Günün ayeti ve hadisi bunlara göre seçilir. İstediğin kadar seç.</p>
        <div class="cipler sar" id="ilgiSec">${ILG.map(([k, ad]) => `<button type="button" class="cip ${ilgiler.includes(k) ? "secili" : ""}" data-act="ilgi" data-k="${k}" aria-pressed="${ilgiler.includes(k)}">${ad}</button>`).join("")}</div>
        <label class="alan">Günde kaç görev istersin?</label>
        <div class="sekmeler" id="hedefSec">${[[3, "Hafif · 3"], [5, "Orta · 5"], [7, "Yoğun · 7"]].map(([n, t]) => `<button type="button" class="${hedef() === n ? "secili" : ""}" data-act="hedef" data-n="${n}">${t}</button>`).join("")}</div>
        <button class="btn ana genis" style="margin-top:22px" type="submit">Başlayalım</button>
        <p class="kucuk-not">Bilgilerin yalnızca bu cihazda saklanır, hiçbir yere gönderilmez.</p>
      </form></div>`;
  };

  V.bugun = () => {
    const kayit = gunKaydi();
    const gorevler = gunGorevleri();
    const yapilan = gorevler.filter((g) => kayit.tamam.includes(g.id)).length;
    const oran = gorevler.length ? yapilan / gorevler.length : 0;
    const C = 2 * Math.PI * 50;
    const ay = gununAyeti(), hd = gununHadisi();
    const sd = siradakiDers();
    const ogr = S.harf.ogrenilen.length;
    const kissa = KS.find((k) => !S.okunan.hikaye.includes(k.id)) || KS[gunNo() % KS.length];
    const vakit = siradakiVakit();
    const halOneri = secHal ? oneriHtml() : "";
    return `
      <section class="bant">${desen()}
        <div>
          <h2>Selamün aleyküm, ${esc(S.profil.ad)}</h2>
          <p class="tarih">${esc(miladi())}<br><b>${esc(hicri())}</b></p>
        </div>
        <div class="halka" role="img" aria-label="Bugünkü görevler: ${yapilan} / ${gorevler.length}">
          <svg viewBox="0 0 118 118"><circle cx="59" cy="59" r="50" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="10"/>
          <circle cx="59" cy="59" r="50" fill="none" stroke="#f3d28a" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - oran)}"/></svg>
          <div class="ic"><b>${yapilan}/${gorevler.length}</b><span>görev</span></div>
        </div>
        <div class="bant-alt">
          <span class="rozet-kucuk">${seriSayi()} günlük seri</span>
          <span class="rozet-kucuk">Seviye ${seviye()} · ${S.xp} puan</span>
          ${vakit ? `<a class="rozet-kucuk" style="color:#fff;text-decoration:none" href="#namaz">${esc(vakit.ad)} ${esc(vakit.saat)}</a>` : ""}
        </div>
      </section>

      <section class="bolum">
        <h3>Bugün nasıl hissediyorsun?</h3>
        <div class="cipler">${HAL.map((h) => `<button class="cip ${secHal === h.id ? "secili" : ""}" data-act="hal" data-id="${h.id}">${h.ad}</button>`).join("")}</div>
        <div id="oneri">${halOneri}</div>
      </section>

      <section class="bolum">
        <div class="bolum-bas"><h3>Günün ayeti</h3><a href="#ayetler">Tümü</a></div>
        ${ayetKart(ay, true)}
      </section>

      <section class="bolum">
        <div class="bolum-bas"><h3>Bugünkü görevlerin</h3><span class="ref">${kayit.xp} puan</span></div>
        <div class="kart">${gorevler.map((g) => `
          <div class="gorev ${kayit.tamam.includes(g.id) ? "yapildi" : ""}" data-act="gorev" data-id="${g.id}" role="checkbox" aria-checked="${kayit.tamam.includes(g.id)}" tabindex="0">
            <span class="kutu">${ikon.tik}</span>
            <span class="g-ad">${esc(g.ad)}${g.oto ? '<span class="g-not">Uygulamada yapınca kendiliğinden işaretlenir</span>' : ""}</span>
            <span class="g-xp">+${g.xp}</span>
          </div>`).join("")}
        </div>
      </section>

      <section class="bolum">
        <div class="bolum-bas"><h3>Elif-Ba'ya devam</h3><a href="#elifba">Harfler</a></div>
        <a class="liste-oge" href="${sd ? "#ders-" + sd.id : "#elifba"}">
          <span class="no ar-no">${sd && sd.harfler ? A.harfler[sd.harfler[0]].h : "ب"}</span>
          <span class="govde"><b>${sd ? esc(sd.ad) : "Tüm dersler tamam!"}</b>
            <small>${ogr}/28 harf öğrenildi</small>
            <span class="ilerleme" style="display:block;margin-top:6px"><i style="width:${Math.round((Object.keys(S.harf.dersler).length / A.dersler.length) * 100)}%"></i></span></span>
        </a>
      </section>

      <section class="bolum">
        <div class="bolum-bas"><h3>Günün hadisi</h3><a href="#hadis">Tümü</a></div>
        ${hadisKart(hd, true)}
      </section>

      <section class="bolum">
        <div class="bolum-bas"><h3>Okuman için bir kıssa</h3><a href="#hikaye">Tümü</a></div>
        ${kissaKart(kissa)}
      </section>`;
  };

  const oneriHtml = () => {
    const hal = HAL.find((h) => h.id === secHal);
    if (!hal) return "";
    const r = rng(gunNo() * 7 + halSayac * 101 + hal.id.length);
    const ayetler = K.ayetler.filter((a) => a.k.some((t) => hal.k.includes(t)));
    const hadisler = H.filter((a) => a.k.some((t) => hal.k.includes(t)));
    const ay = ayetler[Math.floor(r() * ayetler.length)];
    const hd = hadisler[Math.floor(r() * hadisler.length)];
    return `<div class="oneri">${ay ? ayetKart(ay) : ""}${hd ? hadisKart(hd) : ""}
      <div class="satir"><button class="btn" data-act="halYenile">Başka bir öneri</button></div></div>`;
  };

  function ayetKart(a, gunluk = false) {
    return `<article class="kart ayet-kart ${okunusSinif()}">
      <div class="ayet-ust"><span class="ref">${esc(a.ref)}</span>
        <span class="satir" style="margin:0">
          <button class="btn ikon kucuk" data-act="tilavet" data-s="${a.s}" data-a="${a.a}" aria-label="Tilavet dinle">${ikon.oynat}</button>
          ${favBtn(a.id)}</span></div>
      <p class="ar">${a.ar}</p>
      <p class="okunus">${esc(a.ok)}</p>
      <p class="meal">${esc(a.tr)}</p>
      <details class="tefsir" data-gorev="ayet" data-id="${a.id}"><summary>Tefsir ve açıklama</summary><div class="serh"><p>${esc(a.tf)}</p></div></details>
      <div class="cipler" style="margin-top:8px;padding:0">${a.k.map((t) => `<span class="etiket">#${esc(etiketAd[t] || t)}</span>`).join(" ")}</div>
    </article>`;
  }
  function hadisKart(h) {
    const okundu = S.okunan.hadis.includes(h.id);
    return `<article class="kart hadis-kart ${okunusSinif()}">
      <div class="ayet-ust"><span class="ref">${esc(h.kaynak)}${okundu ? " · okundu" : ""}</span>
        <span class="satir" style="margin:0">
          <button class="btn ikon kucuk" data-act="soyle" data-t="${esc(h.ar)}" aria-label="Arapçasını dinle">${ikon.ses}</button>
          ${favBtn(h.id)}</span></div>
      <p class="ar" style="font-size:calc(25px * var(--ar-olcek))">${h.ar}</p>
      <p class="okunus">${esc(h.ok)}</p>
      <p class="meal"><b>${esc(h.tr)}</b></p>
      <details class="tefsir" data-gorev="hadis" data-id="${h.id}"><summary>Açıklama</summary><div class="serh"><p>${esc(h.s)}</p></div></details>
    </article>`;
  }
  function kissaKart(k) {
    const okundu = S.okunan.hikaye.includes(k.id);
    return `<a class="kissa-kart" href="#kissa-${k.id}"><div class="renk" style="background:${k.renk}"></div>
      <div class="ic"><span class="etiket">${esc(k.tur)}${okundu ? " · okundu" : ""}</span><b>${esc(k.baslik)}</b><p>${esc(k.ozet)}</p></div></a>`;
  }

  /* Elif-Ba */
  V.elifba = () => {
    const ogr = S.harf.ogrenilen;
    const biten = Object.keys(S.harf.dersler).length;
    return `
      <section class="bolum">
        <div class="kart">
          <h4>Arap harflerini adım adım öğren</h4>
          <p style="margin:0 0 10px">28 harf, harekeler ve okuma kuralları; 11 derste. Her dersin sonunda kısa bir alıştırma var. Arapça <b>sağdan sola</b> okunur.</p>
          <div class="ilerleme"><i style="width:${Math.round((biten / A.dersler.length) * 100)}%"></i></div>
          <p class="kucuk-not" style="margin:6px 0 0">${biten}/${A.dersler.length} ders · ${ogr.length}/28 harf</p>
        </div>
      </section>
      <section class="bolum"><h3>Dersler</h3>
        <div class="liste">${A.dersler.map((d, i) => {
          const tamam = S.harf.dersler[d.id];
          const hazir = dersHazirMi(i);
          return `<a class="liste-oge ${hazir ? "" : "kilit"}" href="#ders-${d.id}">
            <span class="no">${i + 1}</span>
            <span class="govde"><b>${esc(d.ad)}</b><small>${d.harfler ? d.harfler.map((x) => A.harfler[x].h).join(" ") : esc(d.not.split(".")[0])}</small></span>
            <span class="durum">${tamam ? "%" + tamam : hazir ? "Başla" : "Sırada"}</span></a>`;
        }).join("")}</div>
      </section>
      <section class="bolum"><h3>Harf tablosu</h3>
        <p class="aciklama">Bir harfe dokun: şekillerini, okunuşunu ve örnek kelimesini gör.</p>
        <div class="harf-izgara">${A.harfler.map((L, i) => `<button class="harf ${ogr.includes(i) ? "ogrenildi" : ""}" data-act="harf" data-i="${i}"><span class="g">${L.h}</span><span class="n">${L.ad}</span></button>`).join("")}</div>
      </section>
      <section class="bolum"><h3>Benzer harfler</h3>
        <p class="aciklama">Bu harflerin gövdesi aynıdır; onları noktalarından tanırsın.</p>
        <div class="kart"><div class="cipler sar" style="direction:rtl">${A.aileler.map((a) => `<span class="cip" style="font-family:var(--ar);font-size:28px;line-height:1.3;cursor:default">${a.join(" ")}</span>`).join("")}</div></div>
      </section>`;
  };

  const harfSheet = (i) => {
    const L = A.harfler[i];
    const f = formlar(L);
    const ogrendi = S.harf.ogrenilen.includes(i);
    return `<p class="buyuk-harf">${L.h}</p>
      <h3 style="text-align:center;margin:0;font-size:28px">${L.ad}</h3>
      <p style="text-align:center;margin:4px 0 12px" class="okunus">${L.u} · ${L.e} · ${L.o}</p>
      <div class="satir" style="justify-content:center;margin-top:0"><button class="btn" data-act="soyle" data-t="${L.h}">${ikon.ses} Dinle</button>
        <button class="btn ${ogrendi ? "tamam" : "tur"}" data-act="harfOgren" data-i="${i}">${ogrendi ? "Öğrendim ✓" : "Öğrendim"}</button></div>
      <h4 style="margin:18px 0 4px">Nasıl söylenir?</h4><p style="margin:0">${esc(L.t)}</p>
      <h4 style="margin:18px 0 4px">Kelimedeki şekilleri</h4>
      <div class="formlar">${["Tek başına", "Başta", "Ortada", "Sonda"].map((t, k) => `<div><span class="g">${f[k]}</span><small>${t}</small></div>`).join("")}</div>
      <h4 style="margin:18px 0 4px">Harekelerle</h4>
      <div class="hece-izgara">${heceUret.hareke(L).map((h) => `<button class="hece" data-act="soyle" data-t="${h.ar}"><span class="g">${h.ar}</span><small>${h.ok}</small></button>`).join("")}</div>
      <h4 style="margin:18px 0 4px">Örnek kelime</h4>
      <div class="kart kelime"><p class="ar">${L.ok[0]}</p><div><span class="cevap">${esc(L.ok[1])}</span><br><small class="ref">${esc(L.ok[2])}</small></div>
        <button class="btn ikon" data-act="soyle" data-t="${L.ok[0]}" aria-label="Dinle">${ikon.ses}</button></div>
      <div class="satir"><button class="btn" data-act="harf" data-i="${(i + 27) % 28}">← Önceki</button><span style="flex:1"></span><button class="btn" data-act="harf" data-i="${(i + 1) % 28}">Sonraki →</button></div>`;
  };

  let secHarf = 1;
  V.ders = (id) => {
    const i = A.dersler.findIndex((d) => d.id === id);
    const d = A.dersler[i];
    if (!d) return V.elifba();
    if (sinav && sinav.ders.id === id) return sinavHtml();
    let icerik = "";
    if (d.konu === "harf") {
      icerik = `<div class="harf-izgara">${d.harfler.map((x) => { const L = A.harfler[x]; return `<button class="harf ${S.harf.ogrenilen.includes(x) ? "ogrenildi" : ""}" data-act="harf" data-i="${x}"><span class="g">${L.h}</span><span class="n">${L.ad}</span></button>`; }).join("")}</div>
        <p class="kucuk-not">Her harfe dokunup inceledikten sonra alıştırmaya geç.</p>`;
    } else if (d.konu === "bitisme") {
      icerik = `<div class="kart" style="margin-bottom:12px"><p class="ar orta" style="margin:0">كَتَبَ = ك + ت + ب</p><p style="text-align:center;margin:0" class="okunus">ke-te-be (yazdı): üç harf birleşince şekil değiştirir</p></div>
        <div class="tablo-sar"><table><thead><tr><th>Harf</th><th style="text-align:center">Sonda</th><th style="text-align:center">Ortada</th><th style="text-align:center">Başta</th><th style="text-align:center">Tek</th></tr></thead><tbody>
        ${A.harfler.map((L) => { const f = formlar(L); return `<tr><td>${L.ad}${L.b ? '<br><small class="ref">sola bitişmez</small>' : ""}</td>${[3, 2, 1, 0].map((k) => `<td class="ar orta" style="font-size:30px;line-height:1.5">${f[k]}</td>`).join("")}</tr>`; }).join("")}
        </tbody></table></div>`;
    } else if (d.konu === "hareke") {
      const L = A.harfler[secHarf];
      icerik = `<p class="aciklama">Bir harf seç, hecelere dokunarak dinle.</p>
        <div class="cipler" style="direction:rtl">${A.harfler.map((x, k) => `<button class="cip ${k === secHarf ? "secili" : ""}" style="font-family:var(--ar);font-size:24px;line-height:1" data-act="secHarf" data-i="${k}">${x.h}</button>`).join("")}</div>
        <div class="hece-izgara">${heceUret.hareke(L).map((h) => `<button class="hece" data-act="soyle" data-t="${h.ar}"><span class="g">${h.ar}</span><small>${h.ok}</small><small style="color:var(--soluk);font-weight:500">${h.tur}</small></button>`).join("")}</div>`;
    } else if (d.konu === "okuma") {
      icerik = `<div class="liste">${A.kelimeler.map((w) => `<div class="kart kelime" style="margin:0"><p class="ar">${w[0]}</p>
        <details><summary class="btn kucuk">Okunuşu</summary><p style="margin:6px 0 0"><span class="cevap">${esc(w[1])}</span> · ${esc(w[2])}</p></details>
        <button class="btn ikon" data-act="soyle" data-t="${w[0]}" aria-label="Dinle">${ikon.ses}</button></div>`).join("")}</div>`;
    } else {
      const ornek = [1, 2, 4, 9, 12, 13, 17, 20, 21, 23, 24].map((k) => A.harfler[k]).flatMap((L) => heceUret[d.konu](L));
      icerik = `<div class="hece-izgara">${ornek.slice(0, 18).map((h) => `<button class="hece" data-act="soyle" data-t="${h.ar}"><span class="g">${h.ar}</span><small>${h.ok}</small></button>`).join("")}</div>`;
    }
    const sonraki = A.dersler[i + 1];
    return `<section class="bolum">
        <p class="etiket">Ders ${i + 1} / ${A.dersler.length}${S.harf.dersler[id] ? " · en iyi sonucun %" + S.harf.dersler[id] : ""}</p>
        <div class="kart"><p class="ders-not" style="margin:0">${esc(d.not)}</p></div>
      </section>
      <section class="bolum">${icerik}</section>
      <section class="bolum"><button class="btn ana genis" data-act="sinavBasla" data-id="${id}">Alıştırmaya başla</button>
        ${sonraki ? `<a class="btn genis" style="margin-top:10px" href="#ders-${sonraki.id}">Sonraki ders: ${esc(sonraki.ad)}</a>` : ""}</section>`;
  };

  const sinavHtml = () => {
    const s = sinav;
    if (s.i >= s.sorular.length) {
      const yuzde = Math.round((s.puan / s.sorular.length) * 100);
      const gecti = yuzde >= 70;
      return `<section class="bolum sinav">
        <p class="sonuc-buyuk">%${yuzde}</p>
        <p class="soru-yazi">${gecti ? "Maşallah, dersi tamamladın!" : "Biraz daha tekrar edelim"}</p>
        <p>${s.puan} / ${s.sorular.length} doğru. ${gecti ? "Bir sonraki derse geçebilirsin." : "Geçmek için %70 gerekiyor. Zorlanarak öğrenene iki kat sevap vardır; devam et."}</p>
        <div class="satir" style="justify-content:center">
          <button class="btn" data-act="sinavBasla" data-id="${s.ders.id}">Tekrar dene</button>
          <button class="btn ana" data-act="sinavKapat">Derse dön</button></div></section>`;
    }
    const q = s.sorular[s.i];
    return `<div class="sinav-ust"><span>Soru ${s.i + 1} / ${s.sorular.length}</span><span>${s.puan} doğru</span></div>
      <div class="ilerleme" style="margin-top:6px"><i style="width:${(s.i / s.sorular.length) * 100}%"></i></div>
      <section class="bolum sinav">
        ${q.ar ? `<p class="soru-ar" style="${q.kucukAr ? "font-size:56px" : ""}">${q.ar}</p>
          <button class="btn kucuk" data-act="soyle" data-t="${q.ar.replace(/‍/g, "")}">${ikon.ses} Dinle</button>` : ""}
        <p class="soru-yazi">${esc(q.ust)}</p>
        <div class="secenekler">${q.sec.map((o, k) => {
          let cls = "";
          if (s.cevap !== null) { if (o.t === q.dogru.t) cls = "dogru"; else if (k === s.cevap) cls = "yanlis"; }
          return `<button class="secenek ${q.arSec ? "ar-sec" : ""} ${cls}" data-act="cevap" data-k="${k}" ${s.cevap !== null ? "disabled" : ""}>${esc(o.t)}</button>`;
        }).join("")}</div>
        ${s.cevap !== null ? `<button class="btn ana genis" style="margin-top:16px" data-act="sonrakiSoru">${s.i + 1 < s.sorular.length ? "Devam" : "Sonucu gör"}</button>` : ""}
      </section>`;
  };

  /* Kur'an */
  V.kuran = () => `
    <div class="sekmeler"><a href="#kuran" class="secili">Sureler</a><a href="#ayetler">Seçme ayetler</a></div>
    <p class="aciklama" style="margin-top:10px">Namazda en çok okunan kısa sureler: Arapçası, okunuşu, meali ve tefsiri.</p>
    <div class="liste">${K.sureler.map((s) => `<a class="liste-oge" href="#sure-${s.no}">
      <span class="no">${s.tekAyet ? "255" : s.no}</span>
      <span class="govde"><b>${esc(s.ad)}</b><small>${esc(s.anlam)} · ${s.ayetler.length === 1 ? "tek ayet" : s.ayetler.length + " ayet"} · ${esc(s.yer)}</small></span>
      <span class="durum">${S.okunan.sure.includes(s.no) ? "Okundu" : ""}</span></a>`).join("")}</div>
    <p class="kucuk-not" style="margin-top:16px">Tilavet: Mişârî Râşid el-Afâsî (everyayah.com), internet gerekir. Mealin tamamı için kuran.diyanet.gov.tr adresini kullanabilirsin.</p>`;

  V.sure = (no) => {
    const s = K.sureler.find((x) => String(x.no) === String(no));
    if (!s) return V.kuran();
    const sNo = s.tekAyet ? 2 : s.no;
    const ayetNo = (i) => (s.tekAyet ? s.ayetNo : i + 1);
    const liste = s.ayetler.map((_, i) => [sNo, ayetNo(i)]);
    return `<div class="sure-bas">${desen("rgba(255,255,255,.12)")}<h2>${esc(s.ad)} Suresi</h2><p>${esc(s.anlam)} · ${esc(s.yer)}'de indi</p></div>
      <div class="kart"><p style="margin:0">${esc(s.giris)}</p></div>
      <div class="cipler" style="margin-top:12px">
        <button class="cip ${S.ayar.okunus ? "secili" : ""}" data-act="ayar" data-k="okunus">Okunuş</button>
        <button class="cip ${S.ayar.meal ? "secili" : ""}" data-act="ayar" data-k="meal">Meal</button>
        <button class="cip" data-act="tilavetHepsi" data-liste='${JSON.stringify(liste)}'>Tümünü dinle</button>
        <button class="cip" data-act="tilavetDur">Durdur</button>
      </div>
      <section class="kart ${okunusSinif()}" style="margin-top:6px">
        ${s.besmeleAyet || s.tekAyet ? (s.tekAyet ? '<p class="besmele">أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</p>' : "") : '<p class="besmele">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>'}
        ${s.ayetler.map((a, i) => `<div class="ayet" id="ay-${sNo}-${ayetNo(i)}">
          <div class="ayet-ust"><span class="ayet-no">${ayetNo(i)}</span>
            <button class="btn ikon kucuk" data-act="tilavet" data-s="${sNo}" data-a="${ayetNo(i)}" aria-label="${ayetNo(i)}. ayeti dinle">${ikon.oynat}</button></div>
          <p class="ar">${a[0]}</p><p class="okunus">${esc(a[1])}</p><p class="meal">${esc(a[2])}</p></div>`).join("")}
      </section>
      <section class="bolum"><h3>Tefsir</h3>
        <div class="kart serh" style="background:var(--kart)">${s.tefsir.map((p) => `<p>${esc(p)}</p>`).join("")}</div></section>
      <section class="bolum"><button class="btn ${S.okunan.sure.includes(s.no) ? "tamam" : "ana"} genis" data-act="sureOkudum" data-no="${s.no}">${S.okunan.sure.includes(s.no) ? "Okudum ✓" : "Okudum"}</button></section>`;
  };

  let ayetFiltre = "tumu";
  V.ayetler = () => {
    const liste = ayetFiltre === "tumu" ? K.ayetler : K.ayetler.filter((a) => a.k.includes(ayetFiltre));
    return `<div class="sekmeler"><a href="#kuran">Sureler</a><a href="#ayetler" class="secili">Seçme ayetler</a></div>
      <div class="cipler" style="margin-top:10px"><button class="cip ${ayetFiltre === "tumu" ? "secili" : ""}" data-act="ayetFiltre" data-k="tumu">Tümü (${K.ayetler.length})</button>
        ${ILG.filter(([k]) => K.ayetler.some((a) => a.k.includes(k))).map(([k, ad]) => `<button class="cip ${ayetFiltre === k ? "secili" : ""}" data-act="ayetFiltre" data-k="${k}">${ad}</button>`).join("")}</div>
      <div>${liste.map((a) => ayetKart(a)).join("")}</div>`;
  };

  /* Hadis */
  let hadisFiltre = "tumu", hadisAra = "";
  const kucult = (s) => s.toLocaleLowerCase("tr-TR");
  V.hadis = () => {
    const q = kucult(hadisAra.trim());
    const liste = H.filter((h) => (hadisFiltre === "tumu" || h.k.includes(hadisFiltre)) && (!q || kucult(h.tr + " " + h.s + " " + h.ok).includes(q)));
    return `<section class="bolum" style="margin-top:16px">
        <input type="search" id="hadisAra" placeholder="Hadislerde ara: sabır, anne, gülümseme…" value="${esc(hadisAra)}" aria-label="Hadislerde ara">
        <div class="cipler" style="margin-top:10px"><button class="cip ${hadisFiltre === "tumu" ? "secili" : ""}" data-act="hadisFiltre" data-k="tumu">Tümü</button>
          ${ILG.filter(([k]) => H.some((h) => h.k.includes(k))).map(([k, ad]) => `<button class="cip ${hadisFiltre === k ? "secili" : ""}" data-act="hadisFiltre" data-k="${k}">${ad}</button>`).join("")}</div>
        <p class="kucuk-not">${S.okunan.hadis.length}/${H.length} hadisin açıklamasını okudun.</p>
      </section>
      <div id="hadisListe">${liste.length ? liste.map((h) => hadisKart(h)).join("") : '<p class="bos">Bu aramaya uygun hadis bulunamadı.</p>'}</div>`;
  };

  /* Kıssalar */
  let kissaFiltre = "tumu";
  V.hikaye = () => {
    const turler = [...new Set(KS.map((k) => k.tur))];
    const liste = kissaFiltre === "tumu" ? KS : KS.filter((k) => k.tur === kissaFiltre);
    return `<section class="bolum" style="margin-top:16px">
        <p class="aciklama" style="margin:0 0 10px">Peygamberlerin ve sahabenin hayatından, Kur'an ve sahih kaynaklara dayanan hikâyeler. ${S.okunan.hikaye.length}/${KS.length} okundu.</p>
        <div class="cipler"><button class="cip ${kissaFiltre === "tumu" ? "secili" : ""}" data-act="kissaFiltre" data-k="tumu">Tümü</button>
          ${turler.map((t) => `<button class="cip ${kissaFiltre === t ? "secili" : ""}" data-act="kissaFiltre" data-k="${t}">${t}</button>`).join("")}</div></section>
      <div class="kissa-izgara">${liste.map(kissaKart).join("")}</div>`;
  };
  V.kissa = (id) => {
    const i = KS.findIndex((k) => k.id === id);
    const k = KS[i];
    if (!k) return V.hikaye();
    const okundu = S.okunan.hikaye.includes(k.id);
    const sonraki = KS[(i + 1) % KS.length];
    return `<header class="kissa-bas" style="background:${k.renk}">${desen("rgba(255,255,255,.12)")}
        <span class="rozet-kucuk">${esc(k.tur)}</span><h2>${esc(k.baslik)}</h2><p>${esc(k.ozet)}</p></header>
      <article class="bolum kissa-metin">${k.metin.map((p) => `<p>${esc(p)}</p>`).join("")}</article>
      <section class="kart"><h4>Kaynak ayetler</h4><p style="margin:0">${esc(k.ayetler)}</p></section>
      <section class="bolum"><h3>Bu kıssadan dersler</h3><div class="kart"><ul class="dersler">${k.dersler.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div></section>
      <section class="bolum"><label class="alan" for="not-${k.id}" style="margin-top:0">Kendi notun</label>
        <textarea id="not-${k.id}" data-not="${k.id}" placeholder="Bu kıssa sana ne düşündürdü?">${esc(S.notlar[k.id] || "")}</textarea></section>
      <section class="bolum">
        <div class="satir"><button class="btn ${okundu ? "tamam" : "ana"}" style="flex:1" data-act="kissaOkudum" data-id="${k.id}">${okundu ? "Okudum ✓" : "Okudum"}</button>${favBtn(k.id)}</div>
        <a class="btn genis" style="margin-top:10px" href="#kissa-${sonraki.id}">Sonraki: ${esc(sonraki.baslik)}</a></section>`;
  };

  /* Daha menüsü */
  V.daha = () => `<div class="menu-izgara">
      ${[["dua", "دُعَاء", "Dualar", "Namaz duaları ve günlük dualar"], ["tesbih", "سُبْحَانَ اللَّه", "Tesbih", "Zikir sayacı"],
        ["ilmihal", "عِلْم", "Temel bilgiler", "İman, İslam, abdest, namaz"], ["namaz", "صَلَاة", "Namaz vakitleri", "Şehrine göre vakitler"],
        ["ayetler", "آيَات", "Seçme ayetler", "Konulara göre ayetler"], ["favori", "مَحْبُوب", "Favorilerim", "Kaydettiklerin ve notların"],
        ["profil", "نُور", "Profil ve ilerleme", "Puan, seri, rozetler, ayarlar"]]
        .map(([h, ar, b, s]) => `<a class="menu-oge" href="#${h}"><span class="ust-ar">${ar}</span><b>${b}</b><small>${s}</small></a>`).join("")}
    </div>`;

  /* Dualar */
  V.dua = () => {
    const gruplar = [...new Set(D.map((d) => d.grup))];
    return `<div class="sekmeler"><a href="#dua" class="secili">Dualar</a><a href="#tesbih">Tesbih</a></div>
      <div class="cipler" style="margin-top:10px">
        <button class="cip ${S.ayar.okunus ? "secili" : ""}" data-act="ayar" data-k="okunus">Okunuş</button>
        <button class="cip ${S.ayar.meal ? "secili" : ""}" data-act="ayar" data-k="meal">Anlamı</button></div>
      ${gruplar.map((g) => `<section class="bolum"><h3>${esc(g)}</h3>${D.filter((d) => d.grup === g).map((d) => `
        <article class="kart ${okunusSinif()}">
          <div class="ayet-ust"><h4 style="margin:0">${esc(d.ad)}</h4><span class="satir" style="margin:0">
            <button class="btn ikon kucuk" data-act="soyle" data-t="${esc(d.ar)}" aria-label="Dinle">${ikon.ses}</button>${favBtn(d.id)}</span></div>
          <p class="ref" style="margin:4px 0 0">${esc(d.ne)}</p>
          <p class="ar">${d.ar}</p><p class="okunus">${esc(d.ok)}</p><p class="meal">${esc(d.tr)}</p>
          <div class="satir"><button class="btn kucuk ${S.okunan.dua.includes(d.id) ? "tamam" : ""}" data-act="duaTekrar" data-id="${d.id}">${S.okunan.dua.includes(d.id) ? "Ezberliyorum ✓" : "Bugün tekrar ettim"}</button></div>
        </article>`).join("")}</section>`).join("")}`;
  };

  /* Tesbih */
  V.tesbih = () => {
    const z = Z[S.zikir.i] || Z[0];
    const C = 2 * Math.PI * 48;
    const oran = Math.min(1, S.zikir.sayi / z.hedef);
    return `<div class="sekmeler"><a href="#dua">Dualar</a><a href="#tesbih" class="secili">Tesbih</a></div>
      <div class="cipler" style="margin-top:12px">${Z.map((x, i) => `<button class="cip ${i === S.zikir.i ? "secili" : ""}" data-act="zikirSec" data-i="${i}">${x.ad}</button>`).join("")}</div>
      <p class="ar orta" style="margin:8px 0 0">${z.ar}</p>
      <p style="text-align:center;margin:0" class="ref">${esc(z.tr)}</p>
      <button class="tesbih" data-act="tesbihCek" aria-label="Tesbih çek, şu an ${S.zikir.sayi}">
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="3"/>
          <circle id="tesbihHalka" cx="50" cy="50" r="48" fill="none" stroke="#f3d28a" stroke-width="3" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - oran)}"/></svg>
        <span><span class="sayi" id="tesbihSayi">${S.zikir.sayi}</span><br><span class="hedef">hedef ${z.hedef}</span></span>
      </button>
      <p style="text-align:center" class="kucuk-not">Dokunarak say. Hedefe ulaşınca telefon titrer.</p>
      <div class="satir" style="justify-content:center"><button class="btn" data-act="tesbihSifirla">Sıfırla</button></div>
      <div class="kart" style="margin-top:16px"><h4>Namaz sonrası tesbihat</h4>
        <p style="margin:0">Hz. Peygamber, her namazdan sonra 33 kez Sübhânallâh, 33 kez Elhamdülillâh, 33 kez Allâhü ekber denmesini ve yüzü "Lâ ilâhe illallâhu vahdehû lâ şerîke leh, lehül-mülkü ve lehül-hamdü ve hüve alâ külli şey'in kadîr" ile tamamlanmasını öğütlemiştir (Müslim).</p>
        <p class="ref" style="margin:8px 0 0">Toplam zikrin: ${S.zikir.toplam}</p></div>`;
  };

  /* İlmihal */
  V.ilmihal = () => `<p class="aciklama" style="margin-top:16px">Yeni başlayan biri için temel bilgiler. İbadetle ilgili ayrıntılar Hanefî mezhebine göredir.</p>
    ${IL.map((b) => `<section class="bolum"><h3>${esc(b.baslik)}</h3><div class="kart">
      ${b.tip === "liste" ? `<ul class="duz">${b.ogeler.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
      ${b.tip === "adim" ? `<ol class="adimlar">${b.ogeler.map((o) => `<li>${esc(o)}</li>`).join("")}</ol>` : ""}
      ${b.tip === "tablo" ? `<div class="tablo-sar"><table><tbody>${b.ogeler.map((r) => `<tr>${r.map((c, j) => (/[؀-ۿ]/.test(c) ? `<td><p class="ar">${c}</p></td>` : `<td class="${j === r.length - 1 && /^\d+$/.test(c) ? "sayi" : ""}">${j === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
      <p class="kucuk-not" style="margin:10px 0 0">${esc(b.not)}</p></div></section>`).join("")}`;

  /* Namaz vakitleri */
  const VAKIT_ADLARI = [["Fajr", "İmsak"], ["Sunrise", "Güneş"], ["Dhuhr", "Öğle"], ["Asr", "İkindi"], ["Maghrib", "Akşam"], ["Isha", "Yatsı"]];
  function siradakiVakit() {
    const v = S.namaz.veri;
    if (!v || v.tarih !== bugun()) return null;
    const simdi = new Date();
    const dk = simdi.getHours() * 60 + simdi.getMinutes();
    for (const [k, ad] of VAKIT_ADLARI) {
      const [s, d] = (v.t[k] || "").split(":").map(Number);
      if (s * 60 + d > dk) return { ad, saat: v.t[k], dk: s * 60 + d };
    }
    return null;
  }
  let namazDurum = "";
  V.namaz = () => {
    const v = S.namaz.veri;
    const guncel = v && v.tarih === bugun();
    const sv = guncel ? siradakiVakit() : null;
    return `<section class="bolum">
      ${guncel ? `<div class="kart" style="text-align:center">
          <p class="ref" style="margin:0">${esc(v.yer)} · ${esc(miladi())}</p>
          ${sv ? `<p style="margin:8px 0 0;font-weight:700">${esc(sv.ad)} vaktine kalan</p><p class="geri-sayim" id="geriSayim">--:--:--</p>` : `<p style="margin:8px 0 0;font-weight:700">Bugünün vakitleri tamamlandı</p>`}
          <div class="vakitler" style="text-align:left;margin-top:8px">${VAKIT_ADLARI.map(([k, ad]) => `<div class="vakit ${sv && sv.ad === ad ? "siradaki" : ""}"><span>${ad}</span><b>${esc(v.t[k])}</b></div>`).join("")}</div>
        </div>` : `<div class="kart"><h4>Şehrini seç</h4><p style="margin:0">Vakitler Diyanet İşleri Başkanlığı hesaplama yöntemine göre aladhan.com servisinden alınır (internet gerekir).</p></div>`}
      <form id="namazForm" class="kart" style="margin-top:12px">
        <label class="alan" for="sehirGir" style="margin-top:0">Şehir</label>
        <input type="text" id="sehirGir" value="${esc(S.namaz.sehir)}" autocomplete="address-level2">
        <label class="alan" for="ulkeGir">Ülke (İngilizce)</label>
        <input type="text" id="ulkeGir" value="${esc(S.namaz.ulke)}" autocomplete="country-name">
        <div class="satir"><button class="btn ana" type="submit">Vakitleri getir</button><button class="btn" type="button" data-act="konum">Konumumu kullan</button></div>
        <p class="kucuk-not" id="namazDurum">${esc(namazDurum)}</p>
      </form></section>`;
  };
  const vakitGetir = async (url, yer) => {
    namazDurum = "Yükleniyor…"; const el = $("#namazDurum"); if (el) el.textContent = namazDurum;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      const t = {};
      for (const [k] of VAKIT_ADLARI) t[k] = String(j.data.timings[k]).slice(0, 5);
      S.namaz.veri = { tarih: bugun(), yer, t };
      namazDurum = ""; kaydet(); ciz();
    } catch (e) {
      namazDurum = "Vakitler alınamadı. İnternet bağlantını ve şehir adını kontrol et. (Uygulama bir önizleme penceresinde açıksa bu özellik çalışmayabilir.)";
      const el2 = $("#namazDurum"); if (el2) el2.textContent = namazDurum;
    }
  };
  const gunStr = () => { const d = new Date(); return `${ikiHane(d.getDate())}-${ikiHane(d.getMonth() + 1)}-${d.getFullYear()}`; };
  let sayacZaman = null;
  const sayacBaslat = () => {
    clearInterval(sayacZaman);
    const el = $("#geriSayim");
    if (!el) return;
    const tik = () => {
      const sv = siradakiVakit();
      if (!sv) { clearInterval(sayacZaman); ciz(); return; }
      const n = new Date();
      let kalan = sv.dk * 60 - (n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds());
      if (kalan < 0) kalan = 0;
      el.textContent = `${ikiHane(Math.floor(kalan / 3600))}:${ikiHane(Math.floor((kalan % 3600) / 60))}:${ikiHane(kalan % 60)}`;
      if (kalan === 0) { clearInterval(sayacZaman); setTimeout(ciz, 1500); }
    };
    tik(); sayacZaman = setInterval(tik, 1000);
  };

  /* Favoriler */
  V.favori = () => {
    if (!S.fav.length) return `<p class="bos">Henüz favorin yok. Ayet, hadis, dua ve kıssalardaki kalp düğmesine dokunarak buraya ekleyebilirsin.</p>`;
    const parcalar = S.fav.map((id) => {
      const a = K.ayetler.find((x) => x.id === id); if (a) return ayetKart(a);
      const h = H.find((x) => x.id === id); if (h) return hadisKart(h);
      const k = KS.find((x) => x.id === id); if (k) return `<div style="margin-top:12px">${kissaKart(k)}</div>`;
      const d = D.find((x) => x.id === id);
      if (d) return `<article class="kart ${okunusSinif()}"><div class="ayet-ust"><h4 style="margin:0">${esc(d.ad)}</h4>${favBtn(d.id)}</div><p class="ar">${d.ar}</p><p class="okunus">${esc(d.ok)}</p><p class="meal">${esc(d.tr)}</p></article>`;
      return "";
    });
    const notlar = Object.entries(S.notlar).filter(([, v]) => v && v.trim());
    return `<section class="bolum">${parcalar.join("")}</section>
      ${notlar.length ? `<section class="bolum"><h3>Notların</h3>${notlar.map(([id, v]) => { const k = KS.find((x) => x.id === id); return `<a class="kart" style="display:block;text-decoration:none;color:inherit" href="#kissa-${id}"><b>${esc(k ? k.baslik : id)}</b><p style="margin:4px 0 0;white-space:pre-line">${esc(v)}</p></a>`; }).join("")}</section>` : ""}`;
  };

  /* Profil */
  let kurulumOlayi = null, silOnay = false;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); kurulumOlayi = e; });
  const ROZETLER = [
    ["İlk adım", "İlk puanını kazan", () => S.xp > 0],
    ["Harf dostu", "7 harf öğren", () => S.harf.ogrenilen.length >= 7],
    ["Alfabe tamam", "28 harfin hepsi", () => S.harf.ogrenilen.length >= 28],
    ["Elif-Ba mezunu", "11 dersi bitir", () => Object.keys(S.harf.dersler).length >= A.dersler.length],
    ["Hadis talebesi", "10 hadis oku", () => S.okunan.hadis.length >= 10],
    ["Kıssa sever", "5 kıssa oku", () => S.okunan.hikaye.length >= 5],
    ["Sure okuyucu", "5 sure oku", () => S.okunan.sure.length >= 5],
    ["Haftalık seri", "7 gün üst üste", () => S.seri.enUzun >= 7],
    ["Zâkir", "1000 tesbih", () => S.zikir.toplam >= 1000],
    ["Aylık seri", "30 gün üst üste", () => S.seri.enUzun >= 30]
  ];
  V.profil = () => {
    const p = S.profil;
    return `<section class="bolum">
      <div class="istat">
        <div><b>${S.xp}</b><span>puan · seviye ${seviye()}</span></div>
        <div><b>${seriSayi()}</b><span>günlük seri (en uzun ${S.seri.enUzun})</span></div>
        <div><b>${S.harf.ogrenilen.length}/28</b><span>harf</span></div>
        <div><b>${Object.keys(S.harf.dersler).length}/${A.dersler.length}</b><span>Elif-Ba dersi</span></div>
        <div><b>${S.okunan.hadis.length}</b><span>hadis</span></div>
        <div><b>${S.okunan.hikaye.length}</b><span>kıssa</span></div>
      </div></section>
      <section class="bolum"><h3>Rozetler</h3><div class="rozetler">${ROZETLER.map(([ad, ac, f]) => `<div class="rozet ${f() ? "kazanildi" : ""}" style="color:${f() ? "var(--altin)" : ""}">${ikon.yildiz}<b style="color:var(--ink)">${ad}</b><small style="color:var(--soluk)">${ac}</small></div>`).join("")}</div></section>
      <section class="bolum"><h3>Kişisel ayarlar</h3><div class="kart">
        <label class="alan" for="profAd" style="margin-top:0">Adın</label>
        <input type="text" id="profAd" maxlength="30" value="${esc(p.ad)}">
        <label class="alan">İlgi alanların</label>
        <div class="cipler sar">${ILG.map(([k, ad]) => `<button class="cip ${p.ilgiler.includes(k) ? "secili" : ""}" data-act="ilgi" data-k="${k}" aria-pressed="${p.ilgiler.includes(k)}">${ad}</button>`).join("")}</div>
        <label class="alan">Günlük görev sayısı</label>
        <div class="sekmeler" style="margin-top:0">${[[3, "Hafif · 3"], [5, "Orta · 5"], [7, "Yoğun · 7"]].map(([n, t]) => `<button class="${hedef() === n ? "secili" : ""}" data-act="hedef" data-n="${n}">${t}</button>`).join("")}</div>
        <label class="alan" for="olcek">Arapça yazı boyutu</label>
        <input type="range" id="olcek" min="0.8" max="1.6" step="0.1" value="${S.ayar.olcek}">
        <p class="ar orta" style="margin:0">بِسْمِ اللَّهِ</p>
        <label class="anahtar"><span>Okunuşları göster</span><input type="checkbox" data-ayar="okunus" ${S.ayar.okunus ? "checked" : ""}></label>
        <label class="anahtar"><span>Mealleri göster</span><input type="checkbox" data-ayar="meal" ${S.ayar.meal ? "checked" : ""}></label>
      </div></section>
      ${android ? "" : `<section class="bolum"><h3>Telefona kur</h3><div class="kart">
        ${kurulumOlayi ? `<button class="btn ana genis" data-act="kur">Uygulamayı ana ekrana ekle</button>` : ""}
        <p style="margin:${kurulumOlayi ? "10px" : "0"} 0 0"><b>Android (Chrome):</b> sağ üstteki ⋮ menüsü → "Ana ekrana ekle" ya da "Uygulamayı yükle".<br><b>iPhone (Safari):</b> Paylaş düğmesi → "Ana Ekrana Ekle".</p>
        <p class="kucuk-not">Kurulduktan sonra internet olmadan da açılır (tilavet ve namaz vakitleri hariç).</p></div></section>`}
      <section class="bolum"><h3>Yedek</h3><div class="kart">
        <p style="margin:0">İlerlemeni başka bir cihaza taşımak için yedeği kopyala, diğer cihazda buraya yapıştır.</p>
        <div class="satir"><button class="btn" data-act="yedekKopyala">Yedeği kopyala</button></div>
        <textarea id="yedekGir" placeholder="Yedek metnini buraya yapıştır" style="margin-top:10px"></textarea>
        <div class="satir"><button class="btn" data-act="yedekYukle">Yedekten geri yükle</button>
          <button class="btn" style="color:var(--kirmizi)" data-act="sil">${silOnay ? "Emin misin? Tekrar dokun" : "Tüm verileri sil"}</button></div>
      </div></section>
      <section class="bolum"><h3>Kaynaklar ve not</h3><div class="kart"><p style="margin:0">Mealler sade Türkçe ile anlamı aktarmak için yazılmıştır. Tefsir notları klasik tefsirlerdeki yaygın açıklamaların kısa özetleridir. Hadisler Buhârî, Müslim, Tirmizî, Ebû Dâvûd gibi temel kaynaklardan seçilmiştir. Daha ayrıntılı bilgi ve dinî sorular için Diyanet İşleri Başkanlığı'nın kaynaklarına (kuran.diyanet.gov.tr, hadislerleislam.diyanet.gov.tr) ve ALO 190 Diyanet hattına başvurabilirsin.</p></div></section>`;
  };

  /* ---------- Yönlendirme ---------- */
  const BASLIK = { bugun: "Nur Rehberim", elifba: "Elif-Ba", ders: "Elif-Ba", kuran: "Kur'an-ı Kerim", sure: "Kur'an-ı Kerim", ayetler: "Seçme ayetler", hadis: "Hadis-i şerifler",
    hikaye: "Kıssalar", kissa: "Kıssalar", daha: "Daha fazlası", dua: "Dualar", tesbih: "Tesbih", ilmihal: "Temel bilgiler", namaz: "Namaz vakitleri", favori: "Favorilerim", profil: "Profil ve ilerleme" };
  const UST = { ders: "elifba", sure: "kuran", ayetler: "kuran", kissa: "hikaye", dua: "daha", tesbih: "daha", ilmihal: "daha", namaz: "daha", favori: "daha", profil: "daha" };
  const SEKME = { ders: "elifba", sure: "kuran", ayetler: "kuran", kissa: "hikaye", dua: "daha", tesbih: "daha", ilmihal: "daha", namaz: "daha", favori: "daha", profil: "daha" };
  let rota = { ad: "bugun", arg: null };
  const rotaOku = () => {
    const h = decodeURIComponent(location.hash.slice(1)) || "bugun";
    const i = h.indexOf("-");
    const ad = i < 0 ? h : h.slice(0, i);
    return { ad: V[ad] && ad !== "karsilama" ? ad : "bugun", arg: i < 0 ? null : h.slice(i + 1) };
  };
  const ustGuncelle = () => { const el = $("#ustXp"); if (el) el.textContent = `${S.xp} puan`; };
  function ciz(kaydir) {
    clearInterval(sayacZaman);
    document.documentElement.style.setProperty("--ar-olcek", S.ayar.olcek);
    const app = $("#app");
    if (!S.profil || !S.profil.ad) {
      $("#baslik").textContent = "Nur Rehberim"; $("#geri").hidden = true; $("#altMenu").hidden = true; $("#ustXp").hidden = true;
      app.innerHTML = V.karsilama(); return;
    }
    $("#altMenu").hidden = false; $("#ustXp").hidden = false;
    $("#baslik").textContent = BASLIK[rota.ad] || "Nur Rehberim";
    $("#geri").hidden = !UST[rota.ad];
    const sekme = SEKME[rota.ad] || rota.ad;
    document.querySelectorAll(".alt-menu a").forEach((a) => a.classList.toggle("aktif", a.dataset.r === sekme));
    const y = window.scrollY;
    app.innerHTML = V[rota.ad](rota.arg);
    ustGuncelle();
    if (kaydir) window.scrollTo(0, 0); else window.scrollTo(0, y);
    if (rota.ad === "namaz") sayacBaslat();
  }
  const yonlendir = () => { rota = rotaOku(); if (rota.ad !== "ders") sinav = null; sheetKapat(); ciz(true); };
  window.addEventListener("hashchange", yonlendir);

  /* ---------- Alt pencere ---------- */
  const sheetAc = (html) => { $("#sheetIc").innerHTML = html; $("#sheet").hidden = false; document.body.style.overflow = "hidden"; };
  function sheetKapat() { $("#sheet").hidden = true; document.body.style.overflow = ""; }

  /* ---------- Etkileşimler ---------- */
  const islem = {
    kapat: sheetKapat,
    ilgi: (el) => {
      if (!S.profil) S.profil = { ad: "", ilgiler: [], hedef: 5 };
      const k = el.dataset.k; const l = S.profil.ilgiler;
      S.profil.ilgiler = l.includes(k) ? l.filter((x) => x !== k) : l.concat(k);
      el.classList.toggle("secili"); el.setAttribute("aria-pressed", S.profil.ilgiler.includes(k));
      if (S.profil.ad) kaydet();
    },
    hedef: (el) => {
      if (!S.profil) S.profil = { ad: "", ilgiler: [], hedef: 5 };
      S.profil.hedef = Number(el.dataset.n);
      el.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("secili", b === el));
      if (S.profil.ad) kaydet();
    },
    gorev: (el) => { const id = el.dataset.id; gorevIsaretle(id, !gunKaydi().tamam.includes(id)); ciz(); },
    hal: (el) => { secHal = secHal === el.dataset.id ? null : el.dataset.id; halSayac = 0; ciz(); },
    halYenile: () => { halSayac++; $("#oneri").innerHTML = oneriHtml(); },
    fav: (el) => {
      const id = el.dataset.id;
      S.fav = favMi(id) ? S.fav.filter((x) => x !== id) : S.fav.concat(id);
      kaydet(); toast(favMi(id) ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
      if (rota.ad === "favori") ciz();
      else document.querySelectorAll(`[data-act="fav"][data-id="${id}"]`).forEach((b) => { b.classList.toggle("fav-on", favMi(id)); b.setAttribute("aria-pressed", favMi(id)); });
    },
    soyle: (el) => soyle(el.dataset.t),
    tilavet: (el) => tilavetBaslat([[Number(el.dataset.s), Number(el.dataset.a)]]),
    tilavetHepsi: (el) => tilavetBaslat(JSON.parse(el.dataset.liste)),
    tilavetDur,
    harf: (el) => sheetAc(harfSheet(Number(el.dataset.i))),
    harfOgren: (el) => {
      const i = Number(el.dataset.i); const l = S.harf.ogrenilen;
      if (l.includes(i)) S.harf.ogrenilen = l.filter((x) => x !== i);
      else { S.harf.ogrenilen = l.concat(i); puanEkle(2); }
      kaydet(); sheetAc(harfSheet(i)); ciz();
    },
    secHarf: (el) => { secHarf = Number(el.dataset.i); ciz(); },
    sinavBasla: (el) => { sinav = sinavOlustur(A.dersler.find((d) => d.id === el.dataset.id)); ciz(true); },
    sinavKapat: () => { sinav = null; ciz(true); },
    cevap: (el) => {
      if (!sinav || sinav.cevap !== null) return;
      const k = Number(el.dataset.k); const q = sinav.sorular[sinav.i];
      sinav.cevap = k;
      if (q.sec[k].t === q.dogru.t) { sinav.puan++; if (navigator.vibrate) navigator.vibrate(15); }
      else if (navigator.vibrate) navigator.vibrate([40, 40, 40]);
      ciz();
    },
    sonrakiSoru: () => {
      sinav.i++; sinav.cevap = null;
      if (sinav.i >= sinav.sorular.length) {
        const yuzde = Math.round((sinav.puan / sinav.sorular.length) * 100);
        const d = sinav.ders;
        const onceki = S.harf.dersler[d.id] || 0;
        if (yuzde >= 70) {
          if (!onceki) puanEkle(30);
          S.harf.dersler[d.id] = Math.max(onceki, yuzde);
          if (d.harfler) S.harf.ogrenilen = [...new Set(S.harf.ogrenilen.concat(d.harfler))];
        }
        kaydet(); gorevYap("elifba");
      }
      ciz(true);
    },
    ayar: (el) => { const k = el.dataset.k; S.ayar[k] = !S.ayar[k]; kaydet(); ciz(); },
    ayetFiltre: (el) => { ayetFiltre = el.dataset.k; ciz(); },
    hadisFiltre: (el) => { hadisFiltre = el.dataset.k; ciz(); },
    kissaFiltre: (el) => { kissaFiltre = el.dataset.k; ciz(); },
    sureOkudum: (el) => { if (okunduEkle("sure", Number(el.dataset.no), 10)) toast("+10 puan"); gorevYap("sure"); ciz(); },
    kissaOkudum: (el) => { if (okunduEkle("hikaye", el.dataset.id, 10)) toast("+10 puan"); gorevYap("hikaye"); ciz(); },
    duaTekrar: (el) => { okunduEkle("dua", el.dataset.id, 5); gorevYap("dua"); ciz(); },
    zikirSec: (el) => { S.zikir.i = Number(el.dataset.i); S.zikir.sayi = 0; kaydet(); ciz(); },
    tesbihCek: () => {
      const z = Z[S.zikir.i];
      S.zikir.sayi++; S.zikir.toplam++;
      if (navigator.vibrate) navigator.vibrate(S.zikir.sayi === z.hedef ? [80, 60, 80] : 8);
      if (S.zikir.sayi === z.hedef) toast(`${z.ad} · ${z.hedef} tamamlandı`);
      if (S.zikir.sayi === 33) gorevYap("zikir");
      kaydet();
      const sEl = $("#tesbihSayi"), hEl = $("#tesbihHalka");
      if (sEl) sEl.textContent = S.zikir.sayi;
      if (hEl) { const C = 2 * Math.PI * 48; hEl.setAttribute("stroke-dashoffset", C * (1 - Math.min(1, S.zikir.sayi / z.hedef))); }
    },
    tesbihSifirla: () => { S.zikir.sayi = 0; kaydet(); ciz(); },
    konum: () => {
      if (!navigator.geolocation) { toast("Konum desteklenmiyor"); return; }
      navigator.geolocation.getCurrentPosition(
        (p) => vakitGetir(`https://api.aladhan.com/v1/timings/${gunStr()}?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&method=13`, "Konumun"),
        () => toast("Konum izni alınamadı; şehir adını yazabilirsin"));
    },
    kur: async () => { if (!kurulumOlayi) return; kurulumOlayi.prompt(); try { await kurulumOlayi.userChoice; } catch (e) { /* yok */ } kurulumOlayi = null; ciz(); },
    yedekKopyala: async () => {
      try { await navigator.clipboard.writeText(JSON.stringify(S)); toast("Yedek kopyalandı"); }
      catch (e) { const t = $("#yedekGir"); t.value = JSON.stringify(S); t.select(); toast("Metni seçip kendin kopyala"); }
    },
    yedekYukle: () => {
      try { const ham = JSON.parse($("#yedekGir").value); if (!ham || !ham.profil) throw 0; S = yukle(ham); kaydet(); toast("Yedek yüklendi"); ciz(true); }
      catch (e) { toast("Bu metin geçerli bir yedek değil"); }
    },
    sil: () => {
      if (!silOnay) { silOnay = true; ciz(); setTimeout(() => { silOnay = false; }, 5000); return; }
      silOnay = false; S = varsayilan(); kaydet(); location.hash = "bugun"; ciz(true);
    }
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const f = islem[el.dataset.act];
    if (f) { e.preventDefault(); f(el, e); }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".gorev")) { e.preventDefault(); islem.gorev(e.target); }
    if (e.key === "Escape" && !$("#sheet").hidden) sheetKapat();
  });
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.open || !d.dataset || !d.dataset.gorev) return;
    if (d.dataset.gorev === "ayet") { okunduEkle("ayet", d.dataset.id); if (d.dataset.id === gununAyeti().id) gorevYap("ayet"); }
    if (d.dataset.gorev === "hadis") { okunduEkle("hadis", d.dataset.id, 2); if (d.dataset.id === gununHadisi().id) gorevYap("hadis"); }
  }, true);
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.not) { S.notlar[t.dataset.not] = t.value; kaydet(); }
    if (t.id === "hadisAra") {
      hadisAra = t.value;
      const q = kucult(hadisAra.trim());
      const liste = H.filter((h) => (hadisFiltre === "tumu" || h.k.includes(hadisFiltre)) && (!q || kucult(h.tr + " " + h.s + " " + h.ok).includes(q)));
      $("#hadisListe").innerHTML = liste.length ? liste.map((h) => hadisKart(h)).join("") : '<p class="bos">Bu aramaya uygun hadis bulunamadı.</p>';
    }
    if (t.id === "olcek") { S.ayar.olcek = Number(t.value); document.documentElement.style.setProperty("--ar-olcek", S.ayar.olcek); kaydet(); }
    if (t.id === "profAd" && t.value.trim()) { S.profil.ad = t.value.trim(); kaydet(); }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.ayar) { S.ayar[t.dataset.ayar] = t.checked; kaydet(); }
  });
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "karsilamaForm") {
      const ad = $("#adGir").value.trim();
      if (!ad) { $("#adGir").focus(); toast("Adını yazar mısın?"); return; }
      const onceki = S.profil || { ilgiler: [], hedef: 5 };
      S.profil = { ad, ilgiler: onceki.ilgiler || [], hedef: onceki.hedef || 5 };
      kaydet(); location.hash = "bugun"; rota = rotaOku(); ciz(true);
      toast(`Hoş geldin ${ad}! İlk görevlerin hazır.`);
    }
    if (e.target.id === "namazForm") {
      const sehir = $("#sehirGir").value.trim(), ulke = $("#ulkeGir").value.trim() || "Turkey";
      if (!sehir) return;
      S.namaz.sehir = sehir; S.namaz.ulke = ulke; kaydet();
      vakitGetir(`https://api.aladhan.com/v1/timingsByCity/${gunStr()}?city=${encodeURIComponent(sehir)}&country=${encodeURIComponent(ulke)}&method=13`, sehir);
    }
  });
  $("#geri").addEventListener("click", () => { location.hash = UST[rota.ad] || "bugun"; });

  /* ---------- Başlat ---------- */
  rota = rotaOku();
  ciz(true);
  if (!android && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    try { navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) { /* çerçeve izin vermiyor */ }
  }
}
