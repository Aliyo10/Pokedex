// Mon équipe : règles (sans DOM) puis affichage qui dérive toujours de `team`.
import { getPokemonById, getCurrentPokemon } from './store.js';
import { createElementWith, createTypePill } from './components.js';
import { showView } from './navigation.js';

const TEAM_MAX = 6;

const TEAM_STORAGE_KEY = 'pokedex-team';

// L'équipe est un tableau d'identifiants. Elle n'est modifiée que par addToTeam et removeFromTeam.
let team = loadSavedTeam();

// Relit l'équipe sauvegardée ; en cas de donnée invalide, repart d'une équipe vide.
function loadSavedTeam() {
  try {
    const saved = JSON.parse(localStorage.getItem(TEAM_STORAGE_KEY));
    if (!Array.isArray(saved)) {
      return [];
    }
    const validIds = saved.filter((id) => Number.isInteger(id));
    return [...new Set(validIds)].slice(0, TEAM_MAX);
  } catch {
    return [];
  }
}

// Sauvegarde l'équipe. Si le stockage est indisponible (navigation privée, quota), l'équipe reste en mémoire.
function saveTeam() {
  try {
    localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(team));
  } catch {
    // Rien à faire : l'équipe fonctionne toujours pour la session en cours.
  }
}

const teamToggle = document.querySelector('#team-toggle');
const detailMessage = document.querySelector('#detail-message');
const teamCount = document.querySelector('#team-count');
const teamCountBadge = document.querySelector('#team-count-badge');
const teamForm = document.querySelector('#team-form');
const teamSlots = document.querySelector('#team-slots');
const teamSummary = document.querySelector('#team-summary');
const openTeamButton = document.querySelector('#open-team');
const teamBackButton = document.querySelector('#team-back');

// --- Règles (ne touchent pas au DOM) ----------------------------------------

export function isInTeam(id) {
  return team.includes(id);
}

export function removeFromTeam(id) {
  team = team.filter((memberId) => memberId !== id);
}

// Renvoie { ok, message }. Les refus sont testés d'abord, l'ajout est en dernier.
export function addToTeam(pokemon) {
  if (isInTeam(pokemon.id)) {
    return { ok: false, message: `${pokemon.name} est déjà dans votre équipe.` };
  }

  if (team.length >= TEAM_MAX) {
    return { ok: false, message: teamFullMessage() };
  }

  team.push(pokemon.id);
  return { ok: true, message: `${pokemon.name} rejoint votre équipe !` };
}

function teamFullMessage() {
  return `Équipe complète (${TEAM_MAX}/${TEAM_MAX}) : retirez un Pokémon depuis Mon équipe.`;
}

// --- Fiche : bouton et message ----------------------------------------------

export function showDetailMessage(text) {
  detailMessage.textContent = text;
  detailMessage.hidden = text === '';
}

// Remet le bouton de la fiche dans l'état qui correspond à ce Pokémon.
export function updateTeamButton(pokemon) {
  teamToggle.classList.remove('button-outline');
  teamToggle.disabled = false;
  showDetailMessage('');

  if (isInTeam(pokemon.id)) {
    teamToggle.textContent = "Dans l'équipe · Retirer";
    teamToggle.classList.add('button-outline');
  } else if (team.length >= TEAM_MAX) {
    teamToggle.textContent = 'Ajouter à l\'équipe';
    teamToggle.disabled = true;
    showDetailMessage(teamFullMessage());
  } else {
    teamToggle.textContent = 'Ajouter à l\'équipe';
  }
}

// --- Affichage : appelé après chaque changement de `team` --------------------

export function renderTeam() {
  saveTeam();

  teamCount.textContent = team.length;
  teamCountBadge.textContent = team.length;

  document.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('card-in-team', isInTeam(Number(card.dataset.id)));
  });

  teamForm.querySelector('button').disabled = team.length === 0;

  const members = team.map((id) => getPokemonById(id)).filter(Boolean);
  const slots = Array.from({ length: TEAM_MAX }, (_, index) => {
    return members[index] ? createSlot(members[index]) : createEmptySlot();
  });
  teamSlots.replaceChildren(...slots);

  renderSummary(members);
}

export function createSlot(pokemon) {
  const item = document.createElement('li');
  item.className = 'slot';

  const image = document.createElement('img');
  image.src = pokemon.image;
  image.alt = '';
  image.width = 56;
  image.height = 56;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'slot-remove';
  remove.dataset.id = pokemon.id;
  remove.textContent = '×';
  remove.setAttribute('aria-label', `Retirer ${pokemon.name}`);

  item.append(image, createElementWith('span', 'slot-name', pokemon.name), remove);
  return item;
}

export function createEmptySlot() {
  return createElementWith('li', 'slot slot-empty', 'Emplacement libre');
}

// Résumé : types couverts (sans doublon) et total moyen des statistiques.
function renderSummary(members) {
  if (members.length === 0) {
    teamSummary.replaceChildren(
      createElementWith('p', 'summary-empty', 'Ajoutez des Pokémon pour voir le résumé.'),
    );
    return;
  }

  const typesById = new Map();
  members.forEach((pokemon) => {
    pokemon.types.forEach((type) => typesById.set(type.key, type));
  });

  const typePills = document.createElement('ul');
  typePills.className = 'types summary-types';
  typePills.append(...[...typesById.values()].map((type) => createTypePill(type)));

  const totalStats = members.reduce((sum, pokemon) => {
    return sum + pokemon.stats.reduce((statSum, stat) => statSum + stat.value, 0);
  }, 0);
  const averageTotal = Math.round(totalStats / members.length);

  teamSummary.replaceChildren(
    createElementWith('p', 'summary-title', 'Types couverts'),
    typePills,
    createElementWith('p', 'summary-stats', `Total moyen des statistiques : ${averageTotal}`),
  );
}

// --- Écouteurs --------------------------------------------------------------

export function setupTeam() {
  teamToggle.addEventListener('click', () => {
    const pokemon = getCurrentPokemon();

    if (isInTeam(pokemon.id)) {
      removeFromTeam(pokemon.id);
      renderTeam();
      updateTeamButton(pokemon);
      return;
    }

    const result = addToTeam(pokemon);
    renderTeam();
    updateTeamButton(pokemon);
    // Après updateTeamButton, qui vide le message.
    showDetailMessage(result.message);
  });

  // Un seul écouteur pour les six boutons × (délégation).
  teamSlots.addEventListener('click', (event) => {
    const removeButton = event.target.closest('.slot-remove');
    if (!removeButton) {
      return;
    }
    removeFromTeam(Number(removeButton.dataset.id));
    renderTeam();
  });

  openTeamButton.addEventListener('click', () => {
    renderTeam();
    showView('team');
  });

  teamBackButton.addEventListener('click', () => showView('list'));

  teamForm.addEventListener('submit', (event) => {
    event.preventDefault();
    renderTeam();
  });

  renderTeam();
}
