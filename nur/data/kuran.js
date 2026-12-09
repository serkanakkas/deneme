// Kur'an-ı Kerim: kısa sureler ve seçme ayetler.
// Mealler anlamı aktarmak için sade Türkçeyle verilmiştir; tefsir notları klasik
// tefsirlerde (Taberî, İbn Kesîr) ve Diyanet'in "Kur'an Yolu" tefsirinde yer alan
// yaygın açıklamaların kısa özetleridir. Ayrıntı için kuran.diyanet.gov.tr önerilir.
window.KURAN = {
  sureler: [
    {
      no: 1, ad: "Fâtiha", anlam: "Açılış", yer: "Mekke", besmeleAyet: true,
      giris: "Kur'an'ın ilk suresi ve her namazın her rekâtında okunan dua. Hz. Peygamber onu \"Kur'an'ın anası\" (Ümmü'l-Kur'an) olarak anmıştır.",
      ayetler: [
        ["بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", "Bismillâhirrahmânirrahîm.", "Rahmân ve Rahîm olan Allah'ın adıyla."],
        ["الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", "Elhamdü lillâhi rabbil'âlemîn.", "Hamd, âlemlerin Rabbi olan Allah'a mahsustur."],
        ["الرَّحْمَٰنِ الرَّحِيمِ", "Errahmânirrahîm.", "O, Rahmân'dır, Rahîm'dir."],
        ["مَالِكِ يَوْمِ الدِّينِ", "Mâliki yevmiddîn.", "Din gününün (hesap gününün) sahibidir."],
        ["إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", "İyyâke na'büdü ve iyyâke neste'în.", "Rabbimiz! Yalnız sana kulluk eder, yalnız senden yardım dileriz."],
        ["اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", "İhdinas-sırâtal-müstakîm.", "Bizi dosdoğru yola ilet."],
        ["صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", "Sırâtallezîne en'amte aleyhim ğayril-mağdûbi aleyhim veled-dâllîn.", "Nimet verdiklerinin yoluna; gazaba uğrayanların ve yolunu şaşıranların yoluna değil."]
      ],
      tefsir: [
        "Sure üç bölümden oluşur: Allah'ı tanıtan ve öven ilk dört ayet, kul ile Allah arasındaki ahdi dile getiren beşinci ayet ve kulun dileğini içeren son iki ayet.",
        "\"Rahmân\" Allah'ın bütün varlıkları kuşatan rahmetini, \"Rahîm\" ise müminlere ahirette de devam edecek özel merhametini anlatır. Böylece sure korkudan önce merhametle başlar.",
        "\"Yalnız sana kulluk eder, yalnız senden yardım dileriz\" ayeti, ibadetin ve gerçek güvenin yalnızca Allah'a yöneltilmesi demek olan tevhidin özüdür. Ayetin çoğul olması (\"ederiz\") müminin ibadette bir topluluğun parçası olduğunu hatırlatır.",
        "\"Sırât-ı müstakîm\", inanç ve davranışta aşırılıklardan uzak, peygamberlerin ve salih insanların yürüdüğü dengeli yoldur. Bir hadis-i kudsîde Allah, namazda Fâtiha okuyan kulun her ayetine karşılık verdiğini bildirir (Müslim)."
      ]
    },
    {
      no: 2, ad: "Âyetü'l-Kürsî", anlam: "Kürsî ayeti (Bakara 255)", yer: "Medine", ayetNo: 255, tekAyet: true,
      giris: "Bakara suresinin 255. ayeti. Allah'ın sıfatlarını en özlü biçimde anlatan ayettir; Hz. Peygamber onu Kur'an'ın en büyük ayeti olarak nitelemiştir (Müslim).",
      ayetler: [
        ["اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
         "Allâhü lâ ilâhe illâ hüvel-hayyül-kayyûm. Lâ te'huzühû sinetün ve lâ nevm. Lehû mâ fis-semâvâti ve mâ fil-ard. Men zellezî yeşfeu indehû illâ bi-iznih. Ya'lemü mâ beyne eydîhim ve mâ halfehüm. Ve lâ yühîtûne bi-şey'in min ilmihî illâ bimâ şâ'. Vesia kürsiyyühüs-semâvâti vel-ard. Ve lâ yeûdühû hıfzuhumâ. Ve hüvel-aliyyül-azîm.",
         "Allah, O'ndan başka ilah yoktur. Diridir; her şeyi ayakta tutan ve yöneten O'dur. O'nu ne uyuklama tutar ne uyku. Göklerdeki ve yerdeki her şey O'nundur. İzni olmadan O'nun katında kim şefaat edebilir? O, insanların önlerindekini ve arkalarındakini bilir. Onlar O'nun ilminden, kendisinin dilediği kadarı dışında hiçbir şeyi kavrayamazlar. O'nun kürsüsü gökleri ve yeri kaplamıştır. Onları koruyup gözetmek O'na ağır gelmez. O, yücedir, büyüktür."]
      ],
      tefsir: [
        "\"Hayy\" (diri) ve \"Kayyûm\" (her şeyi ayakta tutan) isimleri ayetin merkezidir: varlığı kimseye bağlı olmayan ve her şeyin varlığı kendisine bağlı olan bir Rab.",
        "\"Uyuklama ve uyku tutmaz\" ifadesi, Allah'ın kâinatı bir an bile gözetimsiz bırakmadığını anlatır. Bu, kaygılı bir insan için büyük bir güven kaynağıdır.",
        "\"Kürsî\" kelimesini bazı müfessirler Allah'ın ilmi, bazıları ise hükümranlığı ve kudreti olarak yorumlamıştır. Her iki yorumda da anlatılan, Allah'ın bilgisinin ve egemenliğinin her şeyi kuşattığıdır.",
        "Hz. Peygamber, yatmadan önce Âyetü'l-Kürsî okuyan kişinin sabaha kadar Allah'ın koruması altında olacağını bildirmiştir (Buhârî)."
      ]
    },
    {
      no: 103, ad: "Asr", anlam: "Zaman", yer: "Mekke",
      giris: "Üç ayetlik bu kısa sure, İmam Şâfiî'nin ifadesiyle \"insanlar yalnız bu sureyi düşünselerdi onlara yeterdi\" denecek kadar kapsamlıdır.",
      ayetler: [
        ["وَالْعَصْرِ", "Vel-asr.", "Asra (zamana) yemin olsun ki,"],
        ["إِنَّ الْإِنسَانَ لَفِي خُسْرٍ", "İnnel-insâne lefî husr.", "İnsan gerçekten ziyandadır."],
        ["إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ", "İllellezîne âmenû ve amilüs-sâlihâti ve tevâsav bil-hakkı ve tevâsav bis-sabr.", "Ancak iman edip iyi işler yapanlar, birbirlerine hakkı ve sabrı tavsiye edenler başka."]
      ],
      tefsir: [
        "Allah'ın zamana yemin etmesi, insanın sermayesinin zaman olduğuna dikkat çeker. Her geçen an, buz satan birinin elindeki buz gibi erir.",
        "Kurtuluşun dört şartı sayılır: iman, salih amel, hakkı tavsiye etmek ve sabrı tavsiye etmek. Son ikisinin \"birbirine\" kalıbında olması, kurtuluşun yalnız başına değil, birbirini iyiye teşvik eden bir toplulukla mümkün olduğunu gösterir.",
        "Sahabenin, ayrılırken birbirlerine bu sureyi okudukları rivayet edilir (Taberânî)."
      ]
    },
    {
      no: 105, ad: "Fîl", anlam: "Fil", yer: "Mekke",
      giris: "Hz. Peygamber'in doğduğu yıl (571) Yemen valisi Ebrehe'nin fillerle Kâbe'yi yıkmaya gelmesini ve ordusunun helak edilişini anlatır. O yıla \"Fil Yılı\" denir.",
      ayetler: [
        ["أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ", "Elem tera keyfe feale rabbüke bi-ashâbil-fîl.", "Rabbinin fil sahiplerine ne yaptığını görmedin mi?"],
        ["أَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ", "Elem yec'al keydehüm fî tadlîl.", "Onların tuzaklarını boşa çıkarmadı mı?"],
        ["وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ", "Ve ersele aleyhim tayran ebâbîl.", "Üzerlerine sürü sürü kuşlar gönderdi."],
        ["تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ", "Termîhim bi-hicâratin min siccîl.", "Onlara pişmiş çamurdan taşlar atıyorlardı."],
        ["فَجَعَلَهُمْ كَعَصْفٍ مَّأْكُولٍ", "Fe cealehüm ke-asfin me'kûl.", "Sonunda onları yenmiş ekin yaprağı gibi yaptı."]
      ],
      tefsir: [
        "Sure, Mekkelilerin kendi gözleriyle gördüğü ya da babalarından dinlediği bir olayı hatırlatır: güçlü bir ordu, Kâbe'yi korumaya gücü yetmeyen bir şehre karşı ilahi bir müdahaleyle durdurulmuştur.",
        "Ders: Maddi güç ne kadar büyük olursa olsun, Allah'ın iradesine karşı duramaz. Kibirle yola çıkan, sonunda \"yenmiş ekin yaprağı\" gibi değersiz kalır."
      ]
    },
    {
      no: 106, ad: "Kureyş", anlam: "Kureyş kabilesi", yer: "Mekke",
      giris: "Fîl suresinin devamı gibidir. Kureyş'e, Kâbe sayesinde kavuştukları güven ve bolluğu hatırlatır.",
      ayetler: [
        ["لِإِيلَافِ قُرَيْشٍ", "Li-îlâfi kureyş.", "Kureyş'in alışkanlığı,"],
        ["إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ", "Îlâfihim rihleteş-şitâi ves-sayf.", "Kış ve yaz yolculuklarına alıştırılmaları için,"],
        ["فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ", "Felya'büdû rabbe hâzel-beyt.", "Bu evin (Kâbe'nin) Rabbine kulluk etsinler."],
        ["الَّذِي أَطْعَمَهُم مِّن جُوعٍ وَآمَنَهُم مِّنْ خَوْفٍ", "Ellezî et'amehüm min cû'in ve âmenehüm min havf.", "O ki onları açlıktan doyurdu ve korkudan emin kıldı."]
      ],
      tefsir: [
        "Kureyşliler kışın Yemen'e, yazın Şam'a ticaret kervanları gönderirdi. Kâbe'nin hizmetkârları oldukları için yollarda saygı görür, güvenle seyahat ederlerdi.",
        "Sure iki temel nimeti öne çıkarır: rızık (açlıktan doyurmak) ve güven (korkudan emin kılmak). Bu nimetlerin karşılığı, onları verene kulluktur. Bu, bugün sofrasında yemeği ve evinde huzuru olan herkes için de geçerli bir hatırlatmadır."
      ]
    },
    {
      no: 107, ad: "Mâûn", anlam: "Yardım", yer: "Mekke",
      giris: "İbadetin ahlakla, inancın merhametle birlikte olması gerektiğini çarpıcı biçimde anlatır.",
      ayetler: [
        ["أَرَأَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ", "Eraeytellezî yükezzibü bid-dîn.", "Dini yalanlayanı gördün mü?"],
        ["فَذَٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ", "Fezâlikellezî yedu'ul-yetîm.", "İşte o, yetimi itip kakar,"],
        ["وَلَا يَحُضُّ عَلَىٰ طَعَامِ الْمِسْكِينِ", "Ve lâ yehuddu alâ taâmil-miskîn.", "Yoksulu doyurmaya teşvik etmez."],
        ["فَوَيْلٌ لِّلْمُصَلِّينَ", "Fe veylün lil-musallîn.", "Vay haline o namaz kılanların ki,"],
        ["الَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ", "Ellezîne hüm an salâtihim sâhûn.", "Onlar namazlarından gafildirler,"],
        ["الَّذِينَ هُمْ يُرَاءُونَ", "Ellezîne hüm yürâûn.", "Onlar gösteriş yaparlar,"],
        ["وَيَمْنَعُونَ الْمَاعُونَ", "Ve yemneûnel-mâûn.", "Ve en küçük yardımı bile esirgerler."]
      ],
      tefsir: [
        "Sure, \"dini yalanlamayı\" yalnızca dille inkâr olarak değil, davranışla inkâr olarak da tanımlar: yetime kaba davranmak ve yoksulu umursamamak.",
        "\"Namazlarından gafil olanlar\" ifadesini müfessirler; namazı vaktinde kılmayan, özensiz kılan ya da namazın ahlaki sonuçlarını hayatına yansıtmayan kişiler olarak açıklamışlardır.",
        "\"Mâûn\" kelimesi tuz, su, kap kacak gibi komşular arasında ödünç verilen küçük eşyalar için kullanılırdı. Ayet, en ufak iyiliği bile esirgemeyi kınar."
      ]
    },
    {
      no: 108, ad: "Kevser", anlam: "Bol nimet", yer: "Mekke",
      giris: "Kur'an'ın en kısa suresi. Oğullarının vefatı üzerine \"soyu kesik\" diye alay edilen Hz. Peygamber'i teselli eder.",
      ayetler: [
        ["إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", "İnnâ a'taynâkel-kevser.", "Şüphesiz biz sana Kevser'i verdik."],
        ["فَصَلِّ لِرَبِّكَ وَانْحَرْ", "Fe salli li-rabbike venhar.", "Öyleyse Rabbin için namaz kıl ve kurban kes."],
        ["إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", "İnne şânieke hüvel-ebter.", "Asıl soyu kesik olan, sana buğzedendir."]
      ],
      tefsir: [
        "\"Kevser\" sözlükte \"çok fazla hayır\" demektir. Hadislerde cennetteki bir ırmak ve havuz olarak açıklanmıştır (Müslim); müfessirler ayrıca peygamberlik, Kur'an ve ümmetin çokluğu gibi bütün nimetleri kapsadığını söyler.",
        "Bugün Hz. Peygamber milyarlarca insan tarafından sevgiyle anılırken, ona \"ebter\" diyenlerin adı yalnızca bu surede geçer. Sure, insanların alayına değil Allah'ın vaadine bakmayı öğretir."
      ]
    },
    {
      no: 109, ad: "Kâfirûn", anlam: "İnkârcılar", yer: "Mekke",
      giris: "Mekkeli müşrikler \"Bir yıl sen bizim ilahlarımıza tap, bir yıl biz senin Rabbine tapalım\" teklifinde bulununca indi.",
      ayetler: [
        ["قُلْ يَا أَيُّهَا الْكَافِرُونَ", "Kul yâ eyyühel-kâfirûn.", "De ki: Ey inkârcılar!"],
        ["لَا أَعْبُدُ مَا تَعْبُدُونَ", "Lâ a'büdü mâ ta'büdûn.", "Ben sizin taptıklarınıza tapmam."],
        ["وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ", "Ve lâ entüm âbidûne mâ a'büd.", "Siz de benim kulluk ettiğime kulluk etmiyorsunuz."],
        ["وَلَا أَنَا عَابِدٌ مَّا عَبَدتُّمْ", "Ve lâ ene âbidün mâ abedtüm.", "Ben de sizin taptıklarınıza tapacak değilim."],
        ["وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ", "Ve lâ entüm âbidûne mâ a'büd.", "Siz de benim kulluk ettiğime kulluk edecek değilsiniz."],
        ["لَكُمْ دِينُكُمْ وَلِيَ دِينِ", "Leküm dînüküm veliye dîn.", "Sizin dininiz size, benim dinim banadır."]
      ],
      tefsir: [
        "Sure, inançta pazarlık olmayacağını açıkça ilan eder: tevhid ile şirk karıştırılamaz.",
        "Son ayet aynı zamanda bir hoşgörü ilkesidir: Kimse inancından ötürü zorlanmaz; herkes kendi seçiminin sorumluluğunu taşır. Bakara 256'daki \"Dinde zorlama yoktur\" ilkesiyle uyumludur."
      ]
    },
    {
      no: 110, ad: "Nasr", anlam: "Yardım", yer: "Medine",
      giris: "Mekke'nin fethinden sonra inen son surelerdendir. Sahabeden bazıları onu Hz. Peygamber'in vefatının yaklaştığının işareti olarak anlamıştır.",
      ayetler: [
        ["إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ", "İzâ câe nasrullâhi vel-feth.", "Allah'ın yardımı ve fetih geldiğinde,"],
        ["وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا", "Ve raeyten-nâse yedhulûne fî dînillâhi efvâcâ.", "Ve insanların bölük bölük Allah'ın dinine girdiğini gördüğünde,"],
        ["فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا", "Fe sebbih bi-hamdi rabbike vestağfirh. İnnehû kâne tevvâbâ.", "Rabbini hamd ile tesbih et ve O'ndan bağışlanma dile. Çünkü O, tövbeleri çok kabul edendir."]
      ],
      tefsir: [
        "Zafer anında bile emredilen şey övünmek değil; tesbih, hamd ve istiğfardır. Başarı insanın değil Allah'ın lütfudur.",
        "Hz. Âişe, bu sure indikten sonra Hz. Peygamber'in rükû ve secdelerde sıkça \"Sübhânekellâhümme rabbenâ ve bi-hamdik, Allâhümmağfirlî\" dediğini bildirir (Buhârî)."
      ]
    },
    {
      no: 112, ad: "İhlâs", anlam: "Samimiyet, tevhid", yer: "Mekke",
      giris: "Allah'ı tanıtan bu kısa sure, Hz. Peygamber tarafından Kur'an'ın üçte birine denk tutulmuştur (Buhârî).",
      ayetler: [
        ["قُلْ هُوَ اللَّهُ أَحَدٌ", "Kul hüvallâhü ehad.", "De ki: O, Allah'tır, birdir."],
        ["اللَّهُ الصَّمَدُ", "Allâhüs-samed.", "Allah sameddir (her şey O'na muhtaçtır, O hiçbir şeye muhtaç değildir)."],
        ["لَمْ يَلِدْ وَلَمْ يُولَدْ", "Lem yelid ve lem yûled.", "O doğurmamış ve doğmamıştır."],
        ["وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ", "Ve lem yekün lehû küfüven ehad.", "Hiçbir şey O'na denk değildir."]
      ],
      tefsir: [
        "Müşrikler \"Bize Rabbinin soyunu anlat\" dediklerinde indiği rivayet edilir. Cevap, Allah'ı her türlü benzetmeden arındırır.",
        "\"Ehad\" yalnızca sayıca bir olmayı değil, parçası, eşi ve benzeri olmayan bir birliği anlatır. \"Samed\" ise herkesin ihtiyacında yöneldiği, kendisi hiçbir şeye ihtiyaç duymayan demektir.",
        "Surenin adı \"İhlâs\"tır, çünkü onu anlayarak okuyan kişi inancını her türlü şirkten arındırmış (ihlaslı kılmış) olur."
      ]
    },
    {
      no: 113, ad: "Felak", anlam: "Sabah aydınlığı", yer: "Mekke",
      giris: "Nâs suresiyle birlikte \"Muavvizeteyn\" (iki sığınma suresi) diye anılır. Hz. Peygamber her gece yatmadan önce İhlâs, Felak ve Nâs'ı okuyup ellerine üfler, vücudunu sıvazlardı (Buhârî).",
      ayetler: [
        ["قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", "Kul eûzü bi-rabbil-felak.", "De ki: Sabahın Rabbine sığınırım,"],
        ["مِن شَرِّ مَا خَلَقَ", "Min şerri mâ halak.", "Yarattıklarının şerrinden,"],
        ["وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", "Ve min şerri ğâsikın izâ vekab.", "Karanlığı çöktüğünde gecenin şerrinden,"],
        ["وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", "Ve min şerrin-neffâsâti fil-ukad.", "Düğümlere üfleyenlerin şerrinden,"],
        ["وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", "Ve min şerri hâsidin izâ hased.", "Ve haset ettiğinde hasetçinin şerrinden."]
      ],
      tefsir: [
        "\"Felak\" karanlığı yarıp çıkan sabah aydınlığıdır. Karanlığı aydınlığa çeviren Rabbe sığınmak, her türlü korkunun bir sonu olduğunu hatırlatır.",
        "Surede dış kaynaklı kötülükler sayılır: yaratılmışların zararı, gecenin tehlikeleri, büyü ve kıskançlık. Mümin bunlardan korkuyla değil, Allah'a sığınarak korunur."
      ]
    },
    {
      no: 114, ad: "Nâs", anlam: "İnsanlar", yer: "Mekke",
      giris: "Kur'an'ın son suresi. Felak dış tehlikelerden, Nâs ise insanın içine düşen vesveselerden Allah'a sığınmayı öğretir.",
      ayetler: [
        ["قُلْ أَعُوذُ بِرَبِّ النَّاسِ", "Kul eûzü bi-rabbin-nâs.", "De ki: İnsanların Rabbine sığınırım,"],
        ["مَلِكِ النَّاسِ", "Melikin-nâs.", "İnsanların hükümdarına,"],
        ["إِلَٰهِ النَّاسِ", "İlâhin-nâs.", "İnsanların ilahına,"],
        ["مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", "Min şerril-vesvâsil-hannâs.", "O sinsi vesvesecinin şerrinden,"],
        ["الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", "Ellezî yüvesvisü fî sudûrin-nâs.", "O ki insanların gönüllerine vesvese verir,"],
        ["مِنَ الْجِنَّةِ وَالنَّاسِ", "Minel-cinneti ven-nâs.", "Cinlerden ve insanlardan."]
      ],
      tefsir: [
        "Allah üç sıfatla anılır: Rab (terbiye eden), Melik (hükümdar), İlah (ibadet edilen). Tek bir tehlikeye karşı üç kez sığınılması, vesvesenin ne kadar sinsi olduğunu gösterir.",
        "\"Hannâs\" sinip geri çekilen demektir. Müfessirler, insan Allah'ı andığında vesvesenin geri çekildiğini, gaflete düştüğünde ise geri döndüğünü söyler. Yani en iyi korunma zikirdir."
      ]
    }
  ],

  // Seçme ayetler: k = etiketler (kişiye özel öneriler için)
  ayetler: [
    { id: "a1", ref: "Bakara 2/286", s: 2, a: 286, k: ["umut", "sabir", "kaygi"],
      ar: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
      ok: "Lâ yükellifullâhü nefsen illâ vüs'ahâ.",
      tr: "Allah hiç kimseye gücünün yetmeyeceği bir yük yüklemez.",
      tf: "Bu ayet hem bir teselli hem bir ölçüdür. Karşılaştığın sınav ne kadar ağır görünürse görünsün, onu taşıyabilecek güç sana verilmiştir. Aynı zamanda dinin emirleri de insanın gücünü aşmaz; hasta oturarak namaz kılar, yolcu orucunu erteler." },
    { id: "a2", ref: "İnşirâh 94/5-6", s: 94, a: 5, k: ["umut", "sabir", "kaygi"],
      ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      ok: "Fe inne me'al usri yüsrâ. İnne me'al usri yüsrâ.",
      tr: "Şüphesiz zorlukla beraber bir kolaylık vardır. Gerçekten de zorlukla beraber bir kolaylık vardır.",
      tf: "Ayet \"zorluktan sonra\" değil \"zorlukla beraber\" der: kolaylık zorluğun içinde gizlidir. Arap dili açısından \"el-usr\" (zorluk) belirli, \"yüsr\" (kolaylık) belirsiz gelmiştir; İbn Abbas bundan \"bir zorluk iki kolaylığa galip gelemez\" sonucunu çıkarmıştır." },
    { id: "a3", ref: "Ra'd 13/28", s: 13, a: 28, k: ["kaygi", "dua", "ibadet"],
      ar: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      ok: "Elâ bi-zikrillâhi tatmeinnül-kulûb.",
      tr: "Bilin ki kalpler ancak Allah'ı anmakla huzur bulur.",
      tf: "Zikir yalnızca dille tesbih çekmek değildir; namaz, Kur'an okumak, dua ve her işte Allah'ı hatırlamak da zikirdir. Ayet, insanın derinlerdeki huzursuzluğunun ilacını gösterir: Kalp, yaratıcısıyla bağ kurduğunda yerini bulur." },
    { id: "a4", ref: "Bakara 2/152", s: 2, a: 152, k: ["sukur", "ibadet", "dua"],
      ar: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ",
      ok: "Fezkürûnî ezkürküm veşkürû lî ve lâ tekfurûn.",
      tr: "Öyleyse beni anın ki ben de sizi anayım. Bana şükredin, nankörlük etmeyin.",
      tf: "Kulun Allah'ı anmasına karşılık Allah'ın kulu anması, ilişkinin karşılıklı olduğunu gösterir. Bir hadis-i kudsîde: \"Kulum beni içinden anarsa ben de onu kendi katımda anarım; bir topluluk içinde anarsa ben de onu daha hayırlı bir toplulukta anarım\" buyrulur (Buhârî)." },
    { id: "a5", ref: "Bakara 2/153", s: 2, a: 153, k: ["sabir", "ibadet", "kaygi"],
      ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
      ok: "Yâ eyyühellezîne âmenüsteînû bis-sabri ves-salâh. İnnallâhe meas-sâbirîn.",
      tr: "Ey iman edenler! Sabır ve namazla yardım dileyin. Şüphesiz Allah sabredenlerle beraberdir.",
      tf: "Zor zamanlar için iki dayanak gösterilir: içte sabır, dışta namaz. Hz. Peygamber'in de sıkıntılı bir işle karşılaştığında namaza durduğu rivayet edilir (Ebû Dâvûd). \"Allah sabredenlerle beraberdir\" ifadesi, yardımın ve desteğin O'ndan geleceğini müjdeler." },
    { id: "a6", ref: "Bakara 2/186", s: 2, a: 186, k: ["dua", "kaygi", "umut"],
      ar: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ",
      ok: "Ve izâ seeleke ibâdî annî fe innî karîb. Ucîbü da'veted-dâi izâ deân.",
      tr: "Kullarım sana beni sorarsa, ben çok yakınım. Bana dua edenin duasına karşılık veririm.",
      tf: "Kur'an'da \"sana soruyorlar, de ki...\" kalıbı sık geçer; burada ise \"de ki\" yoktur. Allah araya kimseyi koymadan doğrudan cevap verir: \"Ben yakınım.\" Dua için aracıya, özel bir yere ya da süslü sözlere gerek yoktur." },
    { id: "a7", ref: "Zümer 39/53", s: 39, a: 53, k: ["tevbe", "umut"],
      ar: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ",
      ok: "Kul yâ ibâdiyellezîne esrafû alâ enfüsihim lâ taknetû min rahmetillâh. İnnallâhe yağfiruz-zünûbe cemîâ. İnnehû hüvel-ğafûrur-rahîm.",
      tr: "De ki: Ey kendilerine karşı aşırı giden kullarım! Allah'ın rahmetinden ümit kesmeyin. Allah bütün günahları bağışlar. Çünkü O, çok bağışlayan, çok merhamet edendir.",
      tf: "Birçok âlim bu ayeti Kur'an'ın en ümit verici ayeti saymıştır. Günaha dalmış kişilere bile \"kullarım\" diye hitap edilir. Ayetin devamı tövbe edip Allah'a yönelmeyi şart koşar: kapı her zaman açıktır, yeter ki insan dönmek istesin." },
    { id: "a8", ref: "İbrâhîm 14/7", s: 14, a: 7, k: ["sukur"],
      ar: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
      ok: "Le in şekertüm le ezîdenneküm.",
      tr: "Andolsun, eğer şükrederseniz elbette size (nimetimi) artırırım.",
      tf: "Şükür üç şekilde olur: kalple nimetin Allah'tan geldiğini bilmek, dille onu ifade etmek, bedenle nimeti yerinde kullanmak. Ayet şükrün nimeti artırdığını garanti eder; bu artış bazen maddi, bazen gönül zenginliği ve huzur şeklinde olur." },
    { id: "a9", ref: "Talâk 65/2-3", s: 65, a: 2, k: ["tevekkul", "kaygi", "umut"],
      ar: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ ۚ وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
      ok: "Ve men yettekıllâhe yec'al lehû mahracâ. Ve yerzukhü min haysü lâ yahtesib. Ve men yetevekkel alallâhi fe hüve hasbüh.",
      tr: "Kim Allah'a karşı gelmekten sakınırsa, Allah ona bir çıkış yolu açar ve onu hiç ummadığı yerden rızıklandırır. Kim Allah'a tevekkül ederse, O ona yeter.",
      tf: "Takva, Allah'ın sınırlarını gözetmektir; tevekkül ise elinden geleni yaptıktan sonra sonucu Allah'a bırakmaktır. Hz. Peygamber, devesini bağlamadan Allah'a güvendiğini söyleyen adama \"Önce bağla, sonra tevekkül et\" demiştir (Tirmizî)." },
    { id: "a10", ref: "Hucurât 49/13", s: 49, a: 13, k: ["kardeslik", "ahlak"],
      ar: "يَا أَيُّهَا النَّاسُ إِنَّا خَلَقْنَاكُم مِّن ذَكَرٍ وَأُنثَىٰ وَجَعَلْنَاكُمْ شُعُوبًا وَقَبَائِلَ لِتَعَارَفُوا ۚ إِنَّ أَكْرَمَكُمْ عِندَ اللَّهِ أَتْقَاكُمْ",
      ok: "Yâ eyyühen-nâsü innâ halaknâküm min zekerin ve ünsâ ve cealnâküm şuûben ve kabâile li teârafû. İnne ekrameküm indallâhi etkâküm.",
      tr: "Ey insanlar! Sizi bir erkek ve bir kadından yarattık. Birbirinizle tanışasınız diye sizi milletlere ve kabilelere ayırdık. Allah katında en değerliniz, O'na karşı gelmekten en çok sakınanınızdır.",
      tf: "Ayet bütün insanlığa hitap eder. Irk, renk ve soy farklılıkları üstünlük için değil, tanışmak içindir. Değerin tek ölçüsü takvadır, onu da yalnızca Allah bilir. Veda Hutbesi'nde de \"Arap'ın Arap olmayana, Arap olmayanın Arap'a üstünlüğü yoktur\" buyrulmuştur." },
    { id: "a11", ref: "İsrâ 17/23", s: 17, a: 23, k: ["aile", "ahlak"],
      ar: "وَقَضَىٰ رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ وَبِالْوَالِدَيْنِ إِحْسَانًا",
      ok: "Ve kadâ rabbüke ellâ ta'büdû illâ iyyâhü ve bil-vâlideyni ihsânâ.",
      tr: "Rabbin, yalnız kendisine kulluk etmenizi ve anne babaya iyilik etmenizi kesin olarak emretti.",
      tf: "Anne babaya iyilik, tevhidin hemen ardından gelir. Ayetin devamında yaşlanan anne babaya \"öf\" bile denmemesi, onlara güzel söz söylenmesi ve \"Rabbim, onlar beni küçükken nasıl yetiştirdilerse sen de onlara merhamet et\" diye dua edilmesi istenir." },
    { id: "a12", ref: "Alak 96/1", s: 96, a: 1, k: ["ilim"],
      ar: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ",
      ok: "İkra' bismi rabbikellezî halak.",
      tr: "Yaratan Rabbinin adıyla oku!",
      tf: "Kur'an'ın inen ilk ayetidir. İlk emir \"oku\"dur. Ancak bu okuma, \"Rabbinin adıyla\" yapılan bir okumadır: Bilgi, yaratıcıyı tanımaya ve insanlığa faydaya yönelmelidir." },
    { id: "a13", ref: "Tâhâ 20/114", s: 20, a: 114, k: ["ilim", "dua"],
      ar: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
      ok: "Ve kul rabbi zidnî ilmâ.",
      tr: "Ve de ki: Rabbim, ilmimi artır.",
      tf: "Allah, Peygamberine bile bir şeyin artırılmasını istemeyi emrederken ilmi seçmiştir. Bu kısa dua, öğrenmeye başlamadan önce okunabilecek en güzel dualardandır." },
    { id: "a14", ref: "Duhâ 93/3-5", s: 93, a: 3, k: ["umut", "kaygi"],
      ar: "مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ۝ وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ ۝ وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ",
      ok: "Mâ veddeake rabbüke ve mâ kalâ. Ve lel-âhiretü hayrun leke minel-ûlâ. Ve le sevfe yu'tîke rabbüke fe terdâ.",
      tr: "Rabbin seni terk etmedi, sana darılmadı da. Elbette sonrası senin için öncekinden daha hayırlıdır. Rabbin sana verecek, sen de razı olacaksın.",
      tf: "Vahiy bir süre kesilince müşrikler \"Rabbi onu terk etti\" diye alay etmişti. Bu ayetler Hz. Peygamber'i teselli etmek için indi. Kendini yalnız ve unutulmuş hisseden her mümin için de bir teselli kaynağıdır." },
    { id: "a15", ref: "Âl-i İmrân 3/159", s: 3, a: 159, k: ["tevekkul"],
      ar: "فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ",
      ok: "Fe izâ azemte fe tevekkel alallâh. İnnallâhe yühibbül-mütevekkilîn.",
      tr: "Bir işe karar verdiğinde artık Allah'a güvenip dayan. Şüphesiz Allah, kendisine güvenip dayananları sever.",
      tf: "Ayetin başında Hz. Peygamber'e insanlarla istişare etmesi emredilir. Sıralama önemlidir: danış, karar ver, sonra tevekkül et. Tevekkül tembellik değil, çabadan sonraki teslimiyettir." },
    { id: "a16", ref: "Kâf 50/16", s: 50, a: 16, k: ["dua", "kaygi"],
      ar: "وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَرِيدِ",
      ok: "Ve nahnü akrabü ileyhi min hablil-verîd.",
      tr: "Biz ona şah damarından daha yakınız.",
      tf: "Allah'ın yakınlığı mekânla değil, ilim ve kudretle olan bir yakınlıktır. Ayetin başında \"İnsanın nefsinin ona neler fısıldadığını biliriz\" denir. Hiçbir duygun ve düşüncen O'ndan gizli değildir." },
    { id: "a17", ref: "Yûsuf 12/87", s: 12, a: 87, k: ["umut", "sabir"],
      ar: "وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ ۖ إِنَّهُ لَا يَيْأَسُ مِن رَّوْحِ اللَّهِ إِلَّا الْقَوْمُ الْكَافِرُونَ",
      ok: "Ve lâ te'yesû min ravhillâh. İnnehû lâ ye'yesü min ravhillâhi illel-kavmül-kâfirûn.",
      tr: "Allah'ın rahmetinden ümidinizi kesmeyin. Çünkü Allah'ın rahmetinden ancak inkârcılar ümit keser.",
      tf: "Bu sözler, oğulları Yusuf'u yıllardır kaybetmiş olan Hz. Yakub'a aittir. Gözleri ağlamaktan ağarmış bir baba, yine de çocuklarına ümidi öğütler. Ümitsizlik, Allah'ın gücünü ve merhametini küçümsemek anlamına geldiği için kınanmıştır." },
    { id: "a18", ref: "Fussilet 41/34", s: 41, a: 34, k: ["ahlak", "ofke", "merhamet"],
      ar: "ادْفَعْ بِالَّتِي هِيَ أَحْسَنُ فَإِذَا الَّذِي بَيْنَكَ وَبَيْنَهُ عَدَاوَةٌ كَأَنَّهُ وَلِيٌّ حَمِيمٌ",
      ok: "İdfa' billetî hiye ahsen. Fe izellezî beyneke ve beynehû adâvetün keennehû veliyyün hamîm.",
      tr: "Kötülüğü en güzel şekilde sav. O zaman seninle arasında düşmanlık bulunan kişi, sanki candan bir dost oluverir.",
      tf: "Kötülüğe kötülükle karşılık vermek hakkın olsa bile, Kur'an daha yüksek bir yol gösterir: iyilikle karşılık vermek. Ayetin devamında bunun ancak sabredenlere ve büyük bir nasibi olanlara verildiği söylenir." },
    { id: "a19", ref: "Âl-i İmrân 3/134", s: 3, a: 134, k: ["ofke", "merhamet", "ahlak"],
      ar: "الَّذِينَ يُنفِقُونَ فِي السَّرَّاءِ وَالضَّرَّاءِ وَالْكَاظِمِينَ الْغَيْظَ وَالْعَافِينَ عَنِ النَّاسِ ۗ وَاللَّهُ يُحِبُّ الْمُحْسِنِينَ",
      ok: "Ellezîne yünfikûne fis-serrâi ved-darrâi vel-kâzımînel-ğayza vel-âfîne anin-nâs. Vallâhü yühibbül-muhsinîn.",
      tr: "Onlar bollukta da darlıkta da Allah yolunda harcarlar, öfkelerini yutarlar ve insanları affederler. Allah da iyilik yapanları sever.",
      tf: "Üç basamak vardır: öfkeyi yutmak (tepki vermemek), affetmek (içte kin tutmamak) ve ihsan (üstüne bir de iyilik yapmak). Rivayete göre Ehl-i Beyt büyüklerinden birinin üzerine hizmetçisi yanlışlıkla sıcak yemek döker; hizmetçi bu ayeti basamak basamak okudukça efendisi her birine uyar: öfkesini yutar, affeder ve sonunda onu azat eder." },
    { id: "a20", ref: "Hucurât 49/12", s: 49, a: 12, k: ["ahlak", "kardeslik"],
      ar: "اجْتَنِبُوا كَثِيرًا مِّنَ الظَّنِّ إِنَّ بَعْضَ الظَّنِّ إِثْمٌ ۖ وَلَا تَجَسَّسُوا وَلَا يَغْتَب بَّعْضُكُم بَعْضًا",
      ok: "İctenibû kesîran minez-zann. İnne ba'daz-zanni ism. Ve lâ tecessesû ve lâ yağteb ba'duküm ba'dâ.",
      tr: "Zannın çoğundan kaçının; çünkü zannın bir kısmı günahtır. Birbirinizin kusurunu araştırmayın, birbirinizin arkasından çekiştirmeyin.",
      tf: "Ayet toplumu çürüten üç hastalığı sıralar: kötü zan, kusur araştırmak ve gıybet. Ayetin devamında gıybet, ölmüş kardeşinin etini yemeye benzetilir. Hz. Peygamber gıybeti \"kardeşini, hoşlanmayacağı bir şekilde anman\" diye tanımlamıştır (Müslim)." },
    { id: "a21", ref: "Nahl 16/97", s: 16, a: 97, k: ["umut", "ibadet"],
      ar: "مَنْ عَمِلَ صَالِحًا مِّن ذَكَرٍ أَوْ أُنثَىٰ وَهُوَ مُؤْمِنٌ فَلَنُحْيِيَنَّهُ حَيَاةً طَيِّبَةً",
      ok: "Men amile sâlihan min zekerin ev ünsâ ve hüve mü'minün fe le nuhyiyennehû hayâten tayyibeh.",
      tr: "Erkek veya kadın, kim mümin olarak iyi bir iş yaparsa, onu mutlaka güzel bir hayatla yaşatırız.",
      tf: "\"Hayât-ı tayyibe\" (güzel hayat) müfessirlerce kanaat, helal rızık, iç huzuru ve ibadetten alınan tat olarak açıklanmıştır. Ayet, kadın ve erkeğin Allah katında eşit karşılık göreceğini de açıkça belirtir." },
    { id: "a22", ref: "Furkân 25/63", s: 25, a: 63, k: ["ahlak", "ofke"],
      ar: "وَعِبَادُ الرَّحْمَٰنِ الَّذِينَ يَمْشُونَ عَلَى الْأَرْضِ هَوْنًا وَإِذَا خَاطَبَهُمُ الْجَاهِلُونَ قَالُوا سَلَامًا",
      ok: "Ve ibâdür-rahmânillezîne yemşûne alel-ardı hevnâ. Ve izâ hâtabehümül-câhilûne kâlû selâmâ.",
      tr: "Rahmân'ın kulları, yeryüzünde vakarla ve alçak gönüllülükle yürüyen kimselerdir. Kaba kimseler onlara laf attığında \"selam\" deyip geçerler.",
      tf: "Furkan suresinin sonundaki ayetler \"Rahmân'ın kulları\"nın özelliklerini sayar; bu ilki. Kibirsiz yürümek ve cahillerle tartışmaya girmemek, olgun bir müminin dış görünüşüdür." },
    { id: "a23", ref: "Bakara 2/201", s: 2, a: 201, k: ["dua"],
      ar: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
      ok: "Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr.",
      tr: "Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.",
      tf: "Hz. Peygamber'in en çok yaptığı dualardandır (Buhârî). Dünyayı ve ahireti birlikte isteyen dengeli bir duadır; İslam dünyadan kaçmayı değil, onu ahirete köprü yapmayı öğütler." },
    { id: "a24", ref: "Enbiyâ 21/87", s: 21, a: 87, k: ["tevbe", "dua", "kaygi"],
      ar: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
      ok: "Lâ ilâhe illâ ente sübhâneke innî küntü minez-zâlimîn.",
      tr: "Senden başka ilah yoktur. Seni her türlü eksiklikten tenzih ederim. Ben gerçekten kendine zulmedenlerden oldum.",
      tf: "Hz. Yunus'un balığın karnındaki duasıdır. Hz. Peygamber, sıkıntıdaki bir müslümanın bu duayla dua etmesi hâlinde Allah'ın mutlaka karşılık vereceğini bildirmiştir (Tirmizî). İçinde tevhid, tesbih ve hatayı kabul bir arada bulunur." },
    { id: "a25", ref: "Hadîd 57/4", s: 57, a: 4, k: ["kaygi", "tevekkul"],
      ar: "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ",
      ok: "Ve hüve measküm eyne mâ küntüm.",
      tr: "Nerede olursanız olun, O sizinle beraberdir.",
      tf: "Allah'ın beraberliği ilmi, gözetimi ve yardımıyladır. Bu bilinç hem bir güven hem bir sorumluluk duygusu verir: Yalnız değilsin ve yaptığın hiçbir şey gizli değil." },
    { id: "a26", ref: "Mülk 67/2", s: 67, a: 2, k: ["ibadet", "sabir"],
      ar: "الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا",
      ok: "Ellezî halakal-mevte vel-hayâte li yeblüveküm eyyüküm ahsenü amelâ.",
      tr: "O, hanginizin daha güzel iş yapacağını sınamak için ölümü ve hayatı yaratandır.",
      tf: "Ayet \"en çok iş\" değil \"en güzel iş\" der. Fudayl b. İyâz bunu \"en ihlaslı ve en doğru olan\" diye açıklamıştır: Allah rızası için yapılan ve doğru şekilde yapılan iş." },
    { id: "a27", ref: "Âl-i İmrân 3/139", s: 3, a: 139, k: ["umut", "sabir"],
      ar: "وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
      ok: "Ve lâ tehinû ve lâ tahzenû ve entümül-a'levne in küntüm mü'minîn.",
      tr: "Gevşemeyin, üzülmeyin. Eğer gerçekten inanıyorsanız, üstün olan sizsiniz.",
      tf: "Uhud savaşındaki yenilginin ardından inmiştir. Bir yenilgi her şeyin sonu değildir; iman sahibi düştüğü yerden kalkmasını bilir." },
    { id: "a28", ref: "Tevbe 9/40", s: 9, a: 40, k: ["kaygi", "tevekkul"],
      ar: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا",
      ok: "Lâ tahzen innallâhe meanâ.",
      tr: "Üzülme, Allah bizimle beraberdir.",
      tf: "Hicret sırasında Sevr mağarasında, müşrikler mağaranın ağzına kadar gelince Hz. Ebû Bekir endişelenmiş, Hz. Peygamber de ona bu sözle karşılık vermiştir. En çaresiz görünen anda bile Allah'ın yardımına güvenmenin örneğidir." },
    { id: "a29", ref: "Zâriyât 51/56", s: 51, a: 56, k: ["ibadet"],
      ar: "وَمَا خَلَقْتُ الْجِنَّ وَالْإِنسَ إِلَّا لِيَعْبُدُونِ",
      ok: "Ve mâ halaktül-cinne vel-inse illâ li ya'büdûn.",
      tr: "Ben cinleri ve insanları ancak bana kulluk etsinler diye yarattım.",
      tf: "Hayatın anlamı sorusuna Kur'an'ın en kısa cevabıdır. İbn Abbas \"kulluk etsinler\" ifadesini \"beni tanısınlar\" diye de açıklamıştır. Kulluk yalnızca namaz ve oruçla sınırlı değildir; Allah rızası gözetilen her iş ibadete dönüşür." },
    { id: "a30", ref: "Lokmân 31/18", s: 31, a: 18, k: ["ahlak", "aile"],
      ar: "وَلَا تُصَعِّرْ خَدَّكَ لِلنَّاسِ وَلَا تَمْشِ فِي الْأَرْضِ مَرَحًا ۖ إِنَّ اللَّهَ لَا يُحِبُّ كُلَّ مُخْتَالٍ فَخُورٍ",
      ok: "Ve lâ tusa'ır haddeke lin-nâsi ve lâ temşi fil-ardı merahâ. İnnallâhe lâ yühibbü külle muhtâlin fehûr.",
      tr: "İnsanlardan yüz çevirip onları küçümseme, yeryüzünde böbürlenerek yürüme. Çünkü Allah kendini beğenip övünen hiç kimseyi sevmez.",
      tf: "Lokman'ın oğluna öğütleri arasındadır (Lokmân 13-19). Bir babanın evladına bıraktığı bu öğütler; tevhid, anne babaya iyilik, namaz, sabır ve tevazu üzerine kurulu küçük bir ahlak kitabı gibidir." },
    { id: "a31", ref: "Rahmân 55/13", s: 55, a: 13, k: ["sukur"],
      ar: "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ",
      ok: "Fe bi eyyi âlâi rabbikümâ tükezzibân.",
      tr: "Öyleyse Rabbinizin hangi nimetlerini yalanlayabilirsiniz?",
      tf: "Rahmân suresinde 31 kez tekrarlanan bu ayet, her nimetin ardından insanı ve cinleri düşünmeye çağırır. Bir rivayete göre cinler bu ayeti duyunca \"Rabbimiz, nimetlerinden hiçbirini yalanlamayız, hamd sana mahsustur\" demişlerdir (Tirmizî)." },
    { id: "a32", ref: "Mâide 5/8", s: 5, a: 8, k: ["ahlak", "ofke"],
      ar: "وَلَا يَجْرِمَنَّكُمْ شَنَآنُ قَوْمٍ عَلَىٰ أَلَّا تَعْدِلُوا ۚ اعْدِلُوا هُوَ أَقْرَبُ لِلتَّقْوَىٰ",
      ok: "Ve lâ yecrimenneküm şeneânü kavmin alâ ellâ ta'dilû. İ'dilû hüve akrabü lit-takvâ.",
      tr: "Bir topluluğa olan kininiz sizi adaletsizliğe sürüklemesin. Adaletli olun; bu takvaya daha yakındır.",
      tf: "Adalet yalnızca sevdiklerimize karşı değil, hoşlanmadıklarımıza karşı da korunmalıdır. Öfke anında bile ölçüyü kaybetmemek, gerçek takvanın göstergesidir." },
    { id: "a33", ref: "Ankebût 29/69", s: 29, a: 69, k: ["ilim", "ibadet", "umut"],
      ar: "وَالَّذِينَ جَاهَدُوا فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا ۚ وَإِنَّ اللَّهَ لَمَعَ الْمُحْسِنِينَ",
      ok: "Vellezîne câhedû fînâ le nehdiyennehüm sübülenâ. Ve innallâhe le meal-muhsinîn.",
      tr: "Bizim uğrumuzda çaba gösterenleri elbette yollarımıza ileteceğiz. Şüphesiz Allah iyilik yapanlarla beraberdir.",
      tf: "Cihad kelimesinin kökü \"cehd\", yani çaba harcamaktır. Ayet, Allah'ı tanımak ve doğru yaşamak için emek veren herkese yol gösterileceğini vaat eder. Şu an Elif-Ba öğrenmeye çalışman da bu çabanın bir parçasıdır." }
  ]
};
