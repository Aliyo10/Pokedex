// Données : chargement (I/O) et transformation (fonctions pures).
// Chaque fonction a une seule responsabilité (SRP) et reçoit ses données
// en paramètres (DIP) : elle ne dépend d'aucune variable globale.

export const DATA_URL = 'https://mickaellambert-training.github.io/pokedex-data/';

// Configuration : ajouter une statistique = ajouter une ligne (OCP).
export const STAT_LABELS = {
  hp: 'PV',
  attack: 'ATQ',
  defense: 'DÉF',
  'special-attack': 'ATQ SPÉ',
  'special-defense': 'DÉF SPÉ',
  speed: 'VIT',
};

const FRENCH = 'fr';

// --- Chargement ------------------------------------------------------------

// fetch ne lève pas d'erreur sur un 404 : on vérifie response.ok nous-mêmes.
export async function fetchJson(fileName) {
  const response = await fetch(DATA_URL + fileName);

  if (!response.ok) {
    throw new Error(`Échec du chargement de ${fileName} (HTTP ${response.status})`);
  }

  return await response.json();
}

export async function loadPokedex() {
  const rawPokemons = await fetchJson('pokemons.json');
  const typesList = await fetchJson('types.json');
  const abilitiesList = await fetchJson('abilities.json');

  return rawPokemons.map((rawPokemon) => toPokemon(rawPokemon, typesList, abilitiesList));
}

// --- Petites fonctions de transformation ----------------------------------

export function formatNumber(id) {
  return String(id).padStart(3, '0');
}

export function getFrenchName(names) {
  return names.find((entry) => entry.language === FRENCH).name;
}

export function getImage(sprites) {
  return sprites.other['official-artwork'].front_default;
}

// Décimètres -> mètres, virgule française : 5 -> "0,5 m"
export function formatHeight(decimeters) {
  return `${(decimeters / 10).toFixed(1).replace('.', ',')} m`;
}

// Hectogrammes -> kilogrammes : 90 -> "9,0 kg"
export function formatWeight(hectograms) {
  return `${(hectograms / 10).toFixed(1).replace('.', ',')} kg`;
}

export function getDescription(descriptions) {
  const frenchTexts = descriptions.filter((entry) => entry.language === FRENCH);
  const last = frenchTexts.at(-1);

  if (!last) {
    return '';
  }

  return last.flavor_text.replace(/\s+/g, ' ');
}

// Cherche le nom français d'un élément (type ou capacité) dans une liste de référence.
function findFrenchLabel(referenceList, key) {
  const entry = referenceList.find((item) => item.name === key);
  return entry ? entry.names[FRENCH] : key;
}

export function getTypes(rawTypes, typesList) {
  return rawTypes.map((rawType) => {
    return {
      key: rawType.type,
      label: findFrenchLabel(typesList, rawType.type),
    };
  });
}

export function getAbilities(rawAbilities, abilitiesList) {
  return rawAbilities.map((rawAbility) => findFrenchLabel(abilitiesList, rawAbility.ability));
}

export function getStats(rawStats) {
  return rawStats.map((rawStat) => {
    return {
      key: rawStat.stat,
      label: STAT_LABELS[rawStat.stat],
      value: rawStat.base_stat,
    };
  });
}

// --- Assemblage ------------------------------------------------------------

// Assemble un Pokémon propre à partir des données brutes et des listes de référence.
export function toPokemon(rawPokemon, typesList, abilitiesList) {
  return {
    id: rawPokemon.id,
    number: formatNumber(rawPokemon.id),
    name: getFrenchName(rawPokemon.names),
    types: getTypes(rawPokemon.types, typesList),
    height: formatHeight(rawPokemon.height),
    weight: formatWeight(rawPokemon.weight),
    abilities: getAbilities(rawPokemon.abilities, abilitiesList),
    description: getDescription(rawPokemon.flavor_text_entries),
    image: getImage(rawPokemon.sprites),
    stats: getStats(rawPokemon.stats),
  };
}
