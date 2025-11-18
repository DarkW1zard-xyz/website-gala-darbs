# Mental Health Support — Static Site

This is a small static website with two interactive features:

- A short mental-health self-check quiz (for self-reflection only).
- A simple ticket system that stores tickets in your browser (localStorage). Tickets are private to your device; they are not sent anywhere by the site.

How to open

1. Open `index.html` in your browser (double-click or use "Open with" in your file manager).

Notes about tickets

- Tickets are kept in localStorage under the key `mh_tickets_v1`.
- Use the "Export Tickets" button to download a JSON file with your tickets if you want to share them or keep a backup.
- Clearing browser data will remove stored tickets.

Note about personal information

- The ticket form only requests an optional name and the ticket content (subject, priority, message). It does not collect email addresses or other personal identifiers by default. Tickets are stored locally in your browser unless you choose to export them.

Privacy & Safety

This site is not a medical tool. If you are in crisis, contact local emergency services or a crisis hotline immediately. See the Resources section on the site for links.

Files added

- `index.html` — main page and markup
- `styles.css` — page styles
- `scripts.js` — client-side logic for tickets and quiz

If you'd like, I can add a server backend (Node/Express) to persist tickets to a database. That backend can store only the fields you approve (for example, name + message) and avoid collecting email addresses. Tell me which database and hosting you'd like (MySQL / SQLite / Postgres, and hosting such as a VPS or Heroku/Render) and I will scaffold the server and migrations.

Server (Node/Express) — local MySQL

I added a small Express server that can persist tickets to a local MySQL database. Files added:

- `package.json` — node dependencies and start scripts
- `server.js` — Express API for tickets (endpoints: GET /api/tickets, GET /api/tickets/:id, POST /api/tickets, DELETE /api/tickets/:id)
- `db.js` — MySQL connection helper using `mysql2/promise`
- `migrations/create_tickets.sql` — SQL to create the `tickets` table
- `.env.example` — example environment variables

Quick local setup

1. Install Node dependencies:

```powershell
npm install
```

2. Create the database and run the migration (example using MySQL CLI):

```powershell
# Start MySQL shell or use a GUI. Example (MySQL CLI):
mysql -u root -p
# inside MySQL shell:
CREATE DATABASE mh_support CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mh_support;
SOURCE migrations/create_tickets.sql;
EXIT;
```

3. Copy `.env.example` to `.env` and fill DB credentials.

4. Start the server:

```powershell
npm start
```

5. Open `index.html` in your browser (or visit http://localhost:3000/index.html if you start the server and want static files served). The frontend will try the API and persist tickets to MySQL when available.

Security & privacy

- The server stores only the fields the frontend sends (id, name, subject, priority, message, created). No emails are collected.
- For production, restrict CORS origins, use HTTPS, and secure the database credentials.
