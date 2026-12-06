const CSS = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';

function layout(title, body, user) {
  const nav = user
    ? `<a class="nav-link" href="/konto">Konto</a>
<form class="d-inline" method="post" action="/logout">
<button class="btn btn-outline-light btn-sm">Abmelden</button></form>`
    : '<a class="nav-link" href="/login">Anmelden</a>';
  return `<!doctype html>
<html lang="de" data-bs-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} – Ticketshop</title>
<link rel="stylesheet" href="${CSS}">
</head>
<body class="d-flex flex-column min-vh-100">
<nav class="navbar bg-black border-bottom border-secondary">
<div class="container">
<a class="navbar-brand fw-bold" href="/">Ticketshop</a>
<div class="d-flex align-items-center gap-3">${nav}</div>
</div>
</nav>
<main class="container py-4 flex-grow-1">${body}</main>
<footer class="container py-3 border-top border-secondary text-secondary small">
Ticketshop, ein kleines Übungsprojekt
</footer>
</body>
</html>`;
}

function startseite(concerts, user) {
  const cards = concerts.map((c) => `<div class="col-12 col-md-6 col-lg-4">
<div class="card h-100 shadow">
<div class="card-body d-flex flex-column">
<h2 class="h5 card-title">${c.title}</h2>
<p class="card-text text-secondary mb-1">${c.datum}, ${c.ort}</p>
<p class="card-text fs-5 fw-semibold">${c.preis} Euro</p>
<a class="btn btn-primary mt-auto" href="/tickets/${c.id}">Ticket ansehen</a>
</div></div></div>`).join('');
  const body = `<h1 class="mb-4">Konzerte</h1><div class="row g-4">${cards}</div>`;
  return layout('Konzerte', body, user);
}

function login(user, fehler, next) {
  const ziel = next ? '/login?next=' + encodeURIComponent(next) : '/login';
  const meldung = fehler ? `<div class="alert alert-danger">${fehler}</div>` : '';
  return layout('Anmelden', `<div class="row justify-content-center">
<div class="col-12 col-sm-8 col-md-6 col-lg-4">
<div class="card shadow"><div class="card-body">
<h1 class="h4 mb-3">Anmelden</h1>${meldung}
<form method="post" action="${ziel}">
<div class="mb-3"><label class="form-label" for="name">Name</label>
<input class="form-control" id="name" name="name" required></div>
<div class="mb-3"><label class="form-label" for="password">Passwort</label>
<input class="form-control" id="password" name="password" type="password" required></div>
<button class="btn btn-primary w-100">Anmelden</button>
</form></div></div></div></div>`, user);
}

function ticket(c, user) {
  return layout(c.title, `<div class="card shadow col-lg-6"><div class="card-body">
<h1 class="h3 card-title">${c.title}</h1>
<p class="text-secondary">${c.datum}, ${c.ort}</p>
<p class="fs-4 fw-semibold">${c.preis} Euro</p>
<button class="btn btn-primary">Kaufen</button>
</div></div>`, user);
}

function konto(user) {
  return layout('Mein Konto', `<div class="card shadow col-lg-6"><div class="card-body">
<h1 class="h3 card-title">Mein Konto</h1>
<p class="card-text">Hallo ${user.anzeige}!</p>
<form method="post" action="/logout">
<button class="btn btn-outline-light">Abmelden</button></form>
</div></div>`, user);
}

function nichtGefunden(user) {
  return layout('Nicht gefunden', `<div class="card shadow col-lg-6"><div class="card-body">
<h1 class="h3 card-title">Nicht gefunden</h1>
<p class="card-text">Diese Seite gibt es nicht.</p>
<a class="btn btn-primary" href="/">Zu den Konzerten</a>
</div></div>`, user);
}

module.exports = { startseite, login, ticket, konto, nichtGefunden };
