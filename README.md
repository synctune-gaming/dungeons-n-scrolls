# Dungeons & Scrolls

A first-person, pixel-art roguelike that moves like your feed. Scroll into the next room, swipe to make a choice, and see whether the dungeon gives you treasure or a new reason to start over.

Three classes, five spells, twelve rooms per floor, and guardians with a second phase. Eighteen foes and three guardians each have their own animated pixel-art sprite; every floor draws four of its region's six foes and marks at least one as an elite. Unidentified encounters stay hidden until discovered. Each region has its own torchlit dungeon, road, and weather.

Nothing is wasted: every ended run pays renown for lasting upgrades, a win opens a harder ordeal, ten relics change how you fight, and a bestiary remembers every foe you reveal. Replay today's shared route or any seed.

Personalize your hero, follow fictional adventurers, browse their stories, and search for playable city or NPC side trips every five dungeon rooms. Preset-only chats offer free useful gifts and up to three small return-gift boosts per run. Everything saves in your browser, with no accounts or multiplayer backend.

## Play locally

Use Node.js 22.12+ in the 22.x series, 24.x, or 26+. Node.js 26 is recommended.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, usually **http://localhost:5173**. The live dungeon fills the screen, with a compact status strip (health, mana, level, gold, floor progress) and encounter controls that preview enemy and strike damage. Use **Timeline**, **Search**, and **Profile** to navigate, and **More** for the bestiary, legacy, stories, field notes, and settings. Swipe or scroll on the active encounter to make a choice; buttons and arrow keys work too.

## Docs

- [How to play](docs/gameplay.md)
- [Development, testing, and deployment](docs/development.md)
