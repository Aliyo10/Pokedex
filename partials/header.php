<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= htmlspecialchars($pageTitle ?? 'Pokédex') ?> · Pokédex</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <header class="top">
    <h1><?= htmlspecialchars($pageTitle ?? 'Pokédex') ?></h1>
    <nav>
      <a href="index.html">Pokédex (JavaScript)</a> ·
      <a href="catalog.php">Catalogue (PHP)</a>
    </nav>
  </header>

  <main>
