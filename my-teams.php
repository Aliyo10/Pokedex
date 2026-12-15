<?php
// Step 7: GET my-teams.php -> the saved teams, newest first.
// Levels: ★ easy, ★★ medium, ★★★ hard.

require __DIR__ . '/src/db.php';

$pageTitle = 'Mes équipes';

// TODO ★★ One row per team member, newest team first, members in their order:
//          the columns id, name, created_at (of the team), pokemon_id and pokemon_name.
//          Instructions: step 7 page, section « Mes équipes ».
$sql = 'SELECT t.id, t.name, t.created_at, p.id AS pokemon_id, p.name AS pokemon_name
        FROM team t
        JOIN team_member m ON m.team_id = t.id
        JOIN pokemon p ON p.id = m.pokemon_id
        ORDER BY t.created_at DESC, t.id DESC, m.position';

// One row per member: group them by team.
$teams = [];
foreach (getDb()->query($sql) as $row) {
    $teams[$row['id']]['name'] = $row['name'];
    $teams[$row['id']]['created_at'] = $row['created_at'];
    $teams[$row['id']]['members'][] = ['id' => $row['pokemon_id'], 'name' => $row['pokemon_name']];
}

require __DIR__ . '/partials/header.php';
?>
<?php if (isset($_GET['error'])): ?>
  <p class="toast">Équipe non enregistrée : donnez-lui un nom (40 caractères au plus) et ajoutez au moins un Pokémon.</p>
<?php elseif (isset($_GET['saved'])): ?>
  <p class="toast">Équipe enregistrée !</p>
<?php elseif (isset($_GET['deleted'])): ?>
  <p class="toast">Équipe supprimée.</p>
<?php endif; ?>

<?php if (count($teams) === 0): ?>
  <p class="status">Aucune équipe enregistrée pour l'instant.</p>
<?php endif; ?>

<ul class="saved-teams">
  <?php foreach ($teams as $teamId => $team): ?>
    <li class="saved-team">
      <h2 class="saved-team-name"><?= htmlspecialchars($team['name']) ?></h2>
      <p class="saved-team-date">Enregistrée le <?= date('d/m/Y à H:i', strtotime($team['created_at'])) ?></p>
      <ul class="saved-team-members">
        <?php foreach ($team['members'] as $member): ?>
          <li>
            <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/<?= (int) $member['id'] ?>.png" alt="" width="48" height="48">
            <?= htmlspecialchars($member['name']) ?>
          </li>
        <?php endforeach; ?>
      </ul>
      <form class="saved-team-delete" method="post" action="delete-team.php">
        <input type="hidden" name="id" value="<?= (int) $teamId ?>">
        <button type="submit" class="chip">Supprimer</button>
      </form>
    </li>
  <?php endforeach; ?>
</ul>
<?php require __DIR__ . '/partials/footer.php'; ?>
