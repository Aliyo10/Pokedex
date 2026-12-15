<?php
// Step 5: the connection to the database, shared by every PHP file.
// Levels: ★ easy, ★★ medium, ★★★ hard.

/**
 * ★ Returns the PDO connection, created once and then reused.
 * The settings (host, port, dbname, user, password) are in config.php.
 */
function getDb(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $config = require __DIR__ . '/../config.php';
        $dsn = "mysql:host={$config['host']};port={$config['port']};dbname={$config['dbname']};charset=utf8mb4";
        $pdo = new PDO($dsn, $config['user'], $config['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
    return $pdo;
}
