<?php
// Step 6: the team rules, checked by the server.
// Levels: ★ easy, ★★ medium.

const TEAM_MAX = 6;

/**
 * Ids of the team stored in the session, in the order they were added.
 *
 * @return int[]
 */
function getTeam(): array
{
    return $_SESSION['team'] ?? [];
}

/**
 * ★ Finds the French name of a Pokémon, or null if this id does not exist.
 * The id comes from the user: use a prepared query, never put it into the SQL text.
 */
function findPokemonName(PDO $db, int $id): ?string
{
    $statement = $db->prepare('SELECT name FROM pokemon WHERE id = :id');
    $statement->execute(['id' => $id]);
    $name = $statement->fetchColumn();
    return $name === false ? null : $name;
}

/**
 * Adds a Pokémon to the team if the rules allow it.
 *   ★  it exists (otherwise: "Ce Pokémon n'existe pas.")
 *   ★★ it is not already in the team, and the team has fewer than TEAM_MAX Pokémon
 * The messages are the same as on Monday.
 *
 * @return array{ok: bool, message: string}
 */
function addToTeam(PDO $db, int $id): array
{
    $name = findPokemonName($db, $id);
    if ($name === null) {
        return ['ok' => false, 'message' => "Ce Pokémon n'existe pas."];
    }

    $team = getTeam();
    if (in_array($id, $team, true)) {
        return ['ok' => false, 'message' => "$name est déjà dans votre équipe."];
    }
    if (count($team) >= TEAM_MAX) {
        return ['ok' => false, 'message' => 'Équipe complète (' . TEAM_MAX . '/' . TEAM_MAX . ') : retirez un Pokémon depuis Mon équipe.'];
    }

    $team[] = $id;
    $_SESSION['team'] = $team;
    return ['ok' => true, 'message' => "$name rejoint votre équipe !"];
}

/**
 * ★ Removes a Pokémon from the team (nothing happens if it is not in it).
 */
function removeFromTeam(int $id): void
{
    $_SESSION['team'] = array_values(array_filter(getTeam(), fn (int $teamId) => $teamId !== $id));
}
