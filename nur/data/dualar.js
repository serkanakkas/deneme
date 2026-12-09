// Dualar, zikirler, temel ilmihal bilgileri ve günlük görev havuzu.
// İbadet bilgileri Türkiye'de yaygın olan Hanefî mezhebine göredir.
window.DUALAR = [
  { id: "d1", grup: "Namaz duaları", ad: "Sübhâneke",
    ne: "Namaza başlarken, iftitah tekbirinden sonra okunur.",
    ar: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ وَجَلَّ ثَنَاؤُكَ وَلَا إِلَٰهَ غَيْرُكَ",
    ok: "Sübhânekellâhümme ve bi-hamdik, ve tebârekesmük, ve teâlâ ceddük, ve celle senâük, ve lâ ilâhe ğayrük.",
    tr: "Allah'ım! Seni her türlü eksiklikten tenzih eder, sana hamd ederim. Senin adın mübarektir. Şanın yücedir. Senin övgün büyüktür. Senden başka ilah yoktur." },
  { id: "d2", grup: "Namaz duaları", ad: "Ettehiyyâtü",
    ne: "Namazda her oturuşta okunur.",
    ar: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَىٰ عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    ok: "Ettehiyyâtü lillâhi ves-salevâtü vet-tayyibât. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berekâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.",
    tr: "Bütün dualar, ibadetler ve güzel sözler Allah'adır. Ey Peygamber! Allah'ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah'ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah'tan başka ilah yoktur ve yine şahitlik ederim ki Muhammed O'nun kulu ve elçisidir." },
  { id: "d3", grup: "Namaz duaları", ad: "Allâhümme salli",
    ne: "Son oturuşta Ettehiyyâtü'den sonra okunur.",
    ar: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    ok: "Allâhümme salli alâ Muhammedin ve alâ âli Muhammed. Kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm. İnneke hamîdün mecîd.",
    tr: "Allah'ım! İbrâhîm'e ve ailesine rahmet ettiğin gibi Muhammed'e ve ailesine de rahmet et. Şüphesiz sen övülmeye layıksın, şanı yücesin." },
  { id: "d4", grup: "Namaz duaları", ad: "Allâhümme bârik",
    ne: "Allâhümme salli'den sonra okunur.",
    ar: "اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    ok: "Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed. Kemâ bârakte alâ İbrâhîme ve alâ âli İbrâhîm. İnneke hamîdün mecîd.",
    tr: "Allah'ım! İbrâhîm'e ve ailesine bereket verdiğin gibi Muhammed'e ve ailesine de bereket ver. Şüphesiz sen övülmeye layıksın, şanı yücesin." },
  { id: "d5", grup: "Namaz duaları", ad: "Rabbenâ âtinâ",
    ne: "Son oturuşta salavatlardan sonra okunur (Bakara 2/201).",
    ar: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    ok: "Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr.",
    tr: "Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru." },
  { id: "d6", grup: "Namaz duaları", ad: "Rabbenâğfirlî",
    ne: "Rabbenâ âtinâ'dan sonra okunur (İbrâhîm 14/41).",
    ar: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
    ok: "Rabbenağfirlî ve li-vâlideyye ve lil-mü'minîne yevme yekûmül-hisâb.",
    tr: "Rabbimiz! Hesap gününde beni, anne babamı ve bütün müminleri bağışla." },
  { id: "d7", grup: "Günlük dualar", ad: "Uyumadan önce",
    ne: "Hz. Peygamber yatağına uzanınca böyle derdi (Buhârî).",
    ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    ok: "Bismikellâhümme emûtü ve ahyâ.",
    tr: "Allah'ım! Senin adınla ölür (uyur) ve dirilirim (uyanırım)." },
  { id: "d8", grup: "Günlük dualar", ad: "Uyanınca",
    ne: "Uykudan uyanınca okunur (Buhârî).",
    ar: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    ok: "Elhamdü lillâhillezî ahyânâ ba'de mâ emâtenâ ve ileyhin-nüşûr.",
    tr: "Bizi öldürdükten (uyuttuktan) sonra dirilten Allah'a hamd olsun. Dönüş O'nadır." },
  { id: "d9", grup: "Günlük dualar", ad: "Evden çıkarken",
    ne: "Evden çıkarken okunur (Ebû Dâvûd, Tirmizî).",
    ar: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    ok: "Bismillâhi tevekkeltü alallâh, ve lâ havle ve lâ kuvvete illâ billâh.",
    tr: "Allah'ın adıyla. Allah'a güvendim. Güç ve kuvvet ancak Allah'ındır." },
  { id: "d10", grup: "Günlük dualar", ad: "Yemekten önce ve sonra",
    ne: "Yemeğe besmeleyle başlanır, sonunda hamd edilir. Başta unutulursa \"Bismillâhi evvelehû ve âhirah\" denir (Ebû Dâvûd, Tirmizî).",
    ar: "بِسْمِ اللَّهِ ۞ الْحَمْدُ لِلَّهِ",
    ok: "Başta: Bismillâh. Sonda: Elhamdülillâh.",
    tr: "Allah'ın adıyla. / Hamd Allah'a mahsustur." },
  { id: "d11", grup: "Günlük dualar", ad: "Ders ve sınavdan önce",
    ne: "Hz. Mûsâ'nın duası (Tâhâ 20/25-26) ve ilim duası (Tâhâ 20/114).",
    ar: "رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ رَبِّ زِدْنِي عِلْمًا",
    ok: "Rabbişrah lî sadrî. Ve yessir lî emrî. Rabbi zidnî ilmâ.",
    tr: "Rabbim! Göğsümü aç, işimi kolaylaştır. Rabbim, ilmimi artır." },
  { id: "d12", grup: "Sıkıntı anında", ad: "Yûnus'un duası",
    ne: "Sıkıntı ve keder anında (Enbiyâ 21/87).",
    ar: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
    ok: "Lâ ilâhe illâ ente sübhâneke innî küntü minez-zâlimîn.",
    tr: "Senden başka ilah yoktur. Seni tenzih ederim. Ben gerçekten kendime zulmedenlerden oldum." },
  { id: "d13", grup: "Sıkıntı anında", ad: "Hasbünallâh",
    ne: "Korku ve kaygı anında (Âl-i İmrân 3/173).",
    ar: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    ok: "Hasbünallâhü ve ni'mel-vekîl.",
    tr: "Allah bize yeter. O ne güzel vekildir." },
  { id: "d14", grup: "Sıkıntı anında", ad: "Âdem'in tövbesi",
    ne: "Hata yapıp pişman olunca (A'râf 7/23).",
    ar: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ",
    ok: "Rabbenâ zalemnâ enfüsenâ ve in lem tağfir lenâ ve terhamnâ le nekûnenne minel-hâsirîn.",
    tr: "Rabbimiz! Biz kendimize zulmettik. Eğer bizi bağışlamaz ve bize merhamet etmezsen mutlaka ziyana uğrayanlardan oluruz." }
];

// Tesbih çekme: namaz sonrası tesbihat (Müslim)
window.ZIKIRLER = [
  { ad: "Sübhânallâh", ar: "سُبْحَانَ اللَّهِ", tr: "Allah her türlü eksiklikten uzaktır", hedef: 33 },
  { ad: "Elhamdülillâh", ar: "الْحَمْدُ لِلَّهِ", tr: "Hamd Allah'a mahsustur", hedef: 33 },
  { ad: "Allâhü ekber", ar: "اللَّهُ أَكْبَرُ", tr: "Allah en büyüktür", hedef: 33 },
  { ad: "Lâ ilâhe illallâh", ar: "لَا إِلَٰهَ إِلَّا اللَّهُ", tr: "Allah'tan başka ilah yoktur", hedef: 100 },
  { ad: "Estağfirullâh", ar: "أَسْتَغْفِرُ اللَّهَ", tr: "Allah'tan bağışlanma dilerim", hedef: 100 },
  { ad: "Salavat", ar: "اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ", tr: "Allah'ım, Muhammed'e rahmet et", hedef: 10 }
];

// Temel bilgiler (ilmihal)
window.ILMIHAL = [
  { baslik: "İmanın şartları", tip: "liste", ogeler: [
    "Allah'a iman", "Meleklere iman", "Kitaplara iman", "Peygamberlere iman",
    "Ahiret gününe iman", "Kadere, hayır ve şerrin Allah'tan olduğuna iman"
  ], not: "Cibrîl hadisinde Hz. Peygamber imanı bu altı esasla tanımlamıştır (Müslim)." },
  { baslik: "İslam'ın şartları", tip: "liste", ogeler: [
    "Kelime-i şehâdet getirmek: Eşhedü en lâ ilâhe illallâh ve eşhedü enne Muhammeden abdühû ve rasûlüh",
    "Namaz kılmak (günde beş vakit)", "Oruç tutmak (Ramazan ayında)",
    "Zekât vermek (zengin olanların)", "Hacca gitmek (gücü yetenlerin, ömürde bir kez)"
  ], not: "\"İslam beş esas üzerine kurulmuştur\" (Buhârî, Müslim)." },
  { baslik: "Abdest nasıl alınır?", tip: "adim", ogeler: [
    "Niyet edilir ve \"Bismillâhirrahmânirrahîm\" denir.",
    "Eller bileklere kadar üç kez yıkanır, parmak araları ovulur.",
    "Sağ el ile ağza üç kez su alınıp çalkalanır.",
    "Sağ el ile buruna üç kez su çekilir, sol el ile temizlenir.",
    "Yüz, alından çene altına ve kulak yumuşaklarına kadar üç kez yıkanır.",
    "Önce sağ, sonra sol kol dirseklerle birlikte üç kez yıkanır.",
    "Islak elle başın en az dörtte biri meshedilir (sünnete uygun olan tamamıdır).",
    "Islak parmaklarla kulakların içi ve arkası, sonra ellerin dışıyla boyun meshedilir.",
    "Önce sağ, sonra sol ayak topuklarla birlikte üç kez yıkanır; parmak araları sol elin serçe parmağıyla temizlenir."
  ], not: "Abdestin farzı dörttür: yüzü yıkamak, kolları dirseklerle yıkamak, başın dörtte birini meshetmek, ayakları topuklarla yıkamak (Mâide 5/6). Diğerleri sünnettir." },
  { baslik: "Abdesti bozan durumlar", tip: "liste", ogeler: [
    "Tuvalet ihtiyacını gidermek ve yel çıkması",
    "Vücuttan kan, irin gibi akıntıların çıkıp yayılması",
    "Ağız dolusu kusmak",
    "Uyumak (bir yere dayanarak ya da uzanarak)",
    "Bayılmak, sarhoş olmak",
    "Namazda yanındakinin duyacağı kadar gülmek"
  ], not: "Hanefî mezhebine göredir." },
  { baslik: "Namaz vakitleri ve rekâtları", tip: "tablo", ogeler: [
    ["Sabah", "2 sünnet + 2 farz", "4"],
    ["Öğle", "4 sünnet + 4 farz + 2 son sünnet", "10"],
    ["İkindi", "4 sünnet + 4 farz", "8"],
    ["Akşam", "3 farz + 2 sünnet", "5"],
    ["Yatsı", "4 sünnet + 4 farz + 2 son sünnet + 3 vitir (vacip)", "13"]
  ], not: "Farzlar toplam 17 rekâttır. Yeni başlıyorsan önce farzları kılmaya odaklanabilirsin." },
  { baslik: "Namaz nasıl kılınır? (2 rekât)", tip: "adim", ogeler: [
    "Kıbleye dönülür, kalpten niyet edilir: \"Niyet ettim Allah rızası için bugünkü sabah namazının farzını kılmaya.\"",
    "Eller kulak hizasına kaldırılarak \"Allâhü ekber\" denir (iftitah tekbiri), eller göbek altında bağlanır.",
    "Sübhâneke, Eûzü-Besmele, Fâtiha ve ardından kısa bir sure (ör. İhlâs) okunur.",
    "\"Allâhü ekber\" diyerek rükûya eğilinir, üç kez \"Sübhâne rabbiyel-azîm\" denir.",
    "\"Semiallâhü limen hamideh\" diyerek doğrulunur, \"Rabbenâ lekel-hamd\" denir.",
    "\"Allâhü ekber\" diyerek secdeye gidilir, üç kez \"Sübhâne rabbiyel-a'lâ\" denir. Kısa bir oturuştan sonra ikinci secde yapılır.",
    "İkinci rekât için ayağa kalkılır; Besmele, Fâtiha ve bir sure okunur, rükû ve secdeler tekrarlanır.",
    "Oturulur; Ettehiyyâtü, Allâhümme salli, Allâhümme bârik ve Rabbenâ duaları okunur.",
    "Önce sağa, sonra sola \"Esselâmü aleyküm ve rahmetullâh\" diyerek selam verilir."
  ], not: "Ezberlemediğin dualar için \"Dualar\" bölümüne bak. Ezberleyene kadar bildiğin kadarıyla kılman da makbuldür; öğrenmeye devam et." },
  { baslik: "Allah'ın güzel isimlerinden (Esmâ-i Hüsnâ)", tip: "tablo", ogeler: [
    ["Er-Rahmân", "الرَّحْمَٰنُ", "Dünyada bütün varlıklara merhamet eden"],
    ["Er-Rahîm", "الرَّحِيمُ", "Ahirette müminlere merhamet eden"],
    ["El-Ğafûr", "الْغَفُورُ", "Günahları çokça bağışlayan"],
    ["El-Vedûd", "الْوَدُودُ", "Kullarını seven, sevilmeye layık olan"],
    ["Es-Selâm", "السَّلَامُ", "Esenlik veren, her türlü kusurdan uzak"],
    ["El-Kerîm", "الْكَرِيمُ", "Cömert, ikramı bol olan"],
    ["Er-Rezzâk", "الرَّزَّاقُ", "Bütün canlıların rızkını veren"],
    ["El-Hakîm", "الْحَكِيمُ", "Her işi hikmetli olan"],
    ["El-Latîf", "اللَّطِيفُ", "Lütufkâr, en ince şeyleri bilen"],
    ["Es-Sabûr", "الصَّبُورُ", "Çok sabırlı, cezada acele etmeyen"]
  ], not: "\"En güzel isimler Allah'ındır; O'na bu isimlerle dua edin.\" (A'râf 7/180)" }
];

// Günlük görev havuzu. oto: uygulamada yapılınca kendiliğinden işaretlenir.
window.GOREVLER = [
  { id: "g-ayet", ad: "Günün ayetini oku ve tefsirine bak", xp: 10, oto: "ayet", sabit: true },
  { id: "g-hadis", ad: "Günün hadisini oku", xp: 10, oto: "hadis", sabit: true },
  { id: "g-elifba", ad: "Elif-Ba'dan bir alıştırma yap", xp: 20, oto: "elifba", sabit: true },
  { id: "g-zikir", ad: "33 kez tesbih çek", xp: 10, oto: "zikir" },
  { id: "g-hikaye", ad: "Bir hikâye oku", xp: 15, oto: "hikaye" },
  { id: "g-sure", ad: "Bir kısa surenin okunuşunu ve mealini oku", xp: 15, oto: "sure" },
  { id: "g-dua", ad: "Bir dua öğren ya da tekrar et", xp: 10, oto: "dua" },
  { id: "g-tebessum", ad: "Birine gülümse; tebessüm sadakadır", xp: 5 },
  { id: "g-anne", ad: "Anneni ya da babanı ara, hatırını sor", xp: 10 },
  { id: "g-sadaka", ad: "Küçük de olsa bir sadaka ver", xp: 10 },
  { id: "g-dil", ad: "Bugün kimsenin arkasından konuşma", xp: 10 },
  { id: "g-sukur", ad: "Bugün şükrettiğin üç şeyi düşün", xp: 5 },
  { id: "g-besmele", ad: "Yemeğe besmeleyle başla, hamd ile bitir", xp: 5 },
  { id: "g-temizlik", ad: "Abdestli olmaya çalış", xp: 10 },
  { id: "g-istigfar", ad: "Yatmadan önce günün muhasebesini yap", xp: 10 },
  { id: "g-ogret", ad: "Öğrendiğin bir şeyi birine anlat", xp: 15 },
  { id: "g-akraba", ad: "Uzun zamandır görüşmediğin bir akrabana mesaj at", xp: 10 },
  { id: "g-ihlas", ad: "Yatmadan önce İhlâs, Felak ve Nâs'ı oku", xp: 10 }
];

// Ruh hâline göre öneri etiketleri
window.HALLER = [
  { id: "uzgun", ad: "Üzgünüm", k: ["umut", "sabir"] },
  { id: "kaygili", ad: "Kaygılıyım", k: ["kaygi", "tevekkul"] },
  { id: "ofkeli", ad: "Öfkeliyim", k: ["ofke", "merhamet"] },
  { id: "sukur", ad: "Şükür doluyum", k: ["sukur"] },
  { id: "pisman", ad: "Pişmanım", k: ["tevbe"] },
  { id: "merak", ad: "Öğrenmek istiyorum", k: ["ilim"] },
  { id: "yalniz", ad: "Yalnız hissediyorum", k: ["kaygi", "dua", "kardeslik"] },
  { id: "aile", ad: "Ailemi düşünüyorum", k: ["aile"] }
];

window.ILGILER = [
  ["sabir", "Sabır"], ["sukur", "Şükür"], ["umut", "Umut"], ["ilim", "İlim"],
  ["ahlak", "Güzel ahlak"], ["aile", "Aile"], ["dua", "Dua"], ["tevbe", "Tövbe"],
  ["merhamet", "Merhamet"], ["tevekkul", "Tevekkül"], ["kardeslik", "Kardeşlik"], ["ibadet", "İbadet"]
];
