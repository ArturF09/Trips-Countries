//country.js

//API Wikipedia
async function fetchWikipediaSummary(countryName) {
  // Tenta primeiro com o nome em inglês (Wikipedia EN tem mais conteúdo)
  const url = `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Wikipedia não encontrou o país');
  const data = await res.json();
  if (data.type === 'disambiguation') throw new Error('Página de disambiguação');
  return data;
}

//Curiosidades
//Cria curiosidades usando os dados da REST Countries API

function buildCuriosities(country) {
  const facts = [];

  //Densidade populacional
  if (country.population && country.area) {
    const density = Math.round(country.population / country.area);
    if (density > 0) {
      facts.push({
        label: 'Densidade populacional',
        text: `${density.toLocaleString('pt-PT')} habitantes por km² — ${
          density > 500 ? 'um dos países mais densos do mundo.' :
          density > 100 ? 'densidade moderada.' :
          'país com bastante espaço por habitante.'
        }`,
      });
    }
  }

  //Número de línguas oficiais
  if (country.languages) {
    const langs = Object.values(country.languages);
    if (langs.length > 1) {
      facts.push({
        label: 'Multilinguismo',
        text: `Tem ${langs.length} línguas oficiais: ${langs.join(', ')}.`,
      });
    } else if (langs.length === 1) {
      facts.push({
        label: 'Língua oficial',
        text: `A língua oficial é o ${langs[0]}.`,
      });
    }
  }

  //Número de moedas
  if (country.currencies) {
    const currencies = Object.values(country.currencies);
    if (currencies.length > 1) {
      facts.push({
        label: 'Várias moedas',
        text: `Usa ${currencies.length} moedas diferentes: ${currencies.map(c => c.name).join(', ')}.`,
      });
    } else {
      facts.push({
        label: 'Moeda',
        text: `A moeda oficial é o ${currencies[0].name}${currencies[0].symbol ? ` (${currencies[0].symbol})` : ''}.`,
      });
    }
  }

  //Número de países vizinhos
  if (country.borders) {
    if (country.borders.length === 0) {
      facts.push({
        label: 'País ilha ou isolado',
        text: 'Não tem fronteiras terrestres com nenhum outro país.',
      });
    } else {
      facts.push({
        label: 'Fronteiras',
        text: `Faz fronteira com ${country.borders.length} país${country.borders.length > 1 ? 'es' : ''}.`,
      });
    }
  }

  //Área comparativa
  if (country.area) {
    const ref =
      country.area > 8_000_000 ? 'um dos 5 maiores países do mundo' :
      country.area > 1_000_000 ? 'um país de grande dimensão' :
      country.area > 100_000  ? 'um país de dimensão média' :
      country.area > 10_000   ? 'um país relativamente pequeno' :
      'um micro-estado';
    facts.push({
      label: 'Dimensão',
      text: `Com ${country.area.toLocaleString('pt-PT')} km², é ${ref}.`,
    });
  }

  //TLD curioso
  if (country.tld && country.tld.length > 0) {
    facts.push({
      label: 'Domínio de internet',
      text: `O domínio de topo do país na internet é "${country.tld.join(', ')}".`,
    });
  }

  return facts.slice(0, 6); //max de 6 curiosidades
}

//Render

function renderCuriosities(country) {
  const facts = buildCuriosities(country);
  if (facts.length === 0) return;

  const section = document.getElementById('curiosities-section');
  const grid = document.getElementById('curiosities-grid');

  facts.forEach(f => {
    const card = document.createElement('div');
    card.className = 'curiosity-card';
    card.innerHTML = `<strong>${f.label}</strong>${f.text}`;
    grid.appendChild(card);
  });

  section.classList.remove('hidden');
}

async function renderWikipedia(countryName) {
  const wikiLoading = document.getElementById('wiki-loading');
  const wikiText = document.getElementById('wiki-text');
  const wikiError = document.getElementById('wiki-error');
  const btnWiki = document.getElementById('btn-wiki');

  try {
    const data = await fetchWikipediaSummary(countryName);

    wikiLoading.classList.add('hidden');
    wikiText.classList.remove('hidden');
    wikiText.textContent = data.extract || 'Sem resumo disponível.';

    if (data.content_urls?.desktop?.page) {
      btnWiki.href = data.content_urls.desktop.page;
    }

  } catch (err) {
    wikiLoading.classList.add('hidden');
    wikiError.classList.remove('hidden');
    console.warn('[Wikipedia]', err.message);
  }
}

function renderMap(countryName) {
  const iframe = document.getElementById('maps-iframe');
  //Google Maps sem API key — pesquisa pelo nome do país
  const query = encodeURIComponent(countryName);
  iframe.src = `https://maps.google.com/maps?q=${query}&output=embed&z=5`;
}

//Init

async function init() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');

  const loading = document.getElementById('loading');
  const error = document.getElementById('error');
  const content = document.getElementById('content');

  if (!code) {
    loading.classList.add('hidden');
    error.classList.remove('hidden');
    return;
  }

  try {
    const country = await fetchCountryByCode(code);
    loading.classList.add('hidden');
    content.classList.remove('hidden');

    const name = country.name.common;
    document.title = `${name} — Trips & Countries`;

    //Bandeira
    document.getElementById('flag-img').src = country.flags?.svg || country.flags?.png || '';
    document.getElementById('flag-img').alt = `Bandeira de ${name}`;

    //Brasão (coatOfArms)
    if (country.coatOfArms?.svg || country.coatOfArms?.png) {
      document.getElementById('coat-img').src = country.coatOfArms.svg || country.coatOfArms.png;
      document.getElementById('coat-wrap').classList.remove('hidden');
      document.getElementById('coat-wrap').classList.add('flex');
    }

    //Nome
    document.getElementById('country-name').textContent = name;
    document.getElementById('country-official').textContent = country.name.official || '';

    //Status
    document.getElementById('d-capital').textContent = getCapital(country);
    document.getElementById('d-population').textContent = (country.population || 0).toLocaleString('pt-PT');
    document.getElementById('d-area').textContent = formatArea(country.area);
    document.getElementById('d-region').textContent = country.region || '—';
    document.getElementById('d-subregion').textContent = country.subregion || '—';
    document.getElementById('d-tld').textContent = country.tld?.join(', ') || '—';
    document.getElementById('d-languages').textContent = getLanguages(country);
    document.getElementById('d-currencies').textContent = getCurrencies(country);

    //Independência
    if (country.independent !== undefined) {
      const el = document.getElementById('d-independence');
      el.textContent = country.independent
        ? '✅ País independente'
        : '⚠️ Território não independente ou dependente';
      el.classList.remove('hidden');
    }

    //Favorito
    const btnFav = document.getElementById('btn-fav');
    const updateFav = () => {
      const fav = isFavorite(code);
      btnFav.textContent = fav ? '♥' : '♡';
      btnFav.classList.toggle('active', fav);
      btnFav.title = fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
    };
    updateFav();
    btnFav.addEventListener('click', () => { toggleFavorite(code); updateFav(); });

    //Comparar
    document.getElementById('btn-compare').addEventListener('click', () => {
      const sel = JSON.parse(localStorage.getItem('tc_compare') || '[]');
      if (!sel.includes(code)) {
        sel.push(code);
        if (sel.length > 2) sel.shift();
        localStorage.setItem('tc_compare', JSON.stringify(sel));
      }
      window.location.href = 'compare.html';
    });

    //Curiosidades (síncrono, dados da API)
    renderCuriosities(country);

    //Wikipedia (assíncrono, não bloqueia)
    renderWikipedia(name);

    //Google Maps
    renderMap(name);

    //Países vizinhos
    const bordersGrid = document.getElementById('borders-grid');
    const noBorders = document.getElementById('no-borders');

    if (!country.borders || country.borders.length === 0) {
      noBorders.classList.remove('hidden');
    } else {
      const neighbors = await fetchCountriesByCodes(country.borders);
      neighbors.sort((a, b) => a.name.common.localeCompare(b.name.common, 'pt'));
      neighbors.forEach(n => {
        const a = document.createElement('a');
        a.href = `country.html?code=${n.cca3}`;
        a.className = 'flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 hover:border-amber-400 transition-colors text-sm';
        a.innerHTML = `<img src="${n.flags?.svg || n.flags?.png}" alt="" class="w-5 h-3.5 object-cover rounded-sm flex-shrink-0" /> ${n.name.common}`;
        bordersGrid.appendChild(a);
      });
    }

  } catch (err) {
    console.error(err);
    loading.classList.add('hidden');
    error.classList.remove('hidden');
  }
}

init();