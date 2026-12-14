// Liste des Pokémon, recherche, tri et fiche détaillée.
import { getAllPokemons, getPokemonById, setCurrentPokemon, getCurrentPokemon } from './store.js';
import { createElementWith, createTypePill, createStatRow } from './components.js';
import { isInTeam, updateTeamButton } from './team.js';
import { showView } from './navigation.js';

const criteria = { query: '', sort: 'number' };

const listElement = document.querySelector('#pokemon-list');
const listStatus = document.querySelector('#list-status');
const searchInput = document.querySelector('#search');
const sortButton = document.querySelector('#sort');
const detailView = document.querySelector('#view-detail');
const detailBack = document.querySelector('#detail-back');
const detailPrev = document.querySelector('#detail-prev');
const detailNext = document.querySelector('#detail-next');
const detailImage = document.querySelector('#detail-image');
const detailName = document.querySelector('#detail-name');
const detailNumber = document.querySelector('#detail-number');
const detailWeight = document.querySelector('#detail-weight');
const detailHeight = document.querySelector('#detail-height');
const detailAbilities = document.querySelector('#detail-abilities');
const detailDescription = document.querySelector('#detail-description');
const detailTypes = document.querySelector('#detail-types');
const detailStats = document.querySelector('#detail-stats');

// Met en minuscules et retire les accents : "Évoli" -> "evoli".
export function normalize(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

// --- Création des cartes ----------------------------------------------------

export function createCard(pokemon) {
  const number = createElementWith('span', 'card-number', `#${pokemon.number}`);

  const image = document.createElement('img');
  image.className = 'card-image';
  image.src = pokemon.image;
  image.alt = '';
  image.width = 72;
  image.height = 72;

  const name = createElementWith('span', 'card-name', pokemon.name);

  const button = document.createElement('button');
  button.className = 'card';
  button.type = 'button';
  button.dataset.id = pokemon.id;
  button.append(number, image, name);
  if (isInTeam(pokemon.id)) {
    button.classList.add('card-in-team');
  }

  const item = document.createElement('li');
  item.append(button);
  return item;
}

// --- Liste ----------------------------------------------------------------

export function renderList(pokemons) {
  listElement.replaceChildren(...pokemons.map((pokemon) => createCard(pokemon)));
  listStatus.textContent = pokemons.length === 0
    ? 'Aucun Pokémon ne correspond à votre recherche.'
    : '';
}

// Ne modifie pas le DOM : renvoie seulement les Pokémon à afficher.
export function getVisiblePokemons() {
  const query = normalize(criteria.query);

  // filter renvoie déjà un nouveau tableau : le tri ne modifie pas la liste de référence.
  const visible = getAllPokemons().filter((pokemon) => normalize(pokemon.name).includes(query));

  if (criteria.sort === 'name') {
    visible.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  } else {
    visible.sort((a, b) => a.id - b.id);
  }

  return visible;
}

export function refreshList() {
  renderList(getVisiblePokemons());
}

// --- Fiche détaillée -------------------------------------------------------

export function showDetail(id) {
  const pokemon = getPokemonById(id);
  if (!pokemon) {
    return;
  }

  setCurrentPokemon(pokemon);
  detailView.dataset.type = pokemon.types[0].key;

  detailName.textContent = pokemon.name;
  detailNumber.textContent = `#${pokemon.number}`;
  detailImage.src = pokemon.image;
  detailImage.alt = pokemon.name;
  detailWeight.textContent = pokemon.weight;
  detailHeight.textContent = pokemon.height;
  detailAbilities.textContent = pokemon.abilities.join('\n');
  detailDescription.textContent = pokemon.description;

  detailTypes.replaceChildren(...pokemon.types.map((type) => createTypePill(type)));
  detailStats.replaceChildren(...pokemon.stats.map((stat) => createStatRow(stat)));

  detailPrev.disabled = pokemon.id === 1;
  detailNext.disabled = pokemon.id === getAllPokemons().length;

  updateTeamButton(pokemon);
  showView('detail');
}

// --- Événements -----------------------------------------------------------

export function setupList() {
  searchInput.addEventListener('input', () => {
    criteria.query = searchInput.value;
    refreshList();
  });

  sortButton.addEventListener('click', () => {
    if (criteria.sort === 'number') {
      criteria.sort = 'name';
      sortButton.textContent = 'A';
      sortButton.setAttribute('aria-label', 'Trier par numéro');
    } else {
      criteria.sort = 'number';
      sortButton.textContent = '#';
      sortButton.setAttribute('aria-label', 'Trier par nom');
    }
    refreshList();
  });

  // Un seul écouteur pour les 151 cartes (délégation d'événements).
  listElement.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (card) {
      showDetail(Number(card.dataset.id));
    }
  });

  detailBack.addEventListener('click', () => showView('list'));
  detailPrev.addEventListener('click', () => showDetail(getCurrentPokemon().id - 1));
  detailNext.addEventListener('click', () => showDetail(getCurrentPokemon().id + 1));
}
