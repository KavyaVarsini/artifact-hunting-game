# ARTIFACT HUNTING (Adventure G0627)

> *"Every Ruin Holds a Secret."*

**ARTIFACT HUNTING** is a 2D HTML5 Canvas archaeological exploration and treasure-hunting adventure game. Explore four distinct ancient sites, collect torn parchment map fragments, interpret landmarks and compass bearings, solve environmental puzzles, manage limited supplies, and excavate lost historical relics before time runs out.

---

## Key Features

- **Map Fragment Interpretation System:** Recover torn survey fragments, open the parchment map (`M`), align landmark icons and compass bearings against the ruins, and use subtle compass needle tremors to pinpoint the true excavation zone.
- **Four Unique Levels:**
  1. **Site I — The Lost Temple** *(Easy)*: Overgrown forest temple, 2 map fragments, guided field notes, *Golden Temple Relic*.
  2. **Site II — The Forgotten Ruins** *(Medium)*: Desert archaeological site, 3 map fragments, ordered stone seal switches, movable block niche, *Ancient Bronze Medallion*.
  3. **Site III — The Sunken Kingdom** *(Medium-Hard)*: Coastal submerged citadel, 4 map fragments, water sluice levers, locked reliquary, rotating guardian pillars, *Royal Sapphire Amulet*.
  4. **Site IV — The Last Discovery** *(Hard)*: Forgotten obsidian metropolis, 5 map fragments, chasm bridges, rolling stone spheres, timed floor spike traps, *Crown of the Forgotten King*.
- **Excavation & Resource Management:** Manage expedition time, energy, and spade durability. Digging decoy mounds costs time, score, and durability; recover *Field Rations* and *Brass Whetstones* in your satchel (`I`) to sustain longer expeditions.
- **Responsive Desktop & Mobile Support:** Scales a `1280×720` (`32×18` tile) Canvas 2D stage with keyboard controls and on-screen touch D-pad/action buttons.
- **Zero Dependencies:** Pure HTML5, CSS3, ES6+ JavaScript, Web Audio API procedural sound effects, and `localStorage` progression saving.

---

## Controls

| Action | Desktop | Mobile |
| :--- | :--- | :--- |
| **Move** | `W A S D` or `Arrow Keys` | On-screen D-Pad |
| **Run** | Hold `Shift` | `RUN` toggle |
| **Interact** *(collect, read, switches, levers, blocks)* | `E` | `Interact` button |
| **Excavate** *(on disturbed earth)* | `Spacebar` | `Dig` button |
| **Parchment Map** | `M` | `Map` button |
| **Explorer's Satchel (Inventory)** | `I` | `Bag` button |
| **Pause / Resume** | `P` or `Esc` | HUD `Pause` button |
| **Restart Level** | `R` | Ledger shortcut / Pause menu |

---

## How to Run

### Direct Browser Launch
Open `index.html` directly in any modern web browser.

### Local Web Server
```bash
cd artifact-hunting
python -m http.server 8080
```
Then visit `http://localhost:8080`.

---

## Project Structure

```text
artifact-hunting/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── game.js
│   ├── player.js
│   ├── levels.js
│   ├── map.js
│   ├── fragments.js
│   ├── inventory.js
│   ├── excavation.js
│   ├── puzzles.js
│   ├── collision.js
│   ├── ui.js
│   ├── audio.js
│   └── storage.js
└── assets/
    ├── images/
    ├── sprites/
    └── sounds/
```
