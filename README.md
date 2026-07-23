# anca-apprentice-backend

Backend API for ANCA Apprentice, built with Express and PostgreSQL.

## Requirements

- Node.js 18+ (or compatible)
- PostgreSQL / Neon PostgreSQL

## Setup

1. Install dependencies

```bash
npm install
```

2. Create a `.env` file in the project root with:

```env
DATABASE_URL=postgresql://neondb_owner:npg_B3gRpuszQht8@ep-solitary-field-attwoah7-pooler.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
PORT=3000
```

3. Initialize the database schema:

```bash
npm run init-db
```

4. Start the server

```bash
npm run dev
```

## API Endpoints

- `GET /` - health check
- `GET /api/db` - database connectivity test
- `GET /api/codes` - list all codes
- `POST /api/codes` - create a new code
- `POST /api/codes/verify` - verify a code
- `PUT /api/codes/:id` - update a code
- `DELETE /api/codes/:id` - delete code by id
- `DELETE /api/codes?code_name=<name>` - delete code by name
- `POST /api/login` - login endpoint
- `GET /api/images` - list uploaded carousel images
- `POST /api/images` - upload a new image for carousel
- `DELETE /api/images?filename=<filename>` - delete a carousel image

## Database Schema

Run this SQL in your Neon database:

```sql
CREATE TABLE IF NOT EXISTS apprentice_codes (
  id SERIAL PRIMARY KEY,
  code_name TEXT NOT NULL UNIQUE,
  code_value TEXT NOT NULL,
  created_by TEXT NOT NULL,
  updated_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);
```

## Notes

- `login` supports `admin` / `admin123` as a hardcoded administrator login.
- Normal users are authenticated by `username-<year>` against the `apprentice_codes` table.
- `code_value` is hashed using bcrypt, so neon stores only hashed values and plaintext passwords cannot be read directly.
- `.env` should not be committed to source control.

## How to inspect codes in Neon

Use Neon Console SQL Editor and run:

```sql
SELECT id, code_name, created_by, created_at, updated_at
FROM apprentice_codes
ORDER BY created_at DESC;
```

This shows code names and metadata. If you want to verify a specific code, use the backend API or login flow, because the stored `code_value` is hashed.


