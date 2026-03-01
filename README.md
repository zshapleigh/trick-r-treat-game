# 👻 TRICK R TREAT — Haunted House MMO

> *A turn-based card game MMO where players collaboratively build a haunted house dungeon.*  
> Inspired by **Shining in the Darkness**, **Zelda NES**, and **Final Fantasy VII's ATB system**.

---

## ✦ Concept

Every time a player logs in, the haunted house generates a **new randomised layout** from a session seed. Players explore a first-person dungeon (Shining in the Darkness style), encounter enemies in FFVII-style ATB card battles, and collectively **build the house itself** by playing Room Cards — contributing crypts, trap rooms, and corridors that other players will later explore.

---

## 🏗 Architecture

```
trick-r-treat/
├── src/                          ← Ionic Angular frontend
│   ├── app/
│   │   ├── core/
│   │   │   ├── guards/           auth.guard.ts
│   │   │   ├── interceptors/     auth.interceptor.ts
│   │   │   ├── services/         socket.service.ts, audio.service.ts
│   │   │   └── store/            app.reducer.ts (root NgRx)
│   │   ├── features/
│   │   │   ├── auth/             Login, Guest, Title screen
│   │   │   │   └── store/        auth.reducer.ts, auth.effects.ts
│   │   │   ├── game/             ← Main game feature
│   │   │   │   ├── components/
│   │   │   │   │   ├── dungeon-view/       First-person SVG corridor
│   │   │   │   │   ├── battle-commands/    FFVII ATB command grid
│   │   │   │   │   ├── card-hand/          Playable card hand
│   │   │   │   │   ├── minimap/            Zelda-style grid map
│   │   │   │   │   ├── player-panel/       Stats sidebar
│   │   │   │   │   ├── online-players/     MMO player list
│   │   │   │   │   ├── message-log/        Scrolling combat log
│   │   │   │   │   ├── status-bar/         HP/MP/XP gauges
│   │   │   │   │   ├── atb-gauge/          ATB charge bar
│   │   │   │   │   └── enemy-display/      Enemy sprite + HP
│   │   │   │   ├── pages/        game-page.component
│   │   │   │   ├── services/     house-generator, combat, card, enemy-registry
│   │   │   │   └── store/        actions, reducer, effects, selectors
│   │   │   └── lobby/            Character select, matchmaking
│   │   └── shared/
│   │       └── models/           game.models.ts  ← ALL data types
│   ├── theme/                    variables.scss  ← Gothic Ionic palette
│   └── environments/             dev / prod
│
└── server/                       ← Node.js + Socket.io backend
    └── src/
        ├── index.js              Express + Socket.io server
        ├── socket/               socket-handler.js
        ├── game/                 player-registry, room-manager, event-bus
        └── auth/                 Guest login route
```

---

## 🎮 Game Systems

### 1. Procedural House Generation
- Every login generates a fresh `HauntedHouse` from a seeded RNG (`SeededRng`)
- 5 floors × 8×6 room grids with randomised connections, events, and enemies
- Enemies scale with floor number; boss rooms on even floors

### 2. ATB Battle System (FFVII-style)
- ATB bar charges over ~4 seconds via `interval(100)` Effect
- Commands: **Attack, Magic, Defend, Items, Cards, Flee**
- Card combos trigger when compatible cards are in hand

### 3. Card System
- 15-card library with Fire/Ice/Shadow/Earth/Lightning/Void/Holy elements
- Room Cards let players permanently build new rooms (MMO house-building)
- Rare combos: e.g. Shadow Bind + Soul Reap = bonus damage

### 4. MMO Features (Socket.io)
- Live player count and status (IN COMBAT / EXPLORING / IDLE)
- World event ticker (kills, discoveries, boss spawns)
- Co-op invite system — join another player's combat
- Room Building broadcast — rooms built by any player appear for all

### 5. Randomised UI Layout
- `layoutSeed` (from NgRx store) changes every session
- Components use the seed to vary panel arrangement, ambient effects

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Ionic CLI: `npm install -g @ionic/cli`

### Frontend

```bash
cd trick-r-treat
npm install
ionic serve          # http://localhost:8100
```

### Backend

```bash
cd server
npm install
npm run dev          # http://localhost:3000
```

### Environment
Copy `.env.example` to `.env` in the server folder:
```
PORT=3000
CLIENT_ORIGIN=http://localhost:8100
JWT_SECRET=your-secret-here
```

---

## 📱 Mobile (Capacitor)

```bash
# Add iOS/Android
ionic capacitor add ios
ionic capacitor add android

# Build + sync
ionic build && npx cap sync

# Open native IDE
npx cap open ios
npx cap open android
```

---

## 🗺 Roadmap

| Phase | Feature                              | Status      |
|-------|--------------------------------------|-------------|
| 1     | Core dungeon + combat                | ✅ Scaffolded|
| 2     | Full card deck builder               | 🔜 Next      |
| 3     | Persistent accounts (PostgreSQL)     | 🔜 Next      |
| 4     | Co-op real-time battles              | 🔜 Planned   |
| 5     | Boss raid events (8-player)          | 🔜 Planned   |
| 6     | House Voting — community votes rooms | 🔜 Planned   |
| 7     | Seasonal events (Halloween, etc.)    | 🔜 Planned   |
| 8     | iOS + Android store release          | 🔜 Planned   |

---

## 🎨 Design Inspirations

| Source                    | Influence                                  |
|---------------------------|--------------------------------------------|
| Shining in the Darkness   | First-person dungeon corridor perspective  |
| Zelda NES                 | Overhead minimap + directional movement    |
| Final Fantasy VII         | ATB gauge + command window layout          |
| Castlevania               | Gothic horror enemy roster + atmosphere    |

---

*Built with ❤️ and 🎃 — Press START to enter the Haunted House.*
