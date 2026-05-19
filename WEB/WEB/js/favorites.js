// Favorites usando LocalStorage

const FAV_KEY = 'tc_favorites';

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  } catch {
    return [];
  }
}

function isFavorite(code) {
  return getFavorites().includes(code);
}

function toggleFavorite(code) {
  const favs = getFavorites();
  const idx = favs.indexOf(code);
  if (idx === -1) {
    favs.push(code);
  } else {
    favs.splice(idx, 1);
  }
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  // Dispara evento custom para quem quiser reagir
  window.dispatchEvent(new CustomEvent('favoritesChanged', { detail: { code, added: idx === -1 } }));
  return idx === -1; // true se foi adicionado
}

function clearFavorites() {
  localStorage.removeItem(FAV_KEY);
  window.dispatchEvent(new CustomEvent('favoritesChanged'));
}
