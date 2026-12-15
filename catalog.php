<?php
// Étape 5 : le catalogue lit les Pokémon dans la base.

require __DIR__ . '/src/db.php';
require __DIR__ . '/src/pokemon.php';
$pokemons = findAllPokemons(getDb());

$pageTitle = 'Catalogue';
require __DIR__ . '/partials/header.php';
?>

<p class="status"><?= count($pokemons) ?> Pokémon</p>

<ul class="grid">
  <?php foreach ($pokemons as $pokemon): ?>
    <li>
      <div class="card">
        <span class="card-number">#<?= htmlspecialchars($pokemon['number']) ?></span>
        <img
          class="card-image"
          src="<?= htmlspecialchars($pokemon['image']) ?>"
          alt=""
          width="72"
          height="72"
        >
        <span class="card-name"><?= htmlspecialchars($pokemon['name']) ?></span>
      </div>
    </li>
  <?php endforeach; ?>
</ul>

<?php require __DIR__ . '/partials/footer.php'; ?>
