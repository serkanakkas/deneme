(function () {
  "use strict";

  const ULKELER = window.ULKELER || [];
  const DETAY = window.DETAYLAR || {};
  const ISO3 = Object.fromEntries(ULKELER.map(u => [u.iso3, u]));
  const ISO2 = Object.fromEntries(ULKELER.map(u => [u.id, u]));
  const KITALAR = ["Avrupa", "Asya", "Afrika", "Amerika", "Okyanusya", "Antarktika"];
  const $app = document.getElementById("uygulama");
  const $arama = document.getElementById("arama");

  const durum = {
    arama: "",
    kita: "",
    sirala: "ad",
    sadeceBagimsiz: true,
    sadeceFavori: false,
    favoriler: new Set((() => { try { return JSON.parse(localStorage.getItem("favoriler") || "[]"); } catch (e) { return []; } })()),
  };

  // ---------- Yardımcılar ----------
  const sayi = new Intl.NumberFormat("tr-TR");
  const kisa = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function normal(s) {
    return String(s || "").toLocaleLowerCase("tr")
      .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
      .normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function buyukSayi(n) {
    if (n == null) return "—";
    if (n >= 1e12) return kisa.format(n / 1e12) + " trilyon";
    if (n >= 1e9) return kisa.format(n / 1e9) + " milyar";
    if (n >= 1e6) return kisa.format(n / 1e6) + " milyon";
    return sayi.format(n);
  }
  function para(n) { return n == null ? "—" : buyukSayi(n) + " $"; }
  function bayrakUrl(u, w) { return `https://flagcdn.com/w${w}/${u.id.toLowerCase()}.png`; }
  function bayrakImg(u, w, cls) {
    return `<img src="${bayrakUrl(u, w)}" alt="${esc(u.ad)} bayrağı" loading="lazy" ${cls ? `class="${cls}"` : ""}
      onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${u.bayrak}',style:'font-size:${w >= 320 ? 4 : w >= 160 ? 3 : 1}rem;line-height:1'}))">`;
  }
  function favoriKaydet() { try { localStorage.setItem("favoriler", JSON.stringify([...durum.favoriler])); } catch (e) { /* yok say */ } }

  // Arama dizini: ad, resmi ad, İngilizce ad, başkent, şehirler
  const DIZIN = new Map(ULKELER.map(u => [u.id, {
    ulke: normal([u.ad, u.resmi, u.en, u.iso3].join(" ")),
    baskent: normal(u.baskent.join(" ")),
    sehir: normal(u.sehirler.map(s => s[0]).join(" | ")),
  }]));

  // ---------- Liste görünümü ----------
  function filtrele() {
    const q = normal(durum.arama.trim());
    let liste = ULKELER.filter(u => {
      if (durum.sadeceBagimsiz && !u.bagimsiz && !q) return false;
      if (durum.kita && u.kita !== durum.kita) return false;
      if (durum.sadeceFavori && !durum.favoriler.has(u.id)) return false;
      if (!q) return true;
      const d = DIZIN.get(u.id);
      return d.ulke.includes(q) || d.baskent.includes(q) || d.sehir.includes(q);
    });
    const s = durum.sirala;
    const azalan = (a, b, k) => (b[k] ?? -1) - (a[k] ?? -1);
    if (s === "nufus") liste.sort((a, b) => azalan(a, b, "nufus"));
    else if (s === "yuzolcum") liste.sort((a, b) => azalan(a, b, "yuzolcum"));
    else if (s === "gsyih") liste.sort((a, b) => azalan(a, b, "gsyih"));
    else if (s === "kisibasi") liste.sort((a, b) => kisiBasi(b) - kisiBasi(a));
    else liste.sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
    return liste;
  }
  function kisiBasi(u) { return u.gsyih && u.nufus ? u.gsyih / u.nufus : -1; }

  function eslesenSehir(u, q) {
    if (!q) return "";
    const d = DIZIN.get(u.id);
    if (d.ulke.includes(q) || d.baskent.includes(q)) return "";
    const s = u.sehirler.find(s => normal(s[0]).includes(q));
    return s ? `<div class="alt-bilgi">📍 ${esc(s[0])} (${buyukSayi(s[1])})</div>` : "";
  }

  function listeCiz() {
    const liste = filtrele();
    const q = normal(durum.arama.trim());
    const toplamNufus = liste.reduce((t, u) => t + (u.nufus || 0), 0);
    $app.innerHTML = `
      <div class="filtreler" role="group" aria-label="Filtreler">
        <button class="dugme ${!durum.kita ? "aktif" : ""}" data-kita="">Tümü</button>
        ${KITALAR.map(k => `<button class="dugme ${durum.kita === k ? "aktif" : ""}" data-kita="${k}">${k}</button>`).join("")}
        <span class="ayrac"></span>
        <label>Sırala
          <select id="sirala">
            ${[["ad", "Ada göre (A-Z)"], ["nufus", "Nüfus"], ["yuzolcum", "Yüzölçümü"], ["gsyih", "Ekonomi (GSYİH)"], ["kisibasi", "Kişi başı gelir"]]
              .map(([v, t]) => `<option value="${v}" ${durum.sirala === v ? "selected" : ""}>${t}</option>`).join("")}
          </select>
        </label>
        <label><input type="checkbox" id="bagimsiz" ${durum.sadeceBagimsiz ? "checked" : ""}> Yalnızca bağımsız ülkeler</label>
        <label><input type="checkbox" id="favori" ${durum.sadeceFavori ? "checked" : ""}> <span class="yildiz">★</span> Favorilerim</label>
      </div>
      <p class="ozet">${liste.length} sonuç · toplam nüfus ≈ ${buyukSayi(toplamNufus)}</p>
      ${liste.length ? `<div class="izgara">${liste.map(u => `
        <a class="kart" href="#/ulke/${u.id}">
          <div class="bayrak-kap">${bayrakImg(u, 320)}</div>
          <div class="govde">
            <h3>${esc(u.ad)} ${durum.favoriler.has(u.id) ? '<span class="yildiz" title="Favori">★</span>' : ""}</h3>
            <div class="alt-bilgi">🏛️ ${esc(u.baskent.join(", ") || "—")}</div>
            <div class="alt-bilgi">👥 ${buyukSayi(u.nufus)} · ${esc(u.kita)}</div>
            ${eslesenSehir(u, q)}
            ${DETAY[u.id] ? '<span class="rozet" title="Tarih, ekonomi, ünlüler ve gezilecek yerler içerir">Ayrıntılı</span>' : ""}
          </div>
        </a>`).join("")}</div>` : `<p class="bos">Aramanızla eşleşen ülke bulunamadı.</p>`}
    `;
    $app.querySelectorAll("[data-kita]").forEach(b => b.addEventListener("click", () => { durum.kita = b.dataset.kita; listeCiz(); }));
    $app.querySelector("#sirala").addEventListener("change", e => { durum.sirala = e.target.value; listeCiz(); });
    $app.querySelector("#bagimsiz").addEventListener("change", e => { durum.sadeceBagimsiz = e.target.checked; listeCiz(); });
    $app.querySelector("#favori").addEventListener("change", e => { durum.sadeceFavori = e.target.checked; listeCiz(); });
  }

  // ---------- Detay görünümü ----------
  function olgu(baslik, deger, not) {
    return `<div class="olgu"><div class="baslik">${baslik}</div><div class="deger">${deger}</div>${not ? `<div class="not">${not}</div>` : ""}</div>`;
  }
  function listeHTML(arr) {
    return `<ul class="liste">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  }

  function detayCiz(id) {
    const u = ISO2[id];
    if (!u) { $app.innerHTML = `<p class="bos">Ülke bulunamadı. <a href="#/">Ana sayfaya dön</a></p>`; return; }
    const d = DETAY[u.id] || {};
    const yogunluk = u.nufus && u.yuzolcum ? u.nufus / u.yuzolcum : null;
    const kb = kisiBasi(u);
    const favori = durum.favoriler.has(u.id);
    const maxSehir = u.sehirler.length ? u.sehirler[0][1] : 1;
    const komsular = u.komsular.map(k => ISO3[k]).filter(Boolean);

    const bolumler = [];
    if (d.t) bolumler.push(["tarih", "📜 Kısa Tarih", `<p>${esc(d.t)}</p>`]);
    else bolumler.push(["tarih", "📜 Kısa Tarih", `<p id="viki-ozet" class="kaynak-notu">Vikipedi'den özet yükleniyor…</p>`]);

    const ekoOtomatik = u.gsyih
      ? `<p>Gayri safi yurt içi hasıla (${u.gsyihYil}): <strong>${para(u.gsyih)}</strong>${kb > 0 ? `, kişi başına yaklaşık <strong>${sayi.format(Math.round(kb))} $</strong>` : ""}.</p>`
      : "";
    if (d.e || ekoOtomatik) bolumler.push(["ekonomi", "💰 Ekonomi", (d.e ? `<p>${esc(d.e)}</p>` : "") + ekoOtomatik +
      (u.para.length ? `<p class="kaynak-notu">Para birimi: ${u.para.map(p => `${esc(p.ad)} (${esc(p.kod)}${p.sembol ? ", " + esc(p.sembol) : ""})`).join("; ")}</p>` : "")]);
    if (d.u && d.u.length) bolumler.push(["unluler", "⭐ Ünlüler", listeHTML(d.u)]);
    if (d.k && d.k.length) bolumler.push(["tarihi", "🏛️ Tarihi Kişilikler", listeHTML(d.k)]);
    if (d.g && d.g.length) bolumler.push(["gezi", "🧭 Gezilecek Yerler", listeHTML(d.g)]);
    if (d.m && d.m.length) bolumler.push(["mutfak", "🍽️ Mutfak", listeHTML(d.m)]);
    if (d.b) bolumler.push(["ilginc", "💡 İlginç Bilgi", `<p>${esc(d.b)}</p>`, "ilginc"]);
    if (u.sehirler.length) bolumler.push(["sehirler", "🏙️ Büyük Şehirler", `
      <table class="sehirler">
        <thead><tr><th>#</th><th>Şehir</th><th>Bölge</th><th class="sayi">Nüfus</th><th class="cubuk-kap"></th></tr></thead>
        <tbody>${u.sehirler.map((s, i) => `
          <tr><td>${i + 1}</td><td>${esc(s[0])}${u.baskent.some(b => normal(b) === normal(s[0])) ? ' <span class="rozet">Başkent</span>' : ""}</td>
          <td class="kaynak-notu">${esc(s[2])}</td><td class="sayi">${sayi.format(s[1])}</td>
          <td class="cubuk-kap"><div class="cubuk" style="width:${Math.max(1, (s[1] / maxSehir) * 100)}%"></div></td></tr>`).join("")}
        </tbody>
      </table>
      <p class="kaynak-notu">Şehir nüfusları GeoNames verisidir; idari sınırlara göre değişebilir.</p>`]);
    if (u.konum && u.konum.length === 2) {
      const [lat, lon] = u.konum;
      const r = Math.min(25, Math.max(2, Math.sqrt(u.yuzolcum || 1000) / 80));
      const bbox = [lon - r * 1.6, lat - r, lon + r * 1.6, lat + r].map(x => x.toFixed(3)).join(",");
      bolumler.push(["harita", "🗺️ Harita", `<iframe class="harita" loading="lazy" title="${esc(u.ad)} haritası"
        src="https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}"></iframe>
        <p class="kaynak-notu"><a href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=5/${lat}/${lon}" target="_blank" rel="noopener">OpenStreetMap'te büyük haritada aç ↗</a></p>`]);
    }
    if (d.t) bolumler.push(["viki", "📖 Vikipedi Özeti", `<p id="viki-ozet" class="kaynak-notu">Yükleniyor…</p>`]);

    $app.innerHTML = `
      <a class="geri" href="#/">← Tüm ülkeler</a>
      <section class="kahraman">
        ${bayrakImg(u, 640)}
        <div>
          <h1>${esc(u.ad)}</h1>
          <div class="resmi">${esc(u.resmi)}${u.en !== u.ad ? ` · <span lang="en">${esc(u.en)}</span>` : ""}</div>
          <div class="etiketler">
            <span class="rozet">${esc(u.kita)}</span>
            ${u.bolge ? `<span class="rozet">${esc(u.bolge)}</span>` : ""}
            ${u.bm ? '<span class="rozet">BM üyesi</span>' : ""}
            ${!u.bagimsiz ? '<span class="rozet">Bağımlı bölge</span>' : ""}
            ${!u.kiyi ? '<span class="rozet">Denize kıyısı yok</span>' : ""}
          </div>
          <div class="aksiyonlar">
            <button id="fav" class="dugme ${favori ? "aktif" : ""}">${favori ? "★ Favorilerde" : "☆ Favorilere ekle"}</button>
            <a class="dugme" href="#/karsilastir/${u.id}/${u.id === "TR" ? "DE" : "TR"}">⚖️ Karşılaştır</a>
            <a class="dugme" href="https://tr.wikipedia.org/wiki/${encodeURIComponent(u.ad)}" target="_blank" rel="noopener">Vikipedi ↗</a>
          </div>
        </div>
      </section>

      <div class="olgular">
        ${olgu("Başkent", esc(u.baskent.join(", ") || "—"))}
        ${olgu("Nüfus", buyukSayi(u.nufus), u.nufusYil ? `${sayi.format(u.nufus)} kişi (${u.nufusYil})` : "")}
        ${olgu("Yüzölçümü", u.yuzolcum ? sayi.format(Math.round(u.yuzolcum)) + " km²" : "—")}
        ${olgu("Nüfus yoğunluğu", yogunluk ? kisa.format(yogunluk) + " kişi/km²" : "—")}
        ${olgu("GSYİH", para(u.gsyih), u.gsyihYil ? `${u.gsyihYil} yılı` : "")}
        ${olgu("Kişi başı GSYİH", kb > 0 ? sayi.format(Math.round(kb)) + " $" : "—")}
        ${olgu("Resmi diller", esc(u.diller.join(", ") || "—"))}
        ${olgu("Para birimi", esc(u.para.map(p => p.ad).join(", ") || "—"))}
        ${olgu("Telefon kodu", esc(u.telefon || "—"))}
        ${olgu("İnternet uzantısı", esc(u.alanAdi || "—"))}
      </div>

      ${komsular.length ? `<div class="bolum"><h2>🤝 Komşu Ülkeler</h2><div class="cipler">${komsular.map(k =>
        `<a class="cip" href="#/ulke/${k.id}">${bayrakImg(k, 40)} ${esc(k.ad)}</a>`).join("")}</div></div>` : ""}

      <nav class="sekmeler" aria-label="Bölümler">
        ${bolumler.map(b => `<a class="dugme" href="#/ulke/${u.id}/${b[0]}">${b[1]}</a>`).join("")}
      </nav>

      ${bolumler.map(b => `<section class="bolum ${b[3] || ""}" id="b-${b[0]}"><h2>${b[1]}</h2>${b[2]}</section>`).join("")}
    `;

    $app.querySelector("#fav").addEventListener("click", () => {
      if (durum.favoriler.has(u.id)) durum.favoriler.delete(u.id); else durum.favoriler.add(u.id);
      favoriKaydet();
      detayCiz(u.id);
    });
    vikipediYukle(u);
  }

  const vikiOnbellek = new Map();
  async function vikipediYukle(u) {
    const hedef = () => document.getElementById("viki-ozet");
    const goster = (html) => { const el = hedef(); if (el) { el.className = ""; el.innerHTML = html; } };
    try {
      let veri = vikiOnbellek.get(u.id);
      if (!veri) {
        const r = await fetch(`https://tr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(u.ad)}`);
        if (!r.ok) throw new Error(r.status);
        veri = await r.json();
        if (veri.type === "disambiguation") throw new Error("anlam ayrımı");
        vikiOnbellek.set(u.id, veri);
      }
      if (location.hash.split("/")[2] !== u.id) return;
      goster(`${esc(veri.extract)}<br><span class="kaynak-notu">Kaynak: <a href="${esc(veri.content_urls?.desktop?.page || "")}" target="_blank" rel="noopener">Türkçe Vikipedi</a> (CC BY-SA)</span>`);
    } catch (e) {
      const el = hedef();
      if (el) el.innerHTML = `Özet yüklenemedi (internet bağlantısı gerekir). <a href="https://tr.wikipedia.org/wiki/${encodeURIComponent(u.ad)}" target="_blank" rel="noopener">Vikipedi'de oku ↗</a>`;
    }
  }

  // ---------- Karşılaştırma ----------
  function karsilastirCiz(a, b) {
    const sirali = ULKELER.slice().sort((x, y) => x.ad.localeCompare(y.ad, "tr"));
    const A = ISO2[a] || ISO2.TR, B = ISO2[b] || ISO2.DE;
    const secim = (id, sec) => `<select id="${id}" aria-label="Ülke seç">${sirali.map(u =>
      `<option value="${u.id}" ${u.id === sec.id ? "selected" : ""}>${esc(u.ad)}</option>`).join("")}</select>`;
    const yog = u => (u.nufus && u.yuzolcum ? u.nufus / u.yuzolcum : null);
    const satirlar = [
      ["👥 Nüfus", u => u.nufus, buyukSayi],
      ["📐 Yüzölçümü", u => u.yuzolcum, v => sayi.format(Math.round(v)) + " km²"],
      ["🏘️ Nüfus yoğunluğu", yog, v => kisa.format(v) + " kişi/km²"],
      ["💰 GSYİH", u => u.gsyih, para],
      ["💵 Kişi başı GSYİH", u => (kisiBasi(u) > 0 ? kisiBasi(u) : null), v => sayi.format(Math.round(v)) + " $"],
      ["🏙️ En büyük şehir", u => (u.sehirler[0] ? u.sehirler[0][1] : null), null],
      ["🤝 Komşu sayısı", u => u.komsular.length, v => sayi.format(v)],
    ];
    const satirHTML = ([ad, f, bicim]) => {
      const va = f(A), vb = f(B);
      const max = Math.max(va || 0, vb || 0) || 1;
      const hucre = (u, v, diger) => {
        const metin = bicim ? (v == null ? "—" : bicim(v)) : (u.sehirler[0] ? `${esc(u.sehirler[0][0])} (${buyukSayi(u.sehirler[0][1])})` : "—");
        const kazanan = v != null && diger != null && v > diger;
        return `<td><div class="${kazanan ? "kazanan" : ""}">${metin}</div><div class="kar-cubuk"><div class="cubuk" style="width:${v ? Math.max(1, (v / max) * 100) : 0}%"></div></div></td>`;
      };
      const oran = va && vb ? (va >= vb ? va / vb : vb / va) : null;
      return `<tr><th scope="row">${ad}${oran && oran >= 1.05 && bicim ? `<div class="kaynak-notu">${kisa.format(oran)} kat fark</div>` : ""}</th>${hucre(A, va, vb)}${hucre(B, vb, va)}</tr>`;
    };
    const metinSatir = (ad, f) => `<tr><th scope="row">${ad}</th><td>${esc(f(A))}</td><td>${esc(f(B))}</td></tr>`;
    $app.innerHTML = `
      <a class="geri" href="#/">← Tüm ülkeler</a>
      <h1 class="sayfa-baslik">⚖️ Ülke Karşılaştır</h1>
      <div class="kar-secim">${secim("ka", A)}<button id="degistir" class="dugme" title="Yer değiştir">⇄</button>${secim("kb", B)}</div>
      <div class="bolum">
        <table class="karsilastir">
          <thead><tr><th></th>
            <th><a href="#/ulke/${A.id}" class="kar-ulke">${bayrakImg(A, 160)}<span>${esc(A.ad)}</span></a></th>
            <th><a href="#/ulke/${B.id}" class="kar-ulke">${bayrakImg(B, 160)}<span>${esc(B.ad)}</span></a></th></tr></thead>
          <tbody>
            ${metinSatir("🏛️ Başkent", u => u.baskent.join(", ") || "—")}
            ${metinSatir("🌍 Kıta / bölge", u => [u.kita, u.bolge].filter(Boolean).join(" · "))}
            ${satirlar.map(satirHTML).join("")}
            ${metinSatir("🗣️ Diller", u => u.diller.join(", ") || "—")}
            ${metinSatir("🪙 Para birimi", u => u.para.map(p => p.ad).join(", ") || "—")}
            ${metinSatir("🌊 Denize kıyı", u => (u.kiyi ? "Var" : "Yok"))}
          </tbody>
        </table>
        <p class="kaynak-notu">Daha büyük değer kalın yazılır.</p>
      </div>`;
    const git = () => { location.hash = `#/karsilastir/${$app.querySelector("#ka").value}/${$app.querySelector("#kb").value}`; };
    $app.querySelector("#ka").addEventListener("change", git);
    $app.querySelector("#kb").addEventListener("change", git);
    $app.querySelector("#degistir").addEventListener("click", () => { location.hash = `#/karsilastir/${B.id}/${A.id}`; });
  }

  // ---------- Bilmece ----------
  const MODLAR = {
    bayrak: { ad: "🏳️ Bayrak", aciklama: "Bu bayrak hangi ülkenin?" },
    baskent: { ad: "🏛️ Başkent", aciklama: "Bu ülkenin başkenti neresi?" },
    sehir: { ad: "🏙️ Şehir", aciklama: "Bu şehir hangi ülkede?" },
    nufus: { ad: "👥 Nüfus", aciklama: "Hangisinin nüfusu daha fazla?" },
  };
  const oyun = { mod: "bayrak", zorluk: "kolay", soru: null, no: 0, puan: 0, seri: 0, cevaplandi: false, kullanilan: new Set() };
  const TUR = 10;
  function rekorAl(m) { try { return +localStorage.getItem("rekor-" + m) || 0; } catch (e) { return 0; } }
  function rekorYaz(m, v) { try { localStorage.setItem("rekor-" + m, v); } catch (e) { /* yok say */ } }
  function karistir(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function havuz() {
    return ULKELER.filter(u => u.bagimsiz && u.nufus && u.baskent.length &&
      (oyun.zorluk === "zor" || u.nufus > 8e6));
  }
  function secenekler(dogru, h, n) {
    const ayniKita = karistir(h.filter(u => u.id !== dogru.id && u.kita === dogru.kita));
    const diger = karistir(h.filter(u => u.id !== dogru.id && u.kita !== dogru.kita));
    return karistir([dogru, ...ayniKita.concat(diger).slice(0, n - 1)]);
  }
  function soruUret() {
    const h = havuz();
    let adaylar = h.filter(u => !oyun.kullanilan.has(u.id));
    if (oyun.mod === "sehir") adaylar = adaylar.filter(u => u.sehirler.some(s => !u.baskent.includes(s[0])));
    const dogru = adaylar[Math.floor(Math.random() * adaylar.length)];
    oyun.kullanilan.add(dogru.id);
    if (oyun.mod === "nufus") {
      const rakip = karistir(h.filter(u => u.id !== dogru.id && u.nufus !== dogru.nufus))[0];
      const ikisi = karistir([dogru, rakip]);
      return { secenek: ikisi, dogru: ikisi[0].nufus > ikisi[1].nufus ? ikisi[0] : ikisi[1] };
    }
    const s = { dogru, secenek: secenekler(dogru, h, 4) };
    if (oyun.mod === "sehir") {
      const sehir = dogru.sehirler.find(x => !dogru.baskent.includes(x[0]));
      s.sehir = sehir;
    }
    return s;
  }
  function yeniTur() { oyun.no = 0; oyun.puan = 0; oyun.seri = 0; oyun.kullanilan.clear(); sonrakiSoru(); }
  function sonrakiSoru() { oyun.no++; oyun.cevaplandi = false; oyun.soru = soruUret(); bilmeceCiz(); }

  function bilmeceCiz() {
    const s = oyun.soru;
    const bitti = oyun.no > TUR;
    let govde;
    if (bitti) {
      const rekor = rekorAl(oyun.mod + oyun.zorluk);
      const yeniRekor = oyun.puan > rekor;
      if (yeniRekor) rekorYaz(oyun.mod + oyun.zorluk, oyun.puan);
      const yorum = oyun.puan === TUR ? "Kusursuz! 🏆" : oyun.puan >= 7 ? "Harika! 🎉" : oyun.puan >= 4 ? "Fena değil 👍" : "Tekrar dene 💪";
      govde = `<div class="sonuc"><div class="buyuk-puan">${oyun.puan} / ${TUR}</div><p>${yorum}</p>
        ${yeniRekor ? "<p><strong>Yeni rekor!</strong></p>" : `<p class="kaynak-notu">Rekorun: ${rekor}</p>`}
        <button id="yeniden" class="dugme aktif">Yeniden oyna</button></div>`;
    } else {
      let soruHTML;
      if (oyun.mod === "bayrak") soruHTML = `<div class="soru-bayrak">${bayrakImg(s.dogru, 640)}</div>`;
      else if (oyun.mod === "baskent") soruHTML = `<div class="soru-metin">${esc(s.dogru.ad)}</div>`;
      else if (oyun.mod === "sehir") soruHTML = `<div class="soru-metin">${esc(s.sehir[0])}</div><p class="kaynak-notu">Nüfus: ${sayi.format(s.sehir[1])}</p>`;
      else soruHTML = "";
      const etiket = u => oyun.mod === "baskent" ? esc(u.baskent[0]) : esc(u.ad);
      const secenekHTML = s.secenek.map(u => {
        let cls = "secenek";
        if (oyun.cevaplandi) {
          if (u.id === s.dogru.id) cls += " dogru";
          else if (u.id === oyun.secilen) cls += " yanlis";
        }
        const ek = oyun.mod === "nufus"
          ? `<span class="secenek-bayrak">${bayrakImg(u, 160)}</span>${oyun.cevaplandi ? `<span class="kaynak-notu">${buyukSayi(u.nufus)}</span>` : ""}` : "";
        return `<button class="${cls}" data-id="${u.id}" ${oyun.cevaplandi ? "disabled" : ""}>${ek}<span>${etiket(u)}</span></button>`;
      }).join("");
      const dogruMu = oyun.secilen === s.dogru.id;
      govde = `
        <div class="ilerleme"><span>Soru ${oyun.no} / ${TUR}</span><span>Puan: <strong>${oyun.puan}</strong>${oyun.seri > 1 ? ` · 🔥 ${oyun.seri} seri` : ""}</span></div>
        <div class="ilerleme-cubuk"><div style="width:${((oyun.no - 1) / TUR) * 100}%"></div></div>
        <p class="soru-aciklama">${MODLAR[oyun.mod].aciklama}</p>
        ${soruHTML}
        <div class="secenekler ${oyun.mod === "nufus" ? "iki" : ""}">${secenekHTML}</div>
        ${oyun.cevaplandi ? `<div class="geri-bildirim ${dogruMu ? "iyi" : "kotu"}">
          ${dogruMu ? "✅ Doğru!" : `❌ Doğru cevap: <strong>${oyun.mod === "baskent" ? esc(s.dogru.baskent[0]) : esc(s.dogru.ad)}</strong>`}
          · <a href="#/ulke/${s.dogru.id}">${esc(s.dogru.ad)} hakkında bilgi ↗</a>
          <button id="sonraki" class="dugme aktif">${oyun.no === TUR ? "Sonucu gör" : "Sonraki →"}</button></div>` : ""}`;
    }
    $app.innerHTML = `
      <a class="geri" href="#/">← Tüm ülkeler</a>
      <h1 class="sayfa-baslik">🎯 Bilmece</h1>
      <div class="filtreler">
        ${Object.entries(MODLAR).map(([k, m]) => `<button class="dugme ${oyun.mod === k ? "aktif" : ""}" data-mod="${k}">${m.ad}</button>`).join("")}
        <span class="ayrac"></span>
        <label>Zorluk <select id="zorluk">
          <option value="kolay" ${oyun.zorluk === "kolay" ? "selected" : ""}>Kolay (büyük ülkeler)</option>
          <option value="zor" ${oyun.zorluk === "zor" ? "selected" : ""}>Zor (tüm ülkeler)</option>
        </select></label>
      </div>
      <div class="bolum oyun">${govde}</div>`;

    $app.querySelectorAll("[data-mod]").forEach(b => b.addEventListener("click", () => { oyun.mod = b.dataset.mod; yeniTur(); }));
    $app.querySelector("#zorluk").addEventListener("change", e => { oyun.zorluk = e.target.value; yeniTur(); });
    $app.querySelectorAll(".secenek").forEach(b => b.addEventListener("click", () => {
      if (oyun.cevaplandi) return;
      oyun.cevaplandi = true; oyun.secilen = b.dataset.id;
      if (b.dataset.id === s.dogru.id) { oyun.puan++; oyun.seri++; } else oyun.seri = 0;
      bilmeceCiz();
      $app.querySelector("#sonraki")?.focus();
    }));
    $app.querySelector("#sonraki")?.addEventListener("click", () => { if (oyun.no === TUR) { oyun.no++; bilmeceCiz(); } else sonrakiSoru(); });
    $app.querySelector("#yeniden")?.addEventListener("click", yeniTur);
  }

  // ---------- Yönlendirme ----------
  let sonDetay = null;
  function yonlendir() {
    const [, sayfa, id, bolum] = location.hash.split("/");
    document.querySelectorAll(".menu a").forEach(a => a.classList.toggle("aktif", a.getAttribute("href") === "#/" + (sayfa || "")));
    if (sayfa === "karsilastir") {
      sonDetay = null;
      karsilastirCiz(id, bolum);
      document.title = "Karşılaştır — Dünya Atlası";
    } else if (sayfa === "bilmece") {
      sonDetay = null;
      if (!oyun.soru) yeniTur(); else bilmeceCiz();
      document.title = "Bilmece — Dünya Atlası";
    } else if (sayfa === "ulke" && id) {
      if (sonDetay !== id) { detayCiz(id); window.scrollTo(0, 0); sonDetay = id; }
      if (bolum) document.getElementById("b-" + bolum)?.scrollIntoView({ behavior: "smooth" });
      document.title = `${ISO2[id]?.ad || "Ülke"} — Dünya Atlası`;
    } else {
      sonDetay = null;
      listeCiz();
      document.title = "Dünya Atlası — Ülkeler, Şehirler, Tarih ve Kültür";
    }
  }

  let zamanlayici;
  $arama.addEventListener("input", () => {
    clearTimeout(zamanlayici);
    zamanlayici = setTimeout(() => {
      durum.arama = $arama.value;
      const s = location.hash.split("/")[1];
      if (s) location.hash = "#/"; else listeCiz();
    }, 150);
  });
  document.getElementById("rastgele").addEventListener("click", () => {
    const havuz = ULKELER.filter(u => u.bagimsiz);
    location.hash = "#/ulke/" + havuz[Math.floor(Math.random() * havuz.length)].id;
  });
  window.addEventListener("hashchange", yonlendir);
  yonlendir();
})();
