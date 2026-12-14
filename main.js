// Point d'entrée : orchestre le chargement et l'affichage.
import { loadPokedex } from './js/data.js';
import { createPokemonCard } from './js/render.js';

const list = document.querySelector('#pokedex');
const errorBox = document.querySelector('#error');

async function main() {
  try {
    const pokemons = await loadPokedex();
    list.replaceChildren(...pokemons.map(createPokemonCard));
  } catch (error) {
    errorBox.textContent = 'Impossible de charger les Pokémon.';
    console.error(error);
  }
}

main();
