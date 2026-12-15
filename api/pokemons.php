<?php
// Step 5: GET api/pokemons.php -> the 151 clean Pokémon, in JSON.

require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/json.php';
require __DIR__ . '/../src/pokemon.php';

sendJson(findAllPokemons(getDb()));
