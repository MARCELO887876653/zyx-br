// The listener's country (09/12, Tyson): picked in the account panel, next to the app language. Alex uses it to
// suggest music that fits where the user lives (data/alexBrain.ts). Until the user picks one, it is the country set
// on the phone. Stored on this phone only (kv 'user.country').
import { useSyncExternalStore } from 'react';
import { kvGet, kvSet } from './db';
import { deviceCountry } from '../theme/deviceRegion';

// ISO 3166-1 alpha-2 codes with their English short names
const RAW =
  'AF:Afghanistan|AL:Albania|DZ:Algeria|AD:Andorra|AO:Angola|AG:Antigua and Barbuda|AR:Argentina|AM:Armenia|AU:Australia|AT:Austria|AZ:Azerbaijan|' +
  'BS:Bahamas|BH:Bahrain|BD:Bangladesh|BB:Barbados|BY:Belarus|BE:Belgium|BZ:Belize|BJ:Benin|BT:Bhutan|BO:Bolivia|BA:Bosnia and Herzegovina|BW:Botswana|BR:Brazil|BN:Brunei|BG:Bulgaria|BF:Burkina Faso|BI:Burundi|' +
  'KH:Cambodia|CM:Cameroon|CA:Canada|CV:Cape Verde|CF:Central African Republic|TD:Chad|CL:Chile|CN:China|CO:Colombia|KM:Comoros|CG:Congo|CD:DR Congo|CR:Costa Rica|CI:Ivory Coast|HR:Croatia|CU:Cuba|CY:Cyprus|CZ:Czechia|' +
  'DK:Denmark|DJ:Djibouti|DM:Dominica|DO:Dominican Republic|EC:Ecuador|EG:Egypt|SV:El Salvador|GQ:Equatorial Guinea|ER:Eritrea|EE:Estonia|SZ:Eswatini|ET:Ethiopia|' +
  'FJ:Fiji|FI:Finland|FR:France|GA:Gabon|GM:Gambia|GE:Georgia|DE:Germany|GH:Ghana|GR:Greece|GD:Grenada|GT:Guatemala|GN:Guinea|GW:Guinea-Bissau|GY:Guyana|' +
  'HT:Haiti|HN:Honduras|HK:Hong Kong|HU:Hungary|IS:Iceland|IN:India|ID:Indonesia|IR:Iran|IQ:Iraq|IE:Ireland|IL:Israel|IT:Italy|JM:Jamaica|JP:Japan|JO:Jordan|' +
  'KZ:Kazakhstan|KE:Kenya|KI:Kiribati|KP:North Korea|KR:South Korea|KW:Kuwait|KG:Kyrgyzstan|LA:Laos|LV:Latvia|LB:Lebanon|LS:Lesotho|LR:Liberia|LY:Libya|LI:Liechtenstein|LT:Lithuania|LU:Luxembourg|' +
  'MO:Macau|MG:Madagascar|MW:Malawi|MY:Malaysia|MV:Maldives|ML:Mali|MT:Malta|MH:Marshall Islands|MR:Mauritania|MU:Mauritius|MX:Mexico|FM:Micronesia|MD:Moldova|MC:Monaco|MN:Mongolia|ME:Montenegro|MA:Morocco|MZ:Mozambique|MM:Myanmar|' +
  'NA:Namibia|NR:Nauru|NP:Nepal|NL:Netherlands|NZ:New Zealand|NI:Nicaragua|NE:Niger|NG:Nigeria|MK:North Macedonia|NO:Norway|OM:Oman|' +
  'PK:Pakistan|PW:Palau|PS:Palestine|PA:Panama|PG:Papua New Guinea|PY:Paraguay|PE:Peru|PH:Philippines|PL:Poland|PT:Portugal|PR:Puerto Rico|QA:Qatar|RO:Romania|RU:Russia|RW:Rwanda|' +
  'KN:Saint Kitts and Nevis|LC:Saint Lucia|VC:Saint Vincent and the Grenadines|WS:Samoa|SM:San Marino|ST:Sao Tome and Principe|SA:Saudi Arabia|SN:Senegal|RS:Serbia|SC:Seychelles|SL:Sierra Leone|SG:Singapore|SK:Slovakia|SI:Slovenia|SB:Solomon Islands|SO:Somalia|ZA:South Africa|SS:South Sudan|ES:Spain|LK:Sri Lanka|SD:Sudan|SR:Suriname|SE:Sweden|CH:Switzerland|SY:Syria|' +
  'TW:Taiwan|TJ:Tajikistan|TZ:Tanzania|TH:Thailand|TL:Timor-Leste|TG:Togo|TO:Tonga|TT:Trinidad and Tobago|TN:Tunisia|TR:Turkey|TM:Turkmenistan|TV:Tuvalu|' +
  'UG:Uganda|UA:Ukraine|AE:United Arab Emirates|GB:United Kingdom|US:United States|UY:Uruguay|UZ:Uzbekistan|VU:Vanuatu|VA:Vatican City|VE:Venezuela|VN:Vietnam|YE:Yemen|ZM:Zambia|ZW:Zimbabwe';
export const COUNTRIES: { code: string; name: string }[] = RAW.split('|').map((s) => {
  const i = s.indexOf(':');
  return { code: s.slice(0, i), name: s.slice(i + 1) };
});
const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c.name]));
export const countryName = (code: string) => BY_CODE.get(code) ?? code;
const PT_COUNTRIES: Record<string, string> = {
  "AF": "Afeganistão",
  "AL": "Albânia",
  "DZ": "Argélia",
  "AD": "Andorra",
  "AO": "Angola",
  "AG": "Antígua e Barbuda",
  "AR": "Argentina",
  "AM": "Armênia",
  "AU": "Austrália",
  "AT": "Áustria",
  "AZ": "Azerbaijão",
  "BS": "Bahamas",
  "BH": "Barein",
  "BD": "Bangladesh",
  "BB": "Barbados",
  "BY": "Bielorrússia",
  "BE": "Bélgica",
  "BZ": "Belize",
  "BJ": "Benin",
  "BT": "Butão",
  "BO": "Bolívia",
  "BA": "Bósnia e Herzegovina",
  "BW": "Botsuana",
  "BR": "Brasil",
  "BN": "Brunei",
  "BG": "Bulgária",
  "BF": "Burquina Faso",
  "BI": "Burundi",
  "KH": "Camboja",
  "CM": "Camarões",
  "CA": "Canadá",
  "CV": "Cabo Verde",
  "CF": "República Centro-Africana",
  "TD": "Chade",
  "CL": "Chile",
  "CN": "China",
  "CO": "Colômbia",
  "KM": "Comores",
  "CG": "República do Congo",
  "CD": "Congo - Kinshasa",
  "CR": "Costa Rica",
  "CI": "Costa do Marfim",
  "HR": "Croácia",
  "CU": "Cuba",
  "CY": "Chipre",
  "CZ": "Tchéquia",
  "DK": "Dinamarca",
  "DJ": "Djibuti",
  "DM": "Dominica",
  "DO": "República Dominicana",
  "EC": "Equador",
  "EG": "Egito",
  "SV": "El Salvador",
  "GQ": "Guiné Equatorial",
  "ER": "Eritreia",
  "EE": "Estônia",
  "SZ": "Essuatíni",
  "ET": "Etiópia",
  "FJ": "Fiji",
  "FI": "Finlândia",
  "FR": "França",
  "GA": "Gabão",
  "GM": "Gâmbia",
  "GE": "Geórgia",
  "DE": "Alemanha",
  "GH": "Gana",
  "GR": "Grécia",
  "GD": "Granada",
  "GT": "Guatemala",
  "GN": "Guiné",
  "GW": "Guiné-Bissau",
  "GY": "Guiana",
  "HT": "Haiti",
  "HN": "Honduras",
  "HK": "Hong Kong, RAE da China",
  "HU": "Hungria",
  "IS": "Islândia",
  "IN": "Índia",
  "ID": "Indonésia",
  "IR": "Irã",
  "IQ": "Iraque",
  "IE": "Irlanda",
  "IL": "Israel",
  "IT": "Itália",
  "JM": "Jamaica",
  "JP": "Japão",
  "JO": "Jordânia",
  "KZ": "Cazaquistão",
  "KE": "Quênia",
  "KI": "Quiribati",
  "KP": "Coreia do Norte",
  "KR": "Coreia do Sul",
  "KW": "Kuwait",
  "KG": "Quirguistão",
  "LA": "Laos",
  "LV": "Letônia",
  "LB": "Líbano",
  "LS": "Lesoto",
  "LR": "Libéria",
  "LY": "Líbia",
  "LI": "Liechtenstein",
  "LT": "Lituânia",
  "LU": "Luxemburgo",
  "MO": "Macau, RAE da China",
  "MG": "Madagascar",
  "MW": "Malaui",
  "MY": "Malásia",
  "MV": "Maldivas",
  "ML": "Mali",
  "MT": "Malta",
  "MH": "Ilhas Marshall",
  "MR": "Mauritânia",
  "MU": "Maurício",
  "MX": "México",
  "FM": "Micronésia",
  "MD": "Moldávia",
  "MC": "Mônaco",
  "MN": "Mongólia",
  "ME": "Montenegro",
  "MA": "Marrocos",
  "MZ": "Moçambique",
  "MM": "Mianmar (Birmânia)",
  "NA": "Namíbia",
  "NR": "Nauru",
  "NP": "Nepal",
  "NL": "Países Baixos",
  "NZ": "Nova Zelândia",
  "NI": "Nicarágua",
  "NE": "Níger",
  "NG": "Nigéria",
  "MK": "Macedônia do Norte",
  "NO": "Noruega",
  "OM": "Omã",
  "PK": "Paquistão",
  "PW": "Palau",
  "PS": "Territórios palestinos",
  "PA": "Panamá",
  "PG": "Papua-Nova Guiné",
  "PY": "Paraguai",
  "PE": "Peru",
  "PH": "Filipinas",
  "PL": "Polônia",
  "PT": "Portugal",
  "PR": "Porto Rico",
  "QA": "Catar",
  "RO": "Romênia",
  "RU": "Rússia",
  "RW": "Ruanda",
  "KN": "São Cristóvão e Névis",
  "LC": "Santa Lúcia",
  "VC": "São Vicente e Granadinas",
  "WS": "Samoa",
  "SM": "San Marino",
  "ST": "São Tomé e Príncipe",
  "SA": "Arábia Saudita",
  "SN": "Senegal",
  "RS": "Sérvia",
  "SC": "Seicheles",
  "SL": "Serra Leoa",
  "SG": "Singapura",
  "SK": "Eslováquia",
  "SI": "Eslovênia",
  "SB": "Ilhas Salomão",
  "SO": "Somália",
  "ZA": "África do Sul",
  "SS": "Sudão do Sul",
  "ES": "Espanha",
  "LK": "Sri Lanka",
  "SD": "Sudão",
  "SR": "Suriname",
  "SE": "Suécia",
  "CH": "Suíça",
  "SY": "Síria",
  "TW": "Taiwan",
  "TJ": "Tadjiquistão",
  "TZ": "Tanzânia",
  "TH": "Tailândia",
  "TL": "Timor-Leste",
  "TG": "Togo",
  "TO": "Tonga",
  "TT": "Trinidad e Tobago",
  "TN": "Tunísia",
  "TR": "Turquia",
  "TM": "Turcomenistão",
  "TV": "Tuvalu",
  "UG": "Uganda",
  "UA": "Ucrânia",
  "AE": "Emirados Árabes Unidos",
  "GB": "Reino Unido",
  "US": "Estados Unidos",
  "UY": "Uruguai",
  "UZ": "Uzbequistão",
  "VU": "Vanuatu",
  "VA": "Cidade do Vaticano",
  "VE": "Venezuela",
  "VN": "Vietnã",
  "YE": "Iêmen",
  "ZM": "Zâmbia",
  "ZW": "Zimbábue"
};
export const countryDisplayName = (code: string, language: string) => language === 'pt-BR' ? PT_COUNTRIES[code] ?? countryName(code) : countryName(code);
const PT_COUNTRY_LIST = COUNTRIES.map(c => ({ ...c, name: countryDisplayName(c.code, 'pt-BR') })).sort((a,b) => a.name.localeCompare(b.name, 'pt-BR'));
export const countriesForLanguage = (language: string) => language === 'pt-BR' ? PT_COUNTRY_LIST : COUNTRIES;

const KEY = 'user.country';
const subs = new Set<() => void>();
let picked: string | null = (() => {
  const v = kvGet<string>(KEY);
  return v && BY_CODE.has(v) ? v : null;
})();
// the country in use: the one picked, else the phone's, else none ('')
export function getCountry(): string {
  if (picked) return picked;
  const d = deviceCountry();
  return d && BY_CODE.has(d) ? d : '';
}
export const countryPicked = () => !!picked;
// null = follow the phone again
export function setCountry(code: string | null) {
  picked = code && BY_CODE.has(code) ? code : null;
  kvSet(KEY, picked);
  subs.forEach((f) => f());
}
export function useCountry(): string {
  return useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), getCountry);
}

// A Trending region's name for the UI: Global and the three first regions are translated (home.region.*), any other
// country shows its name from the list above
export const OLD_REGIONS = ['ZZ', 'VN', 'KR', 'US'];
export const regionLabel = (t: (k: any) => string, region: string, language = 'pt-BR'): string => (OLD_REGIONS.includes(region) ? t(`home.region.${region}`) : countryDisplayName(region, language));
