# Flow — Smart Event Scheduler

A full-stack event scheduler with conflict detection and smart free-slot suggestions.

## Stack
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Frontend:** Vanilla HTML/CSS/JS (glassmorphism UI), served as a static file from Express

## Features
- Create, view, and delete events with title, location, category, date, and time
- Automatic **conflict detection** — overlapping events on the same day are flagged as "CLASH"
- **Smart free-slot suggestion** — pick a date + duration, get available time slots between 8 AM–9 PM
- Category tags (Work / Personal / Health / Social) with color-coded badges
- Live stats dashboard (total events, today's events, clashes, days planned)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and set your MongoDB connection string:
   ```bash
   cp .env.example .env
   ```
   If you're running MongoDB locally, the default `mongodb://localhost:27017/flow-scheduler` works out of the box.
   For MongoDB Atlas, paste your connection string from the Atlas dashboard instead.

3. **Run the server**
   ```bash
   npm start
   ```
   Or for auto-restart during development:
   ```bash
   npm run dev
   ```

4. **Open the app**
   Visit `http://localhost:5000` in your browser.

## API Endpoints

| Method | Endpoint                          | Description                          |
|--------|------------------------------------|---------------------------------------|
| GET    | `/api/events`                      | Get all events (with conflict flags) |
| POST   | `/api/events`                      | Create a new event                    |
| DELETE | `/api/events/:id`                  | Delete an event                       |
| GET    | `/api/events/suggest?date=&duration=` | Get free slots for a given day and duration |

## Project Structure
```
flow-scheduler/
├── server.js           # Express app entry point
├── models/
│   └── Event.js        # Mongoose schema
├── routes/
│   └── events.js       # API routes + conflict/suggestion logic
├── public/
│   └── index.html      # Frontend (glassmorphism UI)
├── package.json
└── .env.example
```

## Interview Talking Points
- **Conflict detection algorithm:** compares each event's start/end time in minutes against every other event on the same date using interval overlap logic (`aStart < bEnd && bStart < aEnd`).
- **Free-slot suggestion:** treats the day (8 AM–9 PM) as a timeline, sorts busy intervals, and walks through gaps between them to find windows ≥ the requested duration — a classic interval-scheduling / gap-finding problem.
- **Separation of concerns:** conflict and suggestion logic live in the Express route layer, keeping the Mongoose model thin and the frontend a pure API consumer.
- **REST design:** resource-based routes (`/api/events`) with clear HTTP verbs mapping to CRUD actions.
