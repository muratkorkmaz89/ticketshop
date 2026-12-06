const express = require('express');
const crypto = require('crypto');

const users = [{ name: 'bigmo', anzeige: 'Big Mo', password: 'konzert123' }];
const sessions = new Map();

const concerts = [
  { id: 1, title: 'Sommernacht Open Air', ort: 'Leipzig', preis: 39 },
  { id: 42, title: 'Jazz im Keller', ort: 'Hamburg', preis: 24 },
  { id: 7, title: 'Rockfabrik Live', ort: 'Köln', preis: 45 },
];

function currentUser(req) {
  const m = /sid=([a-f0-9]+)/.exec(req.headers.cookie || '');
  return m ? sessions.get(m[1]) : undefined;
}

function requireLogin(req, res, next) {
  if (!currentUser(req)) return res.redirect('/login');
  next();
}

function page(title, body) {
  return `<!doctype html><html lang="de"><meta charset="utf-8">
<title>${title} – Ticketshop</title><h1>${title}</h1>${body}</html>`;
}

const app = express();
app.use(express.urlencoded({ extended: false }));

app.get('/login', (req, res) => {
  res.send(page('Anmelden', `<form method="post" action="/login">
<input name="name" placeholder="Name">
<input name="password" type="password" placeholder="Passwort">
<button>Anmelden</button></form>`));
});

app.post('/login', (req, res) => {
  const { name, password } = req.body;
  const user = users.find((u) => u.name === name && u.password === password);
  if (!user) {
    return res.status(401).send(page('Anmelden', '<p>Name oder Passwort falsch.</p>'));
  }
  const sid = crypto.randomBytes(16).toString('hex');
  sessions.set(sid, user);
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; Path=/; SameSite=Lax`);
  res.redirect('/konto');
});

app.post('/logout', (req, res) => {
  const m = /sid=([a-f0-9]+)/.exec(req.headers.cookie || '');
  if (m) sessions.delete(m[1]);
  res.setHeader('Set-Cookie', 'sid=; Max-Age=0; Path=/');
  res.redirect('/');
});

app.get('/', (req, res) => {
  const list = concerts
    .map((c) => `<li><a href="/tickets/${c.id}">${c.title}</a>, ${c.ort}</li>`)
    .join('');
  res.send(page('Konzerte', `<ul>${list}</ul><a href="/konto">Mein Konto</a>`));
});

app.get('/tickets/:id', requireLogin, (req, res) => {
  const c = concerts.find((x) => x.id === Number(req.params.id));
  if (!c) return res.status(404).send(page('Nicht gefunden', ''));
  res.send(page(c.title, `<p>${c.ort}, ${c.preis} Euro</p><button>Kaufen</button>`));
});

app.get('/konto', requireLogin, (req, res) => {
  res.send(page('Mein Konto', `<p>Hallo ${currentUser(req).anzeige}!</p>
<form method="post" action="/logout"><button>Abmelden</button></form>`));
});

module.exports = app;
