// Mon équipe : l'équipe est gardée par le serveur (session PHP, api/team.php).
// `team` est une copie locale des identifiants, mise à jour après chaque réponse du serveur.
import { getPokemonById, getCurrentPokemon } from './store.js';
import { createElementWith, createTypePill } from './components.js';
import { showView } from './navigation.js';

const TEAM_MAX = 6;

const TEAM_API_URL = 'api/team.php';

// Liste des identifiants de l'équipe, telle que le serveur la connaît.
let team = [];

// Envoie une action (add ou remove) au serveur et met `team` à jour avec sa réponse.
async function postTeamAction(action, id) {
  const body = new FormData();
  body.append('action', action);
  body.append('id', id);

  const response = await fetch(TEAM_API_URL, { method: 'POST', body });
  const data = await response.json();
  if (Array.isArray(data.team)) {
    team = data.team;
  }
  return data;
}

// Relit l'équipe enregistrée dans la session du serveur.
export async function loadTeam() {
  const response = await fetch(TEAM_API_URL);
  if (!response.ok) {
    throw new Error(`Échec du chargement de l'équipe (HTTP ${response.status})`);
  }
  const data = await response.json();
  team = data.team;
}

const teamToggle = document.querySelector('#team-toggle');
const saveTeamButton = document.querySelector('#save-team');
const detailMessage = document.querySelector('#detail-message');
const teamCount = document.querySelector('#team-count');
const teamCountBadge = document.querySelector('#team-count-badge');
const teamSlots = document.querySelector('#team-slots');
const teamSummary = document.querySelector('#team-summary');
const openTeamButton = document.querySelector('#open-team');
const teamBackButton = document.querySelector('#team-back');

// --- Règles (ne touchent pas au DOM) ----------------------------------------

export function isInTeam(id) {
  return team.includes(id);
}

// Le serveur fait les vérifications (existence, doublon, limite) et renvoie { ok, message }.
export async function removeFromTeam(id) {
  await postTeamAction('remove', id);
}

export async function addToTeam(pokemon) {
  const data = await postTeamAction('add', pokemon.id);
  return { ok: data.ok === true, message: data.message };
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
  teamCount.textContent = team.length;
  teamCountBadge.textContent = team.length;
  saveTeamButton.disabled = team.length === 0;

  document.querySelectorAll('.card').forEach((card) => {
    card.classList.toggle('card-in-team', isInTeam(Number(card.dataset.id)));
  });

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
  teamToggle.addEventListener('click', async () => {
    const pokemon = getCurrentPokemon();

    if (isInTeam(pokemon.id)) {
      await removeFromTeam(pokemon.id);
      renderTeam();
      updateTeamButton(pokemon);
      return;
    }

    const result = await addToTeam(pokemon);
    renderTeam();
    updateTeamButton(pokemon);
    // Après updateTeamButton, qui vide le message.
    showDetailMessage(result.message);
  });

  // Un seul écouteur pour les six boutons × (délégation).
  teamSlots.addEventListener('click', async (event) => {
    const removeButton = event.target.closest('.slot-remove');
    if (!removeButton) {
      return;
    }
    await removeFromTeam(Number(removeButton.dataset.id));
    renderTeam();
  });

  openTeamButton.addEventListener('click', () => {
    renderTeam();
    showView('team');
  });

  teamBackButton.addEventListener('click', () => showView('list'));

  renderTeam();
}
