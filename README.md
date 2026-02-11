# MERN Stack Journal App

A full-stack journaling web application where users write, save, and browse daily entries in a browser. It solves the need for a simple, private place to journal that works on any device and persists entom bactries in a database. I built it to learn how a React frontend, Express API, and MongoDB work together end-to-end. The app is technically interesting for its book-style UI (two-page spread, drag-to-turn), RESTful CRUD flow, and optional cuskground image.

---

## Description

**What it does:** Users see an open-journal interface (cream pages, binding, bookmark). They type entries on the right page, save to the database, and move between entries with Next/Prev or by dragging the book left/right. Each entry has a title, content, and date; dates update automatically for new entries.

**Problem it solves:** Gives a single, persistent place to journal from any browser without accounts (or you can add auth later). Entries are stored in MongoDB so they survive refreshes and device changes.

**Why I built it:** To practice the full MERN stack: designing an API, modeling data with Mongoose, and building a React UI that talks to the backend and handles list navigation and gestures.

**What’s technically interesting:** REST API design, React state for “current page” and entry list, touch/mouse drag detection for page turning, layered CSS (background image + overlay + journal), and Vite proxy so the frontend calls `/api` without CORS issues.

---

## Main Features

- **CRUD for journal entries** – Create, read, update (edit), and delete entries via the API; UI supports create, read, and update.
- **Two-page spread navigation** – Left page shows previous entry (or empty state); right page shows next entry or a blank “new entry” form. Next/Prev buttons and drag left/right to change the current index.
- **Automatic date handling** – New entries use `new Date()` for “today”; saved entries display their stored date. Formatted with `toLocaleDateString()` (e.g. “February 12, 2025”).
- **REST API** – `GET /api/entries` (list, newest first), `GET /api/entries/:id`, `POST /api/entries`, `PUT /api/entries/:id`, `DELETE /api/entries/:id`.
- **Custom background image** – Optional: place `background.jpg` (or `.png`) in `client/public/` for a custom full-screen background with a readability overlay.
- **Responsive layout** – Single-column on small screens; two-page book layout on larger screens.
- **Handwritten-style typography** – Custom fonts (e.g. Caveat) and cream paper styling for a journal feel.

---

## Tech Stack

| Layer        | Technology |
|-------------|------------|
| **Frontend** | React 18, Vite 5 |
| **Backend**  | Node.js, Express 4 |
| **Database** | MongoDB (Mongoose ODM) |
| **HTTP**     | REST, JSON, CORS |
| **Tools**    | npm, dotenv, Git |

---

## How to Run It

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** running locally, or a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) connection string

### Setup

1. **Clone the repo and install dependencies**

   ```bash
   cd "Journal App"
   cd server && npm install && cd ..
   cd client && npm install && cd ..
   ```

2. **Backend environment**

   ```bash
   cd server
   cp .env.example .env
   ```

   Edit `server/.env`:

   - `PORT=5001` (or another port; 5000 is often used by macOS AirPlay)
   - `MONGODB_URI=mongodb://localhost:27017/journal_app` (or your Atlas URI)

3. **Start the backend**

   ```bash
   cd server
   npm run dev
   ```

   Wait for “MongoDB connected” and “Server running on http://localhost:5001”.

4. **Start the frontend** (in a second terminal)

   ```bash
   cd client
   npm run dev
   ```

5. **Open the app**

   In the browser go to **http://localhost:3000**. The Vite dev server proxies `/api` to the backend.

### Optional: Custom background

- Put your image in **`client/public/`** and name it **`background.jpg`** (or `.png`).
- In **`client/src/App.jsx`**, the `<img>` uses `src="/background.jpg"`; change the filename there if you use a different name.

---

## Project Structure

| Path | Purpose |
|------|--------|
| **`server/`** | Express API and MongoDB connection |
| **`server/server.js`** | App entry, CORS, JSON middleware, mounts `/api/entries` |
| **`server/models/Entry.js`** | Mongoose schema (title, content, date, timestamps) |
| **`server/routes/entries.js`** | CRUD handlers for journal entries |
| **`server/.env`** | Local config (not committed); copy from `.env.example` |
| **`client/`** | Vite + React frontend |
| **`client/src/App.jsx`** | Main UI: fetch entries, two-page spread, drag/click navigation, save |
| **`client/src/App.css`** | Journal layout, background layers, sparkles, responsive rules |
| **`client/public/`** | Static assets (e.g. `background.jpg`, favicon) |
| **`client/vite.config.js`** | Vite config; proxy `/api` → backend |

---

## Technical Highlights

- **Data structures:** Entry documents in MongoDB (title, content, date, `_id`, timestamps). Frontend keeps entries in a sorted array (newest first) and a `currentIndex` to show left/right pages.
- **Algorithms / logic:** Linear scan to find current/next entry by index; drag threshold (e.g. 60px) to trigger next/prev; `entry?.date ?? new Date()` for “today” vs stored date.
- **Design decisions:** Single list of entries sorted by date (no per-date routing) to keep state simple; overlay on background image so text stays readable; separate `<img>` for background so the photo loads reliably.
- **Challenges solved:** Port 5000 in use on macOS → use 5001; background image not showing → use an `<img>` layer instead of only CSS `url()`; “blurry” bottom → lighter overlay and smaller ground-path gradient.

---

## Results / Output

- **UI:** Open journal with two cream pages, binding, bookmark, optional sparkles and custom background. Buttons: Save, Next →, ← Prev. Date at top of right page; text area for title and content.
- **Example flow:** Open app → see newest entry or blank right page with today’s date → type and Save → entry appears in list → use Prev to see older entries, Next to go forward. Entries persist across reloads (MongoDB).
- **API example:** `GET /api/entries` returns a JSON array of entries; `POST /api/entries` with `{ "title", "content", "date" }` creates one.

*(You can add a screenshot of the journal UI here if you like.)*

---



- How to structure a **REST API** (routes, status codes, JSON) and connect it to **Mongoose** for CRUD.
- **React state** for list + current index and passing callbacks (onSave, onNext, onPrev) into page components.
- **Touch and mouse** events for drag-to-turn (touchstart/touchend, mousedown/mouseup, delta X and threshold).
- **Layered layout** in CSS: full-screen background image, overlay, then journal and content with z-index so the book sits on top.
- Using **Vite’s proxy** so the frontend can call `/api` during development without CORS.

---

## Future Improvements

- **Authentication** – Sign up / login so each user only sees their own entries.
- **Date picker** – Jump to a specific date instead of only Next/Prev.
- **Delete entry** – Button in the UI that calls `DELETE /api/entries/:id`.
- **Rich text or markdown** – Optional formatting for entries.
- **Deploy** – Backend on Railway/Render, frontend on Vercel/Netlify, MongoDB Atlas.
