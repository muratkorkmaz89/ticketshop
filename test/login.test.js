const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

test('Login mit richtigen Daten führt zum Konto', async () => {
  const res = await request(app)
    .post('/login')
    .type('form')
    .send({ name: 'bigmo', password: 'konzert123' });
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.location, '/konto');
  assert.match(res.headers['set-cookie'][0], /^sid=/);
});

test('Falsches Passwort gibt 401', async () => {
  const res = await request(app)
    .post('/login')
    .type('form')
    .send({ name: 'bigmo', password: 'falsch' });
  assert.strictEqual(res.status, 401);
});

test('Konto ohne Login leitet zur Anmeldung', async () => {
  const res = await request(app).get('/konto');
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.location, '/login?next=%2Fkonto');
});

test('Login mit next führt zurück zum Ticket', async () => {
  const res = await request(app)
    .post('/login?next=/tickets/42')
    .type('form')
    .send({ name: 'bigmo', password: 'konzert123' });
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.location, '/tickets/42');
});

test('Ticket ohne Login merkt sich die Adresse', async () => {
  const res = await request(app).get('/tickets/42');
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.location, '/login?next=%2Ftickets%2F42');
});

test('Startseite zeigt Konzerte', async () => {
  const res = await request(app).get('/');
  assert.strictEqual(res.status, 200);
  assert.match(res.text, /Jazz im Keller/);
});

test('Konto begrüßt den angemeldeten Nutzer', async () => {
  const login = await request(app)
    .post('/login')
    .type('form')
    .send({ name: 'bigmo', password: 'konzert123' });
  const res = await request(app)
    .get('/konto')
    .set('Cookie', login.headers['set-cookie'][0].split(';')[0]);
  assert.strictEqual(res.status, 200);
  assert.match(res.text, /Hallo Big Mo/);
});
