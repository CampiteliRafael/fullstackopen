# Blog List API

Exercises 4.1–4.23 of Full Stack Open, Part 4.

The exercises build one application progressively. This repository keeps the
complete result in one project directory, following the same grouped-folder
convention used by the other parts of this repository.

## Requirements

- Node.js 22.3.0 or newer
- MongoDB (local or MongoDB Atlas)

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and configure `MONGODB_URI` and `SECRET`.

3. Start the development server:

   ```sh
   npm run dev
   ```

The API listens on `http://localhost:3003` by default.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Application database |
| `MONGODB_URI_TEST` | Separate database used by integration tests |
| `SECRET` | Secret used to sign and verify JWTs |
| `PORT` | HTTP server port (default: 3003) |

Never commit your real `.env` file or database credentials. Use a different
database for tests so test cleanup cannot affect development data.

## API

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| GET | `/api/blogs` | No | List blogs, including creator details |
| POST | `/api/blogs` | Bearer token | Create a blog for the logged-in user |
| PUT | `/api/blogs/:id` | No | Update blog fields |
| DELETE | `/api/blogs/:id` | Bearer token | Delete a blog owned by the logged-in user |
| GET | `/api/users` | No | List users and their blogs |
| POST | `/api/users` | No | Create a user |
| POST | `/api/login` | No | Authenticate and receive a JWT |

### Creating a user

```json
{
  "username": "rafael",
  "name": "Rafael",
  "password": "secret"
}
```

Usernames and passwords are required and must contain at least three
characters. Passwords are stored as bcrypt hashes and are never returned by
the API.

### Logging in

```json
{
  "username": "rafael",
  "password": "secret"
}
```

Use the returned token in protected requests:

```
Authorization: Bearer <token>
```

### Creating a blog

```json
{
  "title": "Understanding Node.js",
  "author": "Jane Doe",
  "url": "https://example.com/node",
  "likes": 12
}
```

If `likes` is omitted, it defaults to `0`. The `title` and `url` fields are
required.

## Tests

The unit tests for helper functions do not need a database. The API integration
tests use `MONGODB_URI_TEST`.

1. Add a test database URI to `.env`:

   ```env
   MONGODB_URI_TEST=mongodb://127.0.0.1:27017/bloglist_test
   ```

2. Run all tests:

   ```sh
   npm test
   ```

Tests run sequentially because the integration suites share the test database.
The API test suites are skipped when `MONGODB_URI_TEST` is not configured.

## Exercise coverage

- **4.1–4.2:** npm project, Express API, MongoDB connection and modular structure.
- **4.3–4.7:** helper functions and unit tests.
- **4.8–4.12:** API integration tests, `id` serialization, default likes and
  request validation.
- **4.13–4.14:** delete and update blog operations.
- **4.15–4.16:** user creation, password hashing, listing and validation.
- **4.17:** blog/user relationship and populated responses.
- **4.18–4.19:** JWT login and authenticated blog creation.
- **4.20–4.22:** token extraction, user extraction and creator-only deletion.
- **4.23:** authenticated blog creation tests and missing-token rejection.

## Scripts

- `npm start`: start the API
- `npm run dev`: start with Node.js watch mode
- `npm test`: run unit and integration tests sequentially
