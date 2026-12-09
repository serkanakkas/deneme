# 🏢 Site Yönetimi

Apartman ve site yöneticileri için kurulum gerektirmeyen, internetsiz çalışan yönetim programı.

## Nasıl açılır?

- **Bilgisayarda:** `site-yonetimi` klasörünü indirin, içindeki `index.html` dosyasına çift tıklayın. İnternet gerekmez.
- **Masaüstü uygulaması olarak:** Sayfa GitHub Pages üzerinden açıldığında Chrome / Edge adres çubuğundaki
  **“Uygulamayı yükle”** simgesiyle masaüstüne kurulabilir; sonra ayrı bir pencerede, çevrimdışı da açılır.
- İlk açılışta **“Örnek verilerle dene”** ile programı örnek bir apartmanla tanıyabilirsiniz.

> ⚠️ Veriler yalnızca o bilgisayardaki tarayıcının içinde saklanır. **Ayarlar → Yedek al** ile düzenli yedek alın
> (JSON dosyası). Başka bir bilgisayarda devam etmek için yedeği orada **Yedekten geri yükle** ile açın.

## Bölümler

| Bölüm | Neler yapılır |
|---|---|
| 📋 Özet | Kasa/banka, toplam alacak, bu ayın gelir-gideri, en borçlular, bekleyen arızalar, hatırlatmalar |
| 🏠 Daireler / Sakinler | Excel gibi düzenlenen tablo: blok, no, daire/dükkân, kat, m², arsa payı, malik, kiracı, telefon, özel aidat, yakıta dahil mi. Toplu ekleme, Excel’e aktarma, Excel’den (CSV) alma, sakin listesi |
| 💳 Aidat / Borçlar | Aylık aidat tahakkuku (birden çok ay), tek bölüme veya herkese borç / ek bütçe (eşit, arsa payı, m²), tahsilat ve makbuz, hesap ekstresi, borçlu listesi, gecikme tazminatı (KMK md. 20, aylık %5) |
| 💰 Kasa / Gelir-Gider | Kasa ve banka ayrı bakiyeler, gider ve diğer gelir girişi, kasa↔banka aktarımı, dönem ve kategori özetleri, gelir-gider raporu |
| 🔥 Yakıt Paylaştırma | Merkezi sistem yakıt faturası: ortak kullanım payı (%) m² oranında, kalanı pay ölçer (ısı bölücü) tüketimine göre. Okumalar tabloya girilir, tek tuşla daire ve dükkânlara yakıt borcu yazılır; dağıtım listesi yazdırılır |
| 📢 Duyurular | Duyuru panosu, panoya asmak için yazdırma, WhatsApp için metin kopyalama, hazır şablonlar |
| 🛠️ Arıza / Talepler | Arıza kaydı, öncelik, durum takibi, maliyetin gider olarak işlenmesi |
| 🗳️ Genel Kurul / Seçim | Toplantı çağrısı (pano + her malike ayrı mektup), tebliğ-tebellüğ imza listesi, vekâletname, **hazirun cetveli** (sayı ve arsa payı yeter sayısı otomatik; vekâlet ve 1/3 oy sınırı uyarıları), karar tutanağı, **yönetici faaliyet raporu**, denetim raporu, **işletme projesi** (eşit / arsa payı / m² paylaşımlı bütçe ve önerilen aidatlar) |
| ⚙️ Ayarlar / Yedek | Site bilgileri, aidat tutarları, açılış bakiyeleri, arsa payı paydası, yakıt ortak pay oranı, kategoriler, yedek alma / geri yükleme |

Tüm listeler **Excel’e aktarılabilir** (Türkçe karakterli CSV, Excel’de doğrudan açılır) ve belgeler A4 olarak **yazdırılabilir / PDF’e kaydedilebilir**.

## Yakıt paylaştırma nasıl hesaplanır?

```
Ortak pay        = Fatura × ortak pay oranı (%)            → bölümlere net m² oranında
Tüketim payı     = Fatura − ortak pay                       → bölümlere pay ölçer tüketimi oranında
Bölümün tüketimi = son okuma − önceki okuma
```

Kuruş yuvarlamaları, dağıtılan toplam fatura tutarına tam eşit olacak şekilde yapılır. Hiç okuma girilmezse tüketim payı da m²’ye göre
dağıtılır. Yakıta dahil olmayan bölümler (ör. ayrı ısınan dükkân) Daireler tablosundaki **Yakıt** kutusu kaldırılarak hariç tutulur.
Ortak pay oranını ilgili yönetmeliğe ve kat malikleri kurulu kararınıza göre belirleyin.

## Yasal notlar

Program, Kat Mülkiyeti Kanunu’ndaki temel kuralları (çağrı süresi, toplantı ve karar yeter sayısı, vekâlet sınırı, gecikme tazminatı,
gider paylaşımı) hatırlatma amacıyla uygular. Yönetim planınızda farklı hükümler olabilir; önemli kararlarda yönetim planınızı ve
güncel mevzuatı kontrol edin.

## Dosya yapısı

| Dosya | İçerik |
|---|---|
| `index.html`, `css/style.css` | Arayüz |
| `js/core.js` | Veri saklama, hesaplar (bakiye, FIFO borç kapama, kuruş dağıtımı), form/tablo/yazdırma araçları |
| `js/ozet.js`, `js/bolumler.js`, `js/aidat.js`, `js/kasa.js`, `js/yakit.js`, `js/duyuru.js`, `js/genel-kurul.js`, `js/ayarlar.js` | Bölümler |
| `manifest.webmanifest`, `sw.js`, `simge.svg` | Masaüstüne kurulum ve çevrimdışı çalışma |
