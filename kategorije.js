// Jednostavne kategorije. (Dugi popis s podkategorijama je u povijesti repozitorija, commit 4122763.)
const IME = {
  traktori: { hr: 'Traktori', de: 'Traktoren', en: 'Tractors' }, kamioni: { hr: 'Kamioni', de: 'LKW', en: 'Trucks' },
  kombajni: { hr: 'Kombajni', de: 'Mähdrescher', en: 'Harvesters' }, prikljucci: { hr: 'Priključci', de: 'Geräte', en: 'Implements' },
  prikolice: { hr: 'Prikolice', de: 'Anhänger', en: 'Trailers' }, palete: { hr: 'Vreće i palete', de: 'Säcke & Paletten', en: 'Bags & pallets' },
  zgrade: { hr: 'Zgrade', de: 'Gebäude', en: 'Buildings' }, mape: { hr: 'Mape', de: 'Karten', en: 'Maps' },
  skripte: { hr: 'Skripte', de: 'Skripte', en: 'Scripts' }, ostalo: { hr: 'Ostalo', de: 'Sonstiges', en: 'Other' }
};
export const KAT = Object.keys(IME);
// modovi spremljeni dok je vrijedio dugi popis (glavna/podkategorija)
const DUGE = { 'vozila/kamioni': 'kamioni', 'razno/palete': 'palete', 'razno/skripte': 'skripte', 'prikolice': 'prikolice', 'traktori': 'traktori', 'utovar': 'traktori', 'mape': 'mape',
  'zetva': 'kombajni', 'korijen': 'kombajni', 'povrce': 'kombajni', 'posebne': 'kombajni', 'grozde': 'kombajni', 'obrada': 'prikljucci', 'gnojidba': 'prikljucci', 'livada': 'prikljucci', 'bale': 'prikljucci', 'suma': 'prikljucci', 'stocarstvo': 'prikljucci',
  'zgrade': 'zgrade', 'staje': 'zgrade', 'proizvodnja': 'zgrade', 'ukrasi': 'zgrade' };
export const katId = k => IME[k] ? k : DUGE[k] || DUGE[String(k).split('/')[0]] || 'ostalo';
export const katIme = (k, L) => IME[katId(k)][L];
