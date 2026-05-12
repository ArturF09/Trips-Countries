const API_BASE = 'https://restcountries.com/v3.1';

const FIELDS_LIST = 'name,flags,capital,population,region,cca3,area,subregion,languages,currencies';
const FIELDS_DETAIL = 'name,flags,capital,population,region,subregion,cca3,borders,tld,area';

async function fetchAllCountries() {
  const res = await fetch(`${API_BASE}/all?fields=${FIELDS_LIST}`);
  if (!res.ok) throw new Error(`Erro API: ${res.status}`);
  return res.json();
}

async function fetchCountryByCode(code) {
  const [resA, resB] = await Promise.all([
    fetch(`${API_BASE}/alpha/${code}?fields=${FIELDS_LIST}`),
    fetch(`${API_BASE}/alpha/${code}?fields=${FIELDS_DETAIL}`),
  ]);
  if (!resA.ok || !resB.ok) throw new Error(`País não encontrado: ${code}`);
  const [a, b] = await Promise.all([resA.json(), resB.json()]);
  const dataA = Array.isArray(a) ? a[0] : a;
  const dataB = Array.isArray(b) ? b[0] : b;
  return { ...dataB, ...dataA };
}

async function fetchCountriesByCodes(codes) {
  if (!codes || codes.length === 0) return [];
  const res = await fetch(`${API_BASE}/alpha?codes=${codes.join(',')}&fields=${FIELDS_LIST}`);
  if (!res.ok) return [];
  return res.json();
}

function formatPopulation(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return n.toString();
}

function formatArea(n) {
  return n ? n.toLocaleString('pt-PT') + ' km²' : '—';
}

function getLanguages(country) {
  if (!country.languages) return '—';
  return Object.values(country.languages).slice(0, 2).join(', ');
}

function getCurrencies(country) {
  if (!country.currencies) return '—';
  return Object.values(country.currencies).map(c => `${c.name} (${c.symbol || '?'})`).slice(0, 2).join(', ');
}

function getCapital(country) {
  return country.capital?.[0] || '—';
}