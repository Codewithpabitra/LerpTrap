# LerpTrap

<p align="center">
  <img src="client/public/favicon.png" alt="LerpTrap logo" width="80" />
</p>

<h3 align="center">Too Many Tabs. One Deadline.</h3>

<p align="center">
  A 2D arcade game about the difference between looking productive and actually getting things done.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/LARPATHON-2026-111111?style=for-the-badge" alt="LARPATHON 2026" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Phaser-4-000000?style=for-the-badge" alt="Phaser" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

<p align="center">
  <a href="#-live-demo">Live Demo</a> ·
  <a href="#-gameplay">Gameplay</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-getting-started">Getting Started</a> ·
  <a href="#-api-reference">API Reference</a> ·
  <a href="#-deployment">Deployment</a>
</p>

---

## 🎮 Live Demo

**Play LerpTrap:** [https://lerptrap.onrender.com](https://lerptrap.onrender.com)

**Demo Video:** [Watch LerpTrap Gameplay on YouTube](https://youtu.be/81Fzxpx7eXM)

**GitHub Repository:** [LerpTrap](https://github.com/Codewithpabitra/LerpTrap)

---

## 💡 The Problem

Students and developers constantly switch between college work, coding practice, internships, open-source contributions, side projects, social media, and countless other activities.

It is easy to spend an entire day feeling busy without making meaningful progress.

We often confuse **being active with being productive**.

LerpTrap turns this everyday problem into a playable experience.

## 🕹️ The Solution

LerpTrap is a top-down 2D arcade game where players enter a chaotic hackathon arena and attempt to ship meaningful work before the deadline.

Players must manage their energy, avoid distractions, interact with task stations, and make decisions about how they spend their limited time.

The game introduces two important scores:

| Score | Meaning |
|---|---|
| Ship Score | Actual meaningful work completed |
| Flex Score | Activity that creates the illusion of productivity |

The goal isn't to look busy. The goal is to ship.

## 🎯 Gameplay

- Enter the arena using a player nickname.
- Explore the hackathon environment.
- Interact with meaningful task stations to increase your Ship Score.
- Encounter distractions that increase your Flex Score.
- Manage your energy and use energy drinks when necessary.
- Watch the deadline countdown.
- Try to achieve the shipping target before time runs out.
- Submit your final result and compete on the global leaderboard.

### Controls

| Key | Action |
|---|---|
| W / ↑ | Move up |
| A / ← | Move left |
| S / ↓ | Move down |
| D / → | Move right |
| E | Interact |

### Game Mechanics

**Ship Score**

Represents meaningful progress. Completing actual tasks increases this score.

**Flex Score**

Represents activity that looks productive but does not contribute to meaningful progress.

**Energy**

The player has limited energy. Energy drinks help restore it, and the emergency drink can respawn after a cooldown.

**Deadline**

Players must complete enough meaningful work before the timer reaches zero.

**LERP Progress**

The displayed progress smoothly follows changes in the game's score. It is a visual animation, not the actual victory condition.

**Final Verdict**

The game evaluates the player's actual shipping progress rather than rewarding activity alone.

## ✨ Features

- Retro-inspired 2D pixel-art arcade environment.
- Top-down player movement and interaction.
- Separate Ship and Flex scoring systems.
- Deadline-based gameplay.
- Energy management and reusable energy drinks.
- Distraction and task mechanics.
- Smooth progress animations.
- Player nickname system.
- Persistent player identity using browser LocalStorage.
- MongoDB-backed game result storage.
- Global leaderboard with player rankings.
- Duplicate game-session submission protection.
- Responsive React interface.
- Separate frontend and backend architecture.

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Phaser 4 | 2D game engine |
| Tailwind CSS 4 | Styling |
| Motion | UI animations |
| Lucide React | Icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | REST API |
| TypeScript | Type safety |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling and queries |
| dotenv | Environment configuration |
| CORS | Cross-origin access |

## 📁 Project Structure

```text
LerpTrap/
│
├── client/
│   ├── public/
│   │   └── assets/
│   │       ├── audio/
│   │       ├── characters/
│   │       ├── effects/
│   │       ├── environment/
│   │       └── objects/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── GameCanvas.tsx
│   │   │   ├── StartScreen.tsx
│   │   │   └── Leaderboard.tsx
│   │   │
│   │   ├── game/
│   │   │   ├── config.ts
│   │   │   └── scenes/
│   │   │       └── GameScene.ts
│   │   │
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.ts
│   │   │
│   │   ├── controllers/
│   │   │   └── scoreController.ts
│   │   │
│   │   ├── models/
│   │   │   └── GameResult.ts
│   │   │
│   │   ├── routes/
│   │   │   └── scoreRoutes.ts
│   │   │
│   │   └── index.ts
│   │
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

Follow these steps to run LerpTrap locally.

### Prerequisites

Install the following:

- Node.js (compatible with the dependencies in the project)
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Codewithpabitra/LerpTrap.git
cd LerpTrap
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

Replace `your_mongodb_connection_string` with your MongoDB connection string.

### 3. Start the Backend

```bash
npm run dev
```

The backend should be available at:

```text
http://localhost:5000
```

Check the health endpoint:

```text
http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "LerpTrap server is running"
}
```

### 4. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

The current development frontend uses the local backend address:

```text
http://localhost:5000
```

Keep the backend running while testing the game.

### 5. Start the Frontend

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

You can now enter a nickname and play LerpTrap.

### 6. Build for Production

Frontend:

```bash
cd client
npm run build
```

Backend:

```bash
cd server
npm run build
```

## 🗄️ Database Design

LerpTrap uses MongoDB to persist completed game sessions.

### GameResult Collection

| Field | Type | Description |
|---|---|---|
| playerId | String | Persistent player identifier |
| sessionId | String | Unique game session identifier |
| nickname | String | Player nickname |
| shipScore | Number | Meaningful work score |
| flexScore | Number | Distraction/activity score |
| focus | Number | Calculated focus percentage |
| timeLeft | Number | Remaining game time |
| duration | Number | Total gameplay duration |
| status | String | SHIPPED or DEADLINE_MISSED |
| createdAt | Date | Result submission timestamp |

### Leaderboard Ranking

The leaderboard:

1. Selects each player's best recorded attempt.
2. Prioritizes higher Ship Scores.
3. Uses Focus percentage as the next ranking factor.
4. Uses earlier submission time as a tie-breaker.
5. Returns up to 50 players.

Duplicate submissions for the same game session are prevented through a unique `sessionId` database index.

## 🔌 API Reference

Base URL (local):

```text
http://localhost:5000/api
```

### Health Check

`GET /health`

Checks whether the backend is running.

### Submit Game Result

`POST /scores`

Saves a completed game session.

Example request:

```json
{
  "playerId": "player-unique-id",
  "sessionId": "game-session-id",
  "nickname": "Pabitra",
  "shipScore": 75,
  "flexScore": 20,
  "focus": 79,
  "timeLeft": 12,
  "duration": 78,
  "status": "SHIPPED"
}
```

### Get Leaderboard

`GET /scores/leaderboard`

Returns the top 50 players based on their best attempts.

Example response structure:

```json
{
  "success": true,
  "leaderboard": [
    {
      "playerId": "player-unique-id",
      "nickname": "Pabitra",
      "shipScore": 75,
      "flexScore": 20,
      "focus": 79,
      "status": "SHIPPED",
      "createdAt": "2026-12-22T10:00:00.000Z"
    }
  ]
}
```

## 🌐 Deployment

LerpTrap is designed to use separate frontend and backend deployments.

The planned deployment setup:

| Component | Platform |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | MongoDB Atlas |

### Backend Deployment

1. Push the project to GitHub.
2. Create a new Web Service on Render.
3. Connect the GitHub repository.
4. Set the backend root directory to `server`.
5. Configure the following commands:

Build command:

```bash
npm install && npm run build
```

Start command:

```bash
npm start
```

6. Add these environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
CLIENT_URL=your_frontend_render_url
```

Render provides the service port through its environment. The backend should use `process.env.PORT`.

### Frontend Deployment

1. Create a new Static Site on Render.
2. Connect the same GitHub repository.
3. Set the root directory to `client`.
4. Configure:

Build command:

```bash
npm install && npm run build
```

Publish directory:

```text
dist
```

5. Configure the frontend to use the deployed backend URL instead of `http://localhost:5000`.

**Important:** The current frontend API calls use a hardcoded local backend URL. Before deployment, replace that with a configurable environment variable such as `VITE_API_URL`, and use the deployed backend URL in the Render frontend environment settings.

After deployment, update the backend's `CLIENT_URL` with the actual frontend URL.

## 🔐 Security Notes

- Never commit `.env` files or database credentials.
- Keep MongoDB credentials in environment variables.
- Restrict MongoDB Atlas network access appropriately.
- Configure CORS to allow only the intended frontend origin.
- Validate all incoming API data on the server.
- The current score submission API trusts client-submitted game results. A production competitive leaderboard should add server-side validation and stronger anti-cheat protections.

## 🧪 Development Commands

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```bash
npm run dev
npm run build
npm start
```

## 🗺️ Roadmap

- [x] Build the 2D arcade environment.
- [x] Implement player movement and interaction.
- [x] Add Ship and Flex scoring mechanics.
- [x] Add distractions and task stations.
- [x] Implement energy management.
- [x] Add deadline and final verdict mechanics.
- [x] Implement player nickname system.
- [x] Connect MongoDB persistence.
- [x] Build global leaderboard.
- [x] Complete local end-to-end gameplay flow.
- [x] Deploy frontend and backend.
- [x] Add public demo and gameplay video.
- [ ] Improve server-side score validation.

## 👨‍💻 Author

**Pabitra Maity**

Software Developer | Full-Stack Developer

- Portfolio: https://codewithpabitradev.vercel.app
- GitHub: https://github.com/Codewithpabitra
- LinkedIn: https://www.linkedin.com/in/pabitra-maity-72ba04323
- X: https://x.com/CodeX_Pabitra

---

<p align="center">
  Built with code, pixels, deadlines, and a little too much coffee.
</p>

<p align="center">
  <strong>Stop looking busy. Start shipping.</strong>
</p>