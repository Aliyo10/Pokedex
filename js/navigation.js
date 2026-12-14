// Affiche un seul écran à la fois : 'list', 'detail' ou 'team'.

const VIEW_IDS = {
  list: '#view-list',
  detail: '#view-detail',
  team: '#view-team',
};

export function showView(name) {
  for (const [viewName, selector] of Object.entries(VIEW_IDS)) {
    document.querySelector(selector).hidden = viewName !== name;
  }
  window.scrollTo(0, 0);
}
