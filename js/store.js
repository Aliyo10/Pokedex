// Données partagées de l'application : les 151 Pokémon et le Pokémon affiché.
// Seul ce module modifie ces valeurs ; les autres modules passent par ces fonctions.

let allPokemons = [];
let currentPokemon = null;

export function setPokemons(pokemons) {
  allPokemons = pokemons;
}

export function getAllPokemons() {
  return allPokemons;
}

export function getPokemonById(id) {
  return allPokemons.find((pokemon) => pokemon.id === id);
}

export function setCurrentPokemon(pokemon) {
  currentPokemon = pokemon;
}

export function getCurrentPokemon() {
  return currentPokemon;
}
