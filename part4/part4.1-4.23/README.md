# Blog List API

Exercises 4.1–4.23 of Full Stack Open, Part 4.

This application starts as a small Express API connected to MongoDB. It will be
extended incrementally throughout the exercises.

## Requirements

- Node.js 22.12 or newer
- MongoDB database (local or MongoDB Atlas)

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your own
   MongoDB connection string.

3. Start the development server:

   ```sh
   npm run dev
   ```

The API listens on `http://localhost:3003` by default. Set `PORT` in
`.env` to change the port.

## Exercise 4.1 — List blogs

The initial API exposes:

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/blogs` | Returns all blogs as JSON |

A blog document has the following fields:

- `title`: blog title
- `author`: blog author
- `url`: blog URL
- `likes`: number of likes

At this stage, the application only implements listing blogs. The create,
update, and delete operations will be introduced in later exercises.

## Scripts

- `npm start`: start the server
- `npm run dev`: start the server with Node.js watch mode
