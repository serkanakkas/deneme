"""Ham kaynaklardan data/countries.js dosyasını üretir.

Kaynaklar (indirme adresleri README.md'de):
  countries.json  - mledoze/countries (ODbL)
  pop.csv         - datasets/population (Dünya Bankası)
  gdp.csv         - datasets/gdp (Dünya Bankası)
  cities500.json  - lmfmaier/cities-json (GeoNames, CC BY 4.0)

Kullanım: python3 tools/build_data.py <kaynak_klasörü>
"""
import csv, json, sys, os, collections

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "countries.js")

REGION = {"Europe": "Avrupa", "Asia": "Asya", "Africa": "Afrika", "Americas": "Amerika",
          "Oceania": "Okyanusya", "Antarctic": "Antarktika"}
SUBREGION = {
    "Eastern Africa": "Doğu Afrika", "Western Africa": "Batı Afrika", "Southern Africa": "Güney Afrika",
    "Northern Africa": "Kuzey Afrika", "Middle Africa": "Orta Afrika",
    "Eastern Europe": "Doğu Avrupa", "Central Europe": "Orta Avrupa", "Southern Europe": "Güney Avrupa",
    "Western Europe": "Batı Avrupa", "Northern Europe": "Kuzey Avrupa", "Southeast Europe": "Güneydoğu Avrupa",
    "Eastern Asia": "Doğu Asya", "Southern Asia": "Güney Asya", "Central Asia": "Orta Asya",
    "Western Asia": "Batı Asya", "South-Eastern Asia": "Güneydoğu Asya",
    "North America": "Kuzey Amerika", "South America": "Güney Amerika", "Central America": "Orta Amerika",
    "Caribbean": "Karayipler", "Melanesia": "Melanezya", "Micronesia": "Mikronezya", "Polynesia": "Polinezya",
    "Australia and New Zealand": "Avustralya ve Yeni Zelanda", "": "",
}
LANG = {
    "English": "İngilizce", "French": "Fransızca", "Arabic": "Arapça", "Spanish": "İspanyolca",
    "Portuguese": "Portekizce", "Russian": "Rusça", "Dutch": "Felemenkçe", "German": "Almanca",
    "Chinese": "Çince", "Italian": "İtalyanca", "Swahili": "Svahili", "Swedish": "İsveççe",
    "Guaraní": "Guarani", "Samoan": "Samoaca", "Serbian": "Sırpça", "Malay": "Malayca", "Tamil": "Tamilce",
    "Turkmen": "Türkmence", "Albanian": "Arnavutça", "Croatian": "Hırvatça", "Norwegian": "Norveççe",
    "Greek": "Yunanca", "Turkish": "Türkçe", "Slovak": "Slovakça", "Danish": "Danca", "Berber": "Berberice",
    "Korean": "Korece", "Afrikaans": "Afrikanca", "Pashto": "Peştuca", "Catalan": "Katalanca",
    "Armenian": "Ermenice", "Azerbaijani": "Azerbaycan Türkçesi", "Bengali": "Bengalce",
    "Bulgarian": "Bulgarca", "Bosnian": "Boşnakça", "Belarusian": "Belarusça", "Czech": "Çekçe",
    "Estonian": "Estonca", "Amharic": "Amharca", "Finnish": "Fince", "Georgian": "Gürcüce",
    "Hungarian": "Macarca", "Indonesian": "Endonezce", "Hindi": "Hintçe", "Irish": "İrlandaca",
    "Persian (Farsi)": "Farsça", "Hebrew": "İbranice", "Icelandic": "İzlandaca", "Japanese": "Japonca",
    "Kazakh": "Kazakça", "Kyrgyz": "Kırgızca", "Khmer": "Kmerce", "Lao": "Laoca", "Lithuanian": "Litvanca",
    "Luxembourgish": "Lüksemburgca", "Latvian": "Letonca", "Macedonian": "Makedonca", "Maltese": "Maltaca",
    "Burmese": "Birmanca", "Montenegrin": "Karadağca", "Mongolian": "Moğolca", "Nepali": "Nepalce",
    "Urdu": "Urduca", "Filipino": "Filipince", "Polish": "Lehçe", "Romanian": "Rumence",
    "Somali": "Somalice", "Slovene": "Slovence", "Thai": "Tayca", "Tajik": "Tacikçe", "Ukrainian": "Ukraynaca",
    "Uzbek": "Özbekçe", "Latin": "Latince", "Vietnamese": "Vietnamca", "Kurdish": "Kürtçe",
    "Sorani": "Kürtçe (Sorani)", "Aramaic": "Aramice", "Moldavian": "Moldovca", "Sinhala": "Seylanca",
    "Malagasy": "Malgaşça", "Dari": "Darice", "Tigrinya": "Tigrinya", "Swiss German": "İsviçre Almancası",
    "Norwegian Nynorsk": "Norveççe (Nynorsk)", "Norwegian Bokmål": "Norveççe (Bokmål)", "Zulu": "Zuluca",
    "Xhosa": "Xhosa", "Māori": "Maorice", "Quechua": "Keçuva", "Aymara": "Aymara", "Haitian Creole": "Haiti Kreolü",
}
CUR = {
    "Euro": "Avro", "United States dollar": "ABD doları", "Turkish lira": "Türk lirası",
    "British pound": "İngiliz sterlini", "Japanese yen": "Japon yeni", "Chinese yuan": "Çin yuanı",
    "Russian ruble": "Rus rublesi", "Indian rupee": "Hint rupisi", "Swiss franc": "İsviçre frangı",
    "Canadian dollar": "Kanada doları", "Australian dollar": "Avustralya doları",
    "West African CFA franc": "Batı Afrika CFA frangı", "Central African CFA franc": "Orta Afrika CFA frangı",
    "Eastern Caribbean dollar": "Doğu Karayip doları", "Saudi riyal": "Suudi riyali",
    "Brazilian real": "Brezilya reali", "Mexican peso": "Meksika pesosu", "South Korean won": "Güney Kore wonu",
    "New Zealand dollar": "Yeni Zelanda doları", "Danish krone": "Danimarka kronu",
    "Norwegian krone": "Norveç kronu", "Swedish krona": "İsveç kronu", "Egyptian pound": "Mısır lirası",
    "Iranian rial": "İran riyali", "Azerbaijani manat": "Azerbaycan manatı", "South African rand": "Güney Afrika randı",
}

def bas_harf(s):
    """Kaynakta küçük harfle başlayan Türkçe adları düzeltir (ör. 'çin' -> 'Çin')."""
    return s[:1].replace("i", "İ").upper() + s[1:] if s else s


def latest(path):
    out = {}
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            try:
                y, v = int(r["Year"]), float(r["Value"])
            except (ValueError, KeyError):
                continue
            k = r["Country Code"]
            if k not in out or y > out[k][0]:
                out[k] = (y, v)
    return out

pop = latest(os.path.join(SRC, "pop.csv"))
gdp = latest(os.path.join(SRC, "gdp.csv"))

cities = collections.defaultdict(list)
for c in json.load(open(os.path.join(SRC, "cities500.json"), encoding="utf-8")):
    try:
        p = int(c["pop"])
    except (ValueError, TypeError):
        continue
    if p > 0:
        cities[c["country"]].append((p, c["name"], c.get("admin1") or ""))

result = []
for c in json.load(open(os.path.join(SRC, "countries.json"), encoding="utf-8")):
    iso2, iso3 = c["cca2"], c["cca3"]
    tr = c["translations"].get("tur", {})
    seen, top = set(), []
    for p, n, a in sorted(cities.get(iso2, []), reverse=True):
        if n in seen:
            continue
        seen.add(n)
        top.append([n, p, a])
        if len(top) == 12:
            break
    idd = c.get("idd", {})
    sfx = idd.get("suffixes") or [""]
    result.append({
        "id": iso2, "iso3": iso3,
        "ad": bas_harf(tr.get("common") or c["name"]["common"]),
        "resmi": bas_harf(tr.get("official") or c["name"]["official"]),
        "en": c["name"]["common"],
        "bayrak": c.get("flag", ""),
        "baskent": c.get("capital", []),
        "kita": REGION.get(c["region"], c["region"]),
        "bolge": SUBREGION.get(c["subregion"], c["subregion"]),
        "diller": [LANG.get(v, v) for v in c["languages"].values()],
        "para": [{"kod": k, "ad": CUR.get(v.get("name", ""), v.get("name", "")), "sembol": v.get("symbol", "")}
                 for k, v in c.get("currencies", {}).items()],
        "yuzolcum": c.get("area"),
        "nufus": round(pop[iso3][1]) if iso3 in pop else None,
        "nufusYil": pop[iso3][0] if iso3 in pop else None,
        "gsyih": round(gdp[iso3][1]) if iso3 in gdp else None,
        "gsyihYil": gdp[iso3][0] if iso3 in gdp else None,
        "konum": c.get("latlng"),
        "komsular": c.get("borders", []),
        "kiyi": not c.get("landlocked", False),
        "telefon": (idd.get("root", "") + sfx[0]) if len(sfx) == 1 else idd.get("root", ""),
        "alanAdi": (c.get("tld") or [""])[0],
        "bagimsiz": bool(c.get("independent")),
        "bm": bool(c.get("unMember")),
        "sehirler": top,
    })

result.sort(key=lambda x: x["id"])
with open(OUT, "w", encoding="utf-8") as f:
    f.write("// Otomatik üretildi: tools/build_data.py — elle düzenlemeyin.\n")
    f.write("window.ULKELER = ")
    json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print(len(result), "ülke;", sum(1 for r in result if r["nufus"]), "nüfuslu;",
      sum(1 for r in result if r["sehirler"]), "şehirli ->", os.path.getsize(OUT), "bayt")
