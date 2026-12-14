// Affichage : crée le DOM d'une carte Pokémon (une seule responsabilité).
// textContent est utilisé à la place de innerHTML : aucune donnée n'est interprétée comme du HTML.

export function createPokemonCard(pokemon) {
  const card = document.createElement('li');
  card.className = 'card';

  const image = document.createElement('img');
  image.src = pokemon.image;
  image.alt = pokemon.name;
  image.loading = 'lazy';

  const number = document.createElement('span');
  number.className = 'card__number';
  number.textContent = `N° ${pokemon.number}`;

  const name = document.createElement('h2');
  name.className = 'card__name';
  name.textContent = pokemon.name;

  const types = document.createElement('p');
  types.className = 'card__types';
  types.textContent = pokemon.types.map((type) => type.label).join(' / ');

  card.append(image, number, name, types);
  return card;
}
