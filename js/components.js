// Fabrique les petits éléments réutilisés par plusieurs écrans.
// Aucun de ces éléments ne dépend de l'état de l'équipe ou de la liste.

// Crée un élément avec une classe et un texte (textContent : jamais de HTML interprété).
export function createElementWith(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

export function createTypePill(type) {
  return createElementWith('li', 'type-pill', type.label);
}

export function createStatRow(stat) {
  const row = document.createElement('li');
  row.className = 'stat-row';

  const bar = document.createElement('div');
  bar.className = 'stat-bar';
  const fill = document.createElement('div');
  fill.className = 'stat-fill';
  // 255 est la valeur maximale d'une statistique.
  fill.style.width = `${Math.min((stat.value / 255) * 100, 100)}%`;
  bar.append(fill);

  row.append(
    createElementWith('span', 'stat-label', stat.label),
    createElementWith('span', 'stat-value', String(stat.value)),
    bar,
  );
  return row;
}
