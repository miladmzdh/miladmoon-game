# 🌙 Miladmoon: Moonhollow Days

A cosy, **fast-paced** farming & friendship game that runs in your browser on desktop or phone. It needs no install and has no dependencies.

> Grandma Wren left you a forgotten farm outside the seaside village of **Moonhollow**.
> Mayor Odette gives you **one year** to make it bloom again.

▶️ **Play:** `https://miladmzdh.github.io/miladmoon-game/` (once GitHub Pages is on; see below)

---

## ✨ Features

| | |
|---|---|
| 🌱 **Farming** | 12 crops across 4 seasons. 3 crops regrow, plus rare "lab" crops (Moonbean, Starmelon, Glowcap, Snowpear) |
| ⚡ **Fast pace** | A day lasts about 4.5 minutes and a season 14 days. Sprinklers, Moon Dust fertilizer and helper spirits cut down the grind |
| 💗 **8 villagers** | Each has a personality, birthday, schedule, and loved, liked and hated gifts |
| 💍 **Romance** | Rafi, Juniper, Sol and Noor each have **3 story events** (at 3♥, 6♥ and 9♥) with choices. Propose with a 🌙 Moon Pendant and have a wedding on the shore |
| 🐔 **Animals** | Chickens and cows. Pet them daily; happy animals give golden products |
| 🎣 **Fishing** | Timing mini-game with 5 catches, including a night-only Moon Squid |
| 🌙 **Moon Shrine** | Offer goods to the Moonlings. In return they water your crops, give Star Fruit (+max energy) and grant "Moon Bloom" |
| 🎉 **Festivals** | Blossom Dance, Lantern Night, Harvest Fair (crop contest) and Starfall Eve |
| 📋 **Daily requests** | Deliver items from the plaza board for gold and friendship |
| 🌦️ **Living world** | Rain, storms, snow, falling petals and leaves, fireflies, a day/night cycle with lamp glow, and a lighthouse beam |
| 📜 **Ending** | The Mayor grades your first year out of 6 stars. There's no harsh game over: the story keeps going |
| 💾 **Auto-save** | Saves every night to your browser |

## 🎮 Controls

| Action | Keyboard | Phone |
|---|---|---|
| Move | WASD / Arrows (hold Shift to run) | D-pad |
| Use tool, plant, harvest, **gift held item** | Space / J (hold to repeat) | USE |
| Talk, open doors, pet animals | E / K | TALK |
| Choose item | 1–0, Q / R, mouse wheel | Tap slot |
| Journal (relationships, stats, sound) | Tab | 📔 button |

## 🗺️ World

- **Wren Farm**: your home, coop, shipping bin and pond. Clear rocks, stumps and weeds with the 🔨.
- **Moonhollow** (east of the farm): Rafi's Bakery (seeds), Sol's Forge (upgrades and sprinklers), the Greenhouse Lab (rare seeds and fertilizer), Mira's Tea House (food), the Town Hall (animals) and the request board.
- **Starfall Shore** (south of the village): fishing pier, the lighthouse and the Moon Shrine.

## 🚀 Hosting on GitHub Pages (one-time, about 1 minute)

1. Open the repo on GitHub, then **Settings → Pages**.
2. Under **Build and deployment**, set **Source = Deploy from a branch**.
3. Set **Branch = `main`**, folder **`/ (root)`**, and click **Save**.
4. Wait about a minute. The game is live at **https://miladmzdh.github.io/miladmoon-game/**

> GitHub Pages on a **private** repo needs a paid plan (Pro, Team or Enterprise). On a free account, make the repo public first: **Settings → General → Danger Zone → Change visibility**.

Every push to `main` updates the live game automatically.

## 🛠️ Run locally

Open `index.html` in a browser. That's all.

## 📁 Structure

```
index.html                      UI, styles, title screen, touch controls
js/data.js                      crops, items, shops, villagers, heart events, festivals
js/game.js                      engine: maps, rendering, farming, NPCs, dialog, audio, save
HARVEST_MOON_BACK_TO_NATURE.md  research notes on the classic that inspired the genre
```

Everything is drawn in code: no image files, and the music and sound effects are generated in the browser. That makes new content easy to add. For example, a new crop is one line in `CROPS` in `js/data.js`, and a new villager is one entry in `NPCS`.

## 🧭 Ideas for next versions

- A mine with ores for tool upgrades
- Cooking with your own recipes
- Kids after marriage
- A greenhouse for winter
- More festivals and villagers
- Real pixel-art sprites
