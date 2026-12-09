# 🌍 Dünya Atlası

> Bu depoda ayrıca **[🏢 Site Yönetimi](site-yonetimi/)** programı bulunur: apartman/site aidat, kasa, merkezi yakıt paylaştırma ve genel kurul belgeleri. Ayrıntılar için [site-yonetimi/README.md](site-yonetimi/README.md).

Dünyadaki tüm ülkeleri (250 ülke ve bölge) Türkçe olarak tanıtan, kurulum gerektirmeyen bir web uygulaması.

## Neler var?

- **Tüm ülkeler**: başkent, nüfus, yüzölçümü, nüfus yoğunluğu, GSYİH, kişi başı gelir, resmi diller, para birimi, telefon kodu, internet uzantısı, komşu ülkeler
- **Şehirler**: her ülkenin en kalabalık 12 şehri ve nüfusları
- **Ayrıntılı içerik (tüm bağımsız ülkeler, 200+)**: kısa tarih, ekonomi, ünlüler, tarihi kişilikler, gezilecek yerler, mutfak ve ilginç bir bilgi
- **Arama**: ülke, başkent veya şehir adıyla (ör. "izmir" yazınca Türkiye çıkar)
- **Filtre ve sıralama**: kıtaya göre; ada, nüfusa, yüzölçümüne, GSYİH'ye veya kişi başı gelire göre
- **Favoriler** (tarayıcıda saklanır), **rastgele ülke** düğmesi, harita ve Türkçe Vikipedi özeti
- Mobil uyumlu, açık/koyu tema

## Nasıl açılır?

`index.html` dosyasını tarayıcıda açmanız yeterlidir. Bayraklar, harita ve Vikipedi özetleri için internet bağlantısı gerekir; diğer tüm bilgiler çevrimdışı çalışır.

GitHub Pages ile yayınlamak için: depo ayarlarında **Pages → Branch** olarak bu dalı seçin.

## Dosya yapısı

| Dosya | İçerik |
|---|---|
| `index.html`, `css/style.css`, `js/app.js` | Uygulama |
| `data/countries.js` | Otomatik üretilen temel veriler (nüfus, şehirler, GSYİH…) |
| `data/detaylar-*.js` | Elle yazılmış Türkçe içerik (tarih, ünlüler, gezilecek yerler…) |
| `tools/build_data.py` | `data/countries.js` dosyasını yeniden üreten betik |

## Verileri güncelleme

```bash
mkdir kaynak && cd kaynak
curl -LO https://raw.githubusercontent.com/mledoze/countries/master/countries.json
curl -L -o pop.csv https://raw.githubusercontent.com/datasets/population/main/data/population.csv
curl -L -o gdp.csv https://raw.githubusercontent.com/datasets/gdp/main/data/gdp.csv
curl -LO https://raw.githubusercontent.com/lmfmaier/cities-json/master/cities500.json
cd .. && python3 tools/build_data.py kaynak
```

Yeni bir ülkeye ayrıntı eklemek için ilgili `data/detaylar-*.js` dosyasına ISO kodu ile bir kayıt ekleyin
(`t` tarih, `e` ekonomi, `u` ünlüler, `k` tarihi kişilikler, `g` gezilecek yerler, `m` mutfak, `b` ilginç bilgi).

## Kaynaklar ve lisanslar

- Nüfus ve GSYİH: Dünya Bankası ([datasets/population](https://github.com/datasets/population), [datasets/gdp](https://github.com/datasets/gdp))
- Şehir nüfusları: [GeoNames](https://www.geonames.org/) (CC BY 4.0), [lmfmaier/cities-json](https://github.com/lmfmaier/cities-json) aracılığıyla
- Ülke bilgileri: [mledoze/countries](https://github.com/mledoze/countries) (ODbL)
- Bayraklar: [flagcdn.com](https://flagcdn.com), harita: OpenStreetMap, özetler: Türkçe Vikipedi (CC BY-SA)

Sayılar kaynakların en güncel yılına aittir ve yaklaşık değerlerdir.
