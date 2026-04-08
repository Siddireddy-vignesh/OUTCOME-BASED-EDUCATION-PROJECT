# Migration Guide — Security Fixes

## 1. Install new backend dependencies

```bash
cd backend
npm install
```

This installs `bcrypt` and `jsonwebtoken` which are now required.

## 2. Set up your .env file

```bash
cp .env.example .env
```

Edit `.env` and fill in your actual values:

```
DB_USER=postgres
DB_HOST=localhost
DB_NAME=postgres
DB_PASSWORD=vignesh
DB_PORT=5432
DB_SSL=false
JWT_SECRET=some_very_long_random_string_at_least_32_chars
PORT=5000
```

> ⚠️ Never commit `.env` to git. It is already in `.gitignore`.

## 3. Hash existing plaintext passwords in the database

Because passwords are now compared with bcrypt, any existing plaintext
passwords in your database must be hashed first.

Run this one-time migration script (from the backend folder):

```bash
node scripts/hash-passwords.js
```

Or manually in a Node REPL:

```js
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash('your_plain_password', 10);
console.log(hash); // store this in the DB
```

Then update your `users` table:
```sql
UPDATE users SET password = '<hashed_value>' WHERE username = 'admin';
```

And your `faculty_assignments` table:
```sql
UPDATE faculty_assignments SET password = '<hashed_value>' WHERE faculty_name = 'Jane';
```

## 4. What changed and why

| File | Change | Reason |
|------|--------|--------|
| `backend/db/db.js` | Reads credentials from `.env` | Keeps secrets out of source code |
| `backend/routes/auth.js` | Uses `bcrypt.compare()` + returns JWT | Plaintext passwords are a critical vulnerability |
| `backend/routes/result.js` | Validates table name with regex | Dynamic table names in SQL risk injection |
| `backend/middleware/auth.js` | New file — JWT verify middleware | Protects API routes from unauthenticated access |
| `backend/index.js` | Global error handler added | Prevents unhandled errors from crashing server |
| `frontend/src/services/api.js` | Sends JWT as Bearer token | Every API call is now authenticated |
| `frontend/src/App.js` | PrivateRoute wraps all protected pages | Users can't access routes by typing URL directly |
| `frontend/src/components/Login.js` | Loading state + reusable LoginCard | Better UX, prevents duplicate submissions |
| `frontend/src/components/Dashboard.js` | Specific error messages + helper function | Users see real errors; logic is testable |
