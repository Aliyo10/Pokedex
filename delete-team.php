<?php
// Step 7, bonus ★★★: POST delete-team.php (the "Supprimer" button of my-teams.php) -> deletes a team.

require __DIR__ . '/src/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = (int) filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT);
    $statement = getDb()->prepare('DELETE FROM team WHERE id = :id');
    $statement->execute(['id' => $id]);
}

// Provided: back to the list (the message only if the request was a POST).
header('Location: my-teams.php' . ($_SERVER['REQUEST_METHOD'] === 'POST' ? '?deleted=1' : ''));
exit;
