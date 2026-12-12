# Hemfolio

A measurement book for tailoring studios. The studio owner records a fitting once, assigns the client to a tailor, and can hand the work to someone else without forwarding a copy of the client's measurements.

![Hemfolio client directory with fictional records](docs/studio.png)

## Try both roles locally

With Node.js 24 installed, run these commands in a fresh clone.

```sh
npm ci
npm run demo
```

Open the local URL printed in your terminal. Sign in as **admin@example.test** with the temporary password shown there. Open a private browser window and sign in as **tailor@example.test** with the same password.

The admin sees three fictional clients. The tailor sees only Ari Lane. Assign another client to Jamie Lee as the admin, then refresh the tailor’s window to see the change.

The demo uses a fresh temporary SQLite database each time. Stop it with Ctrl+C before starting the regular app. Use fictional data only.

## From fitting to handoff

1. An administrator adds a client, chooses inches or centimetres, and records up to 14 measurements and fitting notes.
2. The administrator assigns the client to a tailor. That tailor can search and read their own assignments.
3. When the work changes hands, the previous tailor loses access on the next request, including through a saved link. Previously viewed information cannot be recalled.

| Studio sign-in | Measurement record |
| --- | --- |
| ![Sign-in page](docs/login.png) | ![Upper and lower body measurements](docs/client.png) |

## Run locally

Use Node.js 24 and npm. Start in a fresh clone with no database environment variables set. The first command after installation creates your administrator in a local SQLite database.

```sh
npm ci
ADMIN_EMAIL='owner@example.com' ADMIN_NAME='Studio Owner' ADMIN_PASSWORD='replace-with-a-unique-long-password' npm run admin:create
npm run dev
```

Replace the example credentials before running the command. Open [localhost:3000](http://localhost:3000), sign in and select **Your tailors** to create a team account. The setup command refuses to create a second administrator. The screenshots use fictional records. A regular installation starts empty.

## How it works

- **Next.js and TypeScript** handle pages and server actions. [Client queries](lib/db.ts) apply assignment rules to both directory searches and individual records.
- **Storage** defaults to `data/hemfolio.sqlite`. Set `DATABASE_PATH` for a different persistent file. For PostgreSQL, apply the [initial schema](netlify/database/migrations/202612110001_initial.sql) to an empty database and export `DATABASE_URL` for both the admin command and the app. `NETLIFY_DB_URL` takes precedence.
- **Authentication** uses salted scrypt password hashes and HTTP-only session cookies. The database stores a hash of each session token.
- **Mobile installation** uses a web manifest and platform icons. The [service worker](public/sw.js) caches the offline notice only. Client records require a connection.

## Verification

```sh
npm run typecheck
npm test
npm run build
```

The tests cover assignment boundaries, search, reassignment, password verification and install detection. The access tests use disposable SQLite storage.

## Hosting

Use HTTPS, persistent storage and protected backups. Use PostgreSQL on serverless hosts. Keep credentials outside Git and configure request limits at the proxy. Before entering real client information, verify account access and backup restoration in your own environment.
