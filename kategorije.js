// Kategorije modova za FS25: glavna | slika | hr | de | en, ispod nje podkategorije: id | hr | de | en
const TXT = `
traktori|traktori|Traktori|Traktoren|Tractors
 mali|Mali traktori|Kleine Traktoren|Small tractors
 srednji|Srednji traktori|Mittlere Traktoren|Medium tractors
 veliki|Veliki traktori|Große Traktoren|Large tractors
zetva|kombajni|Žetva i silaža|Ernte & Häckseln|Combine & forage harvesting
 kombajni|Kombajni|Mähdrescher|Combine harvesters
 silazni|Silažni kombajni|Feldhäcksler|Forage harvesters
 hederi|Hederi|Schneidwerke|Headers
 prikolice-hederi|Prikolice za hedere|Schneidwerkswagen|Header trailers
prikolice|prikolice|Prikolice|Anhänger|Trailers
 prikolice|Prikolice|Anhänger|Trailers
 samoutovarne|Samoutovarne prikolice|Ladewagen|Forage wagons
 pretovarne|Pretovarne prikolice|Überladewagen|Auger wagons
 niskopodne|Niskopodne prikolice|Tieflader|Low loaders
 poluprikolice|Poluprikolice|Auflieger|Semi-trailers
vozila|kamioni|Vozila|Fahrzeuge|Vehicles
 kamioni|Kamioni|LKW|Trucks
 auti|Automobili|Autos|Cars
 ostala|Ostala vozila|Andere Fahrzeuge|Other vehicles
obrada|prikljucci|Obrada tla i sjetva|Bodenbearbeitung & Saat|Field work
 plugovi|Plugovi|Pflüge|Plows
 kultivatori|Kultivatori|Grubber|Cultivators
 podrivaci|Podrivači|Tiefenlockerer|Subsoilers
 drljace|Drljače|Eggen|Harrows
 sadilice|Sadilice|Pflanzmaschinen|Planters
 sijacice|Sijačice|Sämaschinen|Seeders
 valjci|Valjci|Walzen|Rollers
 stihalice|Štihalice|Spatenmaschinen|Spading machines
 kamenje|Skupljači kamenja|Steinsammler|Stone pickers
gnojidba|prikljucci|Gnojidba i zaštita|Düngung & Pflanzenschutz|Fertilizing & spraying
 stajnjak|Rasipači stajnjaka|Miststreuer|Manure spreaders
 gnojnica|Cisterne za gnojnicu|Güllefässer|Slurry tanks
 rasipaci|Rasipači gnojiva|Düngerstreuer|Fertilizer spreaders
 prskalice|Prskalice|Feldspritzen|Sprayers
 plijevljenje|Strojevi za plijevljenje|Hack- & Striegeltechnik|Weeders
livada|prikljucci|Livada i sijeno|Grünland|Grassland
 grablje|Sakupljači sijena|Schwader|Windrowers
 prevrtaci|Prevrtači sijena|Zettwender|Tedders
 kosilice|Kosilice|Mähwerke|Mowers
 malceri|Malčeri|Mulcher|Mulchers
bale|prikljucci|Bale|Ballen|Bales
 kockaste|Preše za četvrtaste bale|Quaderballenpressen|Square balers
 okrugle|Preše za okrugle bale|Rundballenpressen|Round balers
 omatanje|Omatači bala|Ballenwickler|Bale wrappers
 prijevoz|Prikolice za bale|Ballenwagen|Bale trailers
korijen|kombajni|Repa i krumpir|Rüben & Kartoffeln|Root crops
 repa|Vadilice repe|Rübenernter|Beet harvesters
 krumpir|Vadilice krumpira|Kartoffelernter|Potato harvesters
povrce|kombajni|Povrće|Gemüse|Vegetables
 berba|Berači povrća|Gemüseernter|Vegetable harvesters
 spinat|Berači špinata|Spinaternter|Spinach harvesters
 mahune|Berači mahuna|Bohnenernter|Green bean harvesters
 grasak|Berači graška|Erbsenernter|Pea harvesters
posebne|kombajni|Posebne kulture|Sonderkulturen|Special crops
 riza-strojevi|Strojevi za rižu|Reismaschinen|Rice machines
 riza-prikljucci|Priključci za rižu|Reisgeräte|Rice tools
 trska-strojevi|Strojevi za šećernu trsku|Zuckerrohrmaschinen|Sugarcane machines
 trska-prikljucci|Priključci za šećernu trsku|Zuckerrohrgeräte|Sugarcane tools
 pamuk-strojevi|Strojevi za pamuk|Baumwollmaschinen|Cotton machines
 pamuk-prikljucci|Priključci za pamuk|Baumwollgeräte|Cotton tools
grozde|kombajni|Grožđe i masline|Trauben & Oliven|Grapes & olives
 masline|Berači maslina|Olivenernter|Olive harvesters
 berba|Berači grožđa|Traubenernter|Grape harvesters
 prikljucci|Priključci za vinograd|Weinbaugeräte|Grape tools
stocarstvo|prikolice|Stočarstvo|Tierhaltungstechnik|Livestock equipment
 mikser|Mikseri stočne hrane|Futtermischwagen|Feed mixers
 slama|Raspršivači slame|Einstreugeräte|Straw blowers
 stoka|Prikolice za stoku|Viehanhänger|Animal trailers
 cisterne|Cisterne|Tankanhänger|Tank trailers
utovar|traktori|Utovarivači|Lader|Loaders
 prednji|Prednji utovarivači|Frontlader|Front loaders
 teleskopski|Teleskopski utovarivači|Teleskoplader|Telehandlers
 kompaktni|Kompaktni utovarivači|Kompaktlader|Skid steer loaders
 kotacni|Utovarivači na kotačima|Radlader|Wheel loaders
 vilicari|Viličari|Gabelstapler|Forklifts
suma|prikljucci|Šumarstvo|Forst|Logging
 strojevi|Šumarski strojevi|Forstmaschinen|Logging machines
 prikljucci|Šumarski priključci|Forstgeräte|Logging implements
gradnja|kamioni|Građevina|Bau|Public works
 strojevi|Građevinski strojevi|Baumaschinen|Construction machines
 prikljucci|Građevinski priključci|Baugeräte|Construction tools
razno|ostalo|Razno|Sonstiges|Miscellaneous
 ostalo|Ostali modovi|Andere Mods|Other mods
 skripte|Skripte|Skripte|Scripts
 utezi|Utezi|Gewichte|Weights
 dlc|DLC|DLC|DLC
 i3d|i3D|i3D|i3D
 update|Ažuriranja igre|Spiel-Updates|Game updates
 shaderi|Shaderi|Shader|Shaders
 teksture|Teksture|Texturen|Textures
 palete|Palete, vreće i bigbagovi|Paletten, Säcke & Bigbags|Pallets, bags & bigbags
 odjeca|Odjeća|Kleidung|Wardrobe
 alat|Ručni alat|Handwerkzeuge|Hand tools
zgrade|zgrade|Zgrade|Gebäude|Buildings
 hangari|Hale i nadstrešnice|Hallen|Sheds
 silosi|Silosi i proširenja|Silos & Erweiterungen|Silos & extensions
 spremnici|Spremnici|Tanks|Tanks
 kuce|Kuće|Häuser|Houses
 gradnja|Objekti za izgradnju|Bauprojekte|Constructables
 ostale|Ostale zgrade|Andere Gebäude|Other buildings
staje|zgrade|Staje i životinje|Ställe & Tiere|Pens & animals
 krave|Krave|Kühe|Cows
 svinje|Svinje|Schweine|Pigs
 ovce|Ovce i koze|Schafe & Ziegen|Sheep & goats
 kokosi|Kokoši|Hühner|Chickens
 konji|Konji|Pferde|Horses
 pcele|Pčele|Bienen|Bees
 ostale|Ostale životinje|Andere Tiere|Other animals
proizvodnja|zgrade|Proizvodnja|Produktion|Productions
 tvornice|Tvornice|Fabriken|Factories
 prodaja|Prodajna mjesta|Verkaufsstellen|Selling points
 staklenici|Staklenici|Gewächshäuser|Greenhouses
 uzgoj|Uzgoj|Anbau|Cultivation
 generatori|Generatori|Generatoren|Generators
ukrasi|zgrade|Ukrasi|Dekoration|Decorations
 ograde|Ograde|Zäune|Fences
 rasvjeta|Rasvjeta|Lichter|Lights
 ostalo|Ostali ukrasi|Andere Deko|Other decorations
mape|mape|Mape|Karten|Maps
 europa|Europske mape|Europäische Karten|European maps
 sjeverna-amerika|Sjevernoameričke mape|Nordamerikanische Karten|North American maps
 juzna-amerika|Južnoameričke mape|Südamerikanische Karten|South American maps
 azija|Azijske mape|Asiatische Karten|Asian maps
 ostale|Ostale mape|Andere Karten|Other maps`;
export const GRP = [];
const IME = {};
for (const r of TXT.trim().split('\n')) {
  const p = r.trim().split('|');
  if (r[0] !== ' ') { GRP.push({ id: p[0], art: p[1], sub: [] }); IME[p[0]] = { hr: p[2], de: p[3], en: p[4] }; }
  else { const g = GRP.at(-1), id = g.id + '/' + p[0]; g.sub.push(id); IME[id] = { hr: p[1], de: p[2], en: p[3] }; }
}
// modovi spremljeni prije ovog popisa
const STARE = { kamioni: 'vozila/kamioni', kombajni: 'zetva/kombajni', prikljucci: 'obrada', palete: 'razno/palete', skripte: 'razno/skripte', ostalo: 'razno/ostalo' };
export const katId = k => IME[STARE[k] || k] ? STARE[k] || k : 'razno/ostalo';
export const katIme = (k, L) => IME[katId(k)][L];
export const katArt = k => { k = katId(k); return k === 'razno/palete' ? 'palete' : k === 'razno/skripte' ? 'skripte' : k === 'vozila/auti' || k === 'vozila/ostala' ? 'ostalo' : GRP.find(g => g.id === k.split('/')[0]).art; };
