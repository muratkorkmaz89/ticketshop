# Ticketshop

Ein kleiner Ticketshop mit Login, gebaut mit Node.js und Express.
Konzerte ansehen, anmelden, Tickets und eigenes Konto aufrufen.

## Loslegen

    npm install
    npm test
    npm start

Danach läuft die Seite auf http://localhost:3000.
Zum Ausprobieren gibt es einen Testnutzer (`bigmo`, Passwort `konzert123`).

Die Nutzer liegen noch im Speicher, eine Datenbank kommt später dazu.

Die Oberfläche nutzt Bootstrap 5 (per CDN). Das HTML steht in `src/views.js`,
Konzerte und Preise stehen aktuell fest in `src/app.js`.
