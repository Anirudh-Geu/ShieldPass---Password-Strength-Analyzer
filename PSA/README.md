# ShieldPass Password Strength Analyzer

A Next.js web application that evaluates password strength based on length, complexity, and uniqueness. It suggests stronger alternatives and tracks previously used passwords using bcrypt-hashed storage in SQLite.

## Features

- **Password validation** — checks length, uppercase, lowercase, numbers, symbols, common-password lists, and predictable patterns
- **Strength scoring** — 0–100 score with weak / fair / good / strong labels
- **Entropy & crack time** — educational cryptography metrics
- **Suggestions** — actionable tips and generated passphrase alternatives
- **Reuse prevention** — SQLite database stores bcrypt hashes only (never plaintext)

## Tech Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- sql.js (SQLite in WebAssembly — no native build tools required)
- bcryptjs for password hashing
- Vitest for unit tests

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm test` | Run analyzer unit tests |
| `npm run lint` | Run ESLint |

## API Endpoints

### `POST /api/analyze`

Analyze a password without saving it.

```json
{ "password": "your-password" }
```

Returns score, strength, validation checks, entropy, suggestions, and `isReused` flag.

### `POST /api/passwords`

Save a password hash to the database. Returns 409 if the password was already saved.

### `GET /api/passwords`

Returns count and timestamps of saved password entries (no hashes exposed).

## Database

SQLite database is auto-created at `data/shieldpass.db` on first API use. Schema:

```sql
CREATE TABLE passwords (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hash TEXT NOT NULL UNIQUE,
  created_at TEXT DEFAULT (datetime('now'))
);
```

## Cryptography Concepts

- **Hashing vs encryption** — bcrypt is one-way; stored passwords cannot be recovered
- **Salting** — bcrypt embeds a unique salt per hash
- **Entropy** — measures unpredictability; longer passwords with mixed character sets have higher entropy
- **Dictionary attacks** — common passwords are rejected via a bundled wordlist

## Project Structure

```
src/
├── app/              # Next.js pages and API routes
├── components/       # React UI components
├── lib/
│   ├── password/     # Core analyzer logic
│   ├── crypto/       # bcrypt utilities
│   └── db/           # SQLite client
└── data/             # Common password list
tests/
└── password/         # Unit tests
```

## Manual Test Checklist

- [ ] Empty password shows score 0
- [ ] `password123` flagged as common and weak
- [ ] Strong password (e.g. `K9#mPx2$vLq8`) scores 80+
- [ ] `aaaaBBBB1111` fails pattern check
- [ ] Save password, then re-enter same — reuse warning appears
- [ ] Save button disabled when password is reused
- [ ] Suggested alternatives populate for weak passwords
