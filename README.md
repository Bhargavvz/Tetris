# 🎮 TETRIS - Web Edition

A pixel-perfect, arcade-authentic Tetris experience built as a modern web application with stunning visuals, smooth animations, and responsive gameplay.

![Tetris Web Edition](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)
![Vite](https://img.shields.io/badge/Vite-5.0-purple.svg)

## ✨ Features

- 🎯 **Classic Gameplay** - Authentic Tetris mechanics following official guidelines
- 🔄 **Super Rotation System (SRS)** - Full wall kick support for all pieces
- 👻 **Ghost Piece** - See where your piece will land
- 📦 **Hold System** - Save a piece for later use
- 🎲 **7-Bag Randomizer** - Fair piece distribution
- 🏆 **Scoring System** - Lines, combos, back-to-back bonuses
- 💾 **Local Storage** - High scores and settings persistence
- 🎨 **Multiple Themes** - Classic, Neon, Retro, Midnight
- 🔊 **Sound Effects** - Satisfying audio feedback
- 📱 **Responsive Design** - Works on desktop and mobile
- ✨ **Particle Effects** - Visual flair for line clears

## 🎮 Controls

| Action | Keys |
|--------|------|
| Move Left | `←` or `A` |
| Move Right | `→` or `D` |
| Soft Drop | `↓` or `S` |
| Hard Drop | `Space` |
| Rotate CW | `↑` or `W` or `X` |
| Rotate CCW | `Z` or `Ctrl` |
| Hold Piece | `C` or `Shift` |
| Pause | `Esc` or `P` |
| Restart (Game Over) | `R` |

### Touch Controls (Mobile)
- **Tap** - Rotate
- **Swipe Left/Right** - Move
- **Swipe Down** - Soft drop
- **Swipe Up** - Hard drop

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/tetris-web.git
cd tetris-web

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 🐳 Docker

### Build and Run with Docker

```bash
# Build the image
docker build -t tetris-web .

# Run the container
docker run -p 8080:80 tetris-web
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

### Docker Compose

```yaml
version: '3.8'
services:
  tetris:
    build: .
    ports:
      - "8080:80"
    restart: unless-stopped
```

```bash
docker-compose up -d
```

## 📁 Project Structure

```
tetris-web/
├── src/
│   ├── game/           # Core game logic
│   │   ├── Game.ts         # Main game controller
│   │   ├── Board.ts        # Playfield logic
│   │   ├── Tetromino.ts    # Piece definitions & SRS
│   │   ├── InputHandler.ts # Keyboard & touch input
│   │   ├── ScoreManager.ts # Scoring & statistics
│   │   ├── AudioManager.ts # Sound effects
│   │   └── constants.ts    # Configuration values
│   ├── render/         # Rendering system
│   │   ├── Renderer.ts     # Canvas rendering engine
│   │   ├── ParticleSystem.ts # Visual effects
│   │   └── themes.ts       # Color themes
│   ├── ui/             # User interface
│   │   ├── Menu.ts         # Main menu
│   │   └── HUD.ts          # In-game UI
│   ├── utils/          # Utilities
│   │   ├── storage.ts      # LocalStorage helpers
│   │   └── helpers.ts      # Utility functions
│   ├── styles/
│   │   └── main.css        # Global styles
│   └── main.ts         # Entry point
├── public/             # Static assets
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── Dockerfile
└── README.md
```

## ⚙️ Configuration

### Game Settings (In-Game Menu)
- **Starting Level** - Begin at higher levels for faster gameplay (1-20)
- **Sound Effects Volume** - Adjust SFX volume
- **Music Volume** - Adjust background music volume
- **Ghost Piece** - Toggle ghost piece visibility
- **Screen Shake** - Toggle screen shake effects

### Scoring System

| Action | Points |
|--------|--------|
| Single | 100 × Level |
| Double | 300 × Level |
| Triple | 500 × Level |
| Tetris | 800 × Level |
| Soft Drop | 1 per cell |
| Hard Drop | 2 per cell |
| Combo | 50 × combo × Level |
| Back-to-Back | 1.5× multiplier |
| Perfect Clear | 3500 × Level |

## 🛠️ Tech Stack

- **TypeScript** - Type-safe game logic
- **Vite** - Fast development & bundling
- **HTML5 Canvas** - Hardware-accelerated graphics
- **Tailwind CSS** - Styling
- **Web Audio API** - Sound effects
- **LocalStorage** - Data persistence

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Tetris® is a registered trademark of The Tetris Company
- This is a fan-made project for educational purposes
- Inspired by modern Tetris implementations

---

Made with ❤️ and TypeScript
