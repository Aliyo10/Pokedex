<?php
// Step 6: the team, kept in the session.
// Levels: ★ easy, ★★ medium.
//   GET  api/team.php                     -> {"team": [1, 4, 7]}
//   POST api/team.php  action=add&id=25   -> {"team": [...], "ok": true, "message": "Pikachu rejoint votre équipe !"}
//   POST api/team.php  action=remove&id=25

session_start();

require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/json.php';
require __DIR__ . '/../src/team.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    sendJson(['team' => getTeam()]);
}

$action = $_POST['action'] ?? '';
$id = (int) filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT);

if ($action === 'add') {
    $result = addToTeam(getDb(), $id);
    sendJson(['ok' => $result['ok'], 'team' => getTeam(), 'message' => $result['message']], $result['ok'] ? 200 : 400);
}

if ($action === 'remove') {
    removeFromTeam($id);
    sendJson(['team' => getTeam()]);
}

sendJson(['message' => 'Action inconnue : utilisez add ou remove.'], 400);
