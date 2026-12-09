# Nur Rehberim

Türkçe, kişiye özel bir İslam rehberi. Telefona kurulabilen bir web uygulamasıdır (PWA) ve kurulduktan sonra internetsiz çalışır.

## Bölümler

- **Bugün**: kişisel karşılama, hicri tarih, günlük görev halkası, seri ve puan; ruh hâline göre ("Kaygılıyım", "Üzgünüm"…) ayet ve hadis önerisi; ilgi alanlarına göre seçilen günün ayeti ve hadisi
- **Elif-Ba**: 28 harf, harflerin bitişik şekilleri, üstün/esre/ötre, cezm, şedde, tenvin, med harfleri ve kelime okuma; 11 ders, her dersin sonunda alıştırma, sesli okuma
- **Kur'an**: Fâtiha, Âyetü'l-Kürsî ve namaz sureleri (Arapça, okunuş, meal, tefsir, tilavet); konulara göre 33 seçme ayet ve tefsiri
- **Hadis**: 38 sahih hadis; Arapça, okunuş, anlam, açıklama, arama ve konu filtresi
- **Kıssalar**: 15 peygamber, siyer ve sahabe hikâyesi; dersler ve kişisel not
- **Daha**: dualar, tesbih sayacı, temel bilgiler (iman, İslam, abdest, namaz), namaz vakitleri, favoriler, profil, rozetler, yedekleme

## Açmak ve kurmak

GitHub Pages açıksa adres: `https://<kullanıcı>.github.io/deneme/nur/`. Telefonda açıp
Android'de "Ana ekrana ekle", iPhone'da Paylaş → "Ana Ekrana Ekle" ile kurulur.
Bilgisayarda denemek için: `cd nur && python3 -m http.server` ve `http://localhost:8000`.

Tilavet (everyayah.com) ve namaz vakitleri (aladhan.com, Diyanet yöntemi) internet gerektirir.
Tüm kişisel veriler yalnızca cihazda (localStorage) tutulur.

## İçerik

İçerik `data/` klasöründedir ve kolayca genişletilebilir. Mealler sade Türkçeyle yazılmıştır; tefsir notları klasik
tefsirlerdeki yaygın açıklamaların özetidir; ibadet bilgileri Hanefî mezhebine göredir. Ayrıntı için
kuran.diyanet.gov.tr ve hadislerleislam.diyanet.gov.tr önerilir.
