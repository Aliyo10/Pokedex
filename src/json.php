<?php
// Provided: sends a JSON response and stops the script.

/**
 * @param mixed $data what to send (array, number, string…)
 * @param int $status HTTP status code: 200 OK, 400 bad request, 404 not found…
 */
function sendJson(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
