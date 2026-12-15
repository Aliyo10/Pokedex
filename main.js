// Point d'entrée : charge les données puis branche les écrans.
import { loadPokedex } from './js/data.js';
import { setPokemons } from './js/store.js';
import { setupList, refreshList } from './js/pokedex.js';
import { setupTeam, loadTeam, renderTeam } from './js/team.js';

const errorBox = document.querySelector('#error');

async function main() {
  setupList();
  setupTeam();

  try {
    setPokemons(await loadPokedex());
    refreshList();
  } catch (error) {
    errorBox.textContent = 'Impossible de charger les Pokémon.';
    console.error(error);
  }

  try {
    await loadTeam();
    renderTeam();
  } catch (error) {
    console.error(error);
  }
}

main();
