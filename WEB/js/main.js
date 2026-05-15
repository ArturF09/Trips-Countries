// js/main.js — lógica da página principal

let allCountries = [];
let filteredCountries = [];

// ── RENDER ──────────────────────────────────────────────────────────────────

function renderCard(country) {
  const code = country.cca3;
  const name = country.name.common;
  const flag = country.flags?.svg || country.flags?.png || '';
  const capital = getCapital(country);
  const pop = formatPopulation(country.population);
  const region = country.region || '—';
  const fav = isFavorite(code);

  const card = document.createElement('div');
  card.className = 'country-card';
  card.dataset.code = code;

  card.innerHTML = `
    <div class="flag-wrapper">
      <img src="${flag}" alt="Bandeira de ${name}" loading="lazy" />
    </div>
    <div class="card-body">
      <p class="card-name">${name}</p>
      <p class="card-meta">${capital}</p>
      <p class="card-meta">${region}</p>
    </div>
    <div class="card-footer">
      <span class="text-xs text-stone-500">${pop} hab.</span>
      <button class="btn-fav ${fav ? 'active' : ''}" data-code="${code}" title="${fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
        ${fav ? '♥' : '♡'}
      </button>
    </div>
  `;

  // Navega para a página de detalhes ao clicar no card (exceto no botão favorito)
  card.addEventListener('click', (e) => {
    if (e.target.closest('.btn-fav')) return;
    window.location.href = `pages/country.html?code=${code}`;
  });

  // Botão favorito
  card.querySelector('.btn-fav').addEventListener('click', (e) => {
    e.stopPropagation();
    const added = toggleFavorite(code);
    const btn = e.currentTarget;
    btn.textContent = added ? '♥' : '♡';
    btn.classList.toggle('active', added);
    btn.title = added ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
  });

  return card;
}

function renderGrid(countries) {
  const grid = document.getElementById('countries-grid');
  const noResults = document.getElementById('no-results');
  grid.innerHTML = '';

  if (countries.length === 0) {
    noResults.classList.remove('hidden');
    return;
  }
  noResults.classList.add('hidden');

  const fragment = document.createDocumentFragment();
  countries.forEach(c => fragment.appendChild(renderCard(c)));
  grid.appendChild(fragment);

  // Atualiza contagem
  document.getElementById('results-count').textContent =
    `${countries.length} país${countries.length !== 1 ? 'es' : ''} encontrado${countries.length !== 1 ? 's' : ''}`;
}

//Filtros

function applyFilters() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  const region = document.getElementById('region-filter').value;

  filteredCountries = allCountries.filter(c => {
    const matchName = c.name.common.toLowerCase().includes(query) ||
                      (c.name.official || '').toLowerCase().includes(query);
    const matchRegion = region === '' || c.region === region;
    return matchName && matchRegion;
  });

  renderGrid(filteredCountries);
}

//Init

async function init() {
  const loading = document.getElementById('loading');
  const error = document.getElementById('error');

  try {
    allCountries = await fetchAllCountries();

    // Ordena alfabeticamente
    allCountries.sort((a, b) => a.name.common.localeCompare(b.name.common, 'pt'));

    loading.classList.add('hidden');
    renderGrid(allCountries);

    // Eventos de pesquisa e filtro
    document.getElementById('search-input').addEventListener('input', applyFilters);
    document.getElementById('region-filter').addEventListener('change', applyFilters);

  } catch (err) {
    console.error(err);
    loading.classList.add('hidden');
    error.classList.remove('hidden');
  }
}

// Marca link activo na nav
document.querySelectorAll('.nav-link').forEach(link => {
  if (link.href === window.location.href) link.classList.add('active');
});

init();
