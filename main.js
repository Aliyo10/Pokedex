// Point d'entrée : charge les données puis branche l'interface.
import { loadPokedex } from './js/data.js';
import { setPokemons, setupList, refreshList } from './js/pokedex.js';

const errorBox = document.querySelector('#error');

async function main() {
  setupList();

  try {
    setPokemons(await loadPokedex());
    refreshList();
  } catch (error) {
    errorBox.textContent = 'Impossible de charger les Pokémon.';
    console.error(error);
  }
}

main();
