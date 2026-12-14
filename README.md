# Pokédex

Pokédex de poche en JavaScript vanilla : affiche les 151 premiers Pokémon avec leur numéro, leur nom français, leurs types, leur taille, leur poids, leurs capacités, leur description et leurs statistiques.

Données : [pokedex-data](https://github.com/mickaellambert-training/pokedex-data) (chargées avec `fetch`).

## Lancer le projet

Les modules ES ne fonctionnent pas en ouvrant `index.html` directement : il faut un petit serveur local.

```powershell
cd C:\Users\aliyo\dev\Pokedex
py -m http.server 8000
```

Puis ouvrir :

- http://localhost:8000 : le Pokédex
- http://localhost:8000/tests.html : les tests de `js/data.js`

## Structure

```
Pokedex/
├── index.html        # page principale
├── main.js           # point d'entrée : charge les données et affiche les cartes
├── js/
│   ├── data.js       # chargement (fetch) et transformation des données
│   └── render.js     # création du DOM d'une carte Pokémon
├── css/
│   └── style.css
└── tests.html        # tests dans le navigateur
```

## Principes

- **Responsabilité unique** : chaque fonction de `data.js` fait une seule transformation (un champ à la fois), `toPokemon` les assemble.
- **Injection des données** : les fonctions reçoivent leurs listes de référence en paramètres, elles ne lisent aucune variable globale.
- **Ouvert à l'extension** : les libellés des statistiques sont dans `STAT_LABELS`.
- **Affichage sûr** : `render.js` utilise `textContent`, jamais `innerHTML`.
