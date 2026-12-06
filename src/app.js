const express = require('express');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const views = require('./views');

const users = [{ name: 'bigmo', anzeige: 'Big Mo', password: 'konzert123' }];
const sessions = new Map();

const concerts = [
  { id: 1, title: 'Sommernacht Open Air', datum: '18.07.2026', ort: 'Leipzig', preis: 39 },
  { id: 42, title: 'Jazz im Keller', datum: '05.09.2026', ort: 'Hamburg', preis: 24 },
  { id: 7, title: 'Rockfabrik Live', datum: '21.11.2026', ort: 'Köln', preis: 45 },
];

function sid(req) {
  const m = /sid=([a-f0-9]+)/.exec(req.headers.cookie || '');
  return m ? m[1] : undefined;
}

function currentUser(req) {
  return sessions.get(sid(req));
}

function requireLogin(req, res, next) {
  if (!currentUser(req)) {
    return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
  }
  next();
}

function safeNext(next) {
  if (typeof next !== 'string') return '/konto';
  if (!next.startsWith('/')) return '/konto';
  if (next.startsWith('//')) return '/konto';
  if (next.includes('\\')) return '/konto';
  if (next.includes('\r') || next.includes('\n')) return '/konto';
  return next;
}

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get('/', (req, res) => {
  res.send(views.startseite(concerts, currentUser(req)));
});

app.get('/login', (req, res) => {
  res.send(views.login(currentUser(req), undefined, req.query.next));
});

app.post('/login', (req, res) => {
  const { name, password } = req.body;
  const user = users.find((u) => u.name === name && u.password === password);
  if (!user) {
    return res.status(401).send(views.login(undefined, 'Name oder Passwort falsch.', req.query.next));
  }
  const id = crypto.randomBytes(16).toString('hex');
  sessions.set(id, user);
  res.setHeader('Set-Cookie', `sid=${id}; HttpOnly; Path=/; SameSite=Lax`);
  res.redirect(safeNext(req.query.next));
});

app.post('/logout', (req, res) => {
  sessions.delete(sid(req));
  res.setHeader('Set-Cookie', 'sid=; Max-Age=0; Path=/');
  res.redirect('/');
});

app.get('/tickets/:id', requireLogin, (req, res) => {
  const user = currentUser(req);
  const c = concerts.find((x) => x.id === Number(req.params.id));
  if (!c) return res.status(404).send(views.nichtGefunden(user));
  res.send(views.ticket(c, user));
});

app.get('/konto', requireLogin, (req, res) => {
  res.send(views.konto(currentUser(req)));
});

module.exports = app;
