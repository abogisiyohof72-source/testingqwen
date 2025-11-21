# WebCraft - Minecraft Clone

A fully functional Minecraft-inspired web game built with JavaScript, HTML5 Canvas, and CSS.

## Features

- **3D World**: Procedurally generated terrain with different block types
- **First-Person Controls**: WASD movement, mouse look, jumping
- **Block Interaction**: Break and place different block types
- **Inventory System**: Hotbar with 9 different block types
- **Physics**: Gravity, collision detection, jumping
- **GUI**: Health/hunger bars, crosshair, block selection
- **World Generation**: Terrain with trees, water bodies, and ores

## How to Play

### Controls
- **WASD** - Move around
- **Mouse** - Look around (click canvas to lock cursor)
- **Space** - Jump
- **Left Click** - Break blocks
- **Right Click** - Place blocks
- **1-9** - Select blocks from hotbar
- **Shift** - Sprint
- **E** - Toggle inventory
- **ESC** - Pause game

### Gameplay
- Explore the generated world
- Break blocks to collect resources
- Place blocks to build structures
- Collect different block types from the environment
- Avoid drowning in water (limited air supply)

## Running the Game

To run the game locally, you need to serve the files through a web server due to browser security restrictions. Here are several options:

### Option 1: Python Server
```bash
cd /path/to/minecraft-clone
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Option 2: Node.js Server
```bash
cd /path/to/minecraft-clone
npx serve
```

### Option 3: Live Server (VS Code)
If you're using VS Code, install the "Live Server" extension and click "Go Live" in the bottom right corner.

## Architecture

The game is built with the following components:

- `index.html` - Main game page with canvas and UI elements
- `css/style.css` - Core styling and layout
- `css/gui.css` - In-game UI elements
- `js/voxel.js` - Block system and types
- `js/world.js` - World generation and management
- `js/player.js` - Player physics and controls
- `js/renderer.js` - 3D rendering using 2D canvas
- `js/input.js` - Input handling system
- `js/game.js` - Main game loop and state management

## Technical Details

- **Rendering**: Uses 2D canvas with perspective projection to simulate 3D
- **World**: Array-based voxel world with 16x16x16 chunk system
- **Physics**: Basic collision detection and gravity
- **Performance**: Optimized to render only visible blocks within render distance

## Block Types

The game includes several block types:
- Grass, Dirt, Stone, Wood, Leaves
- Water, Sand, Glass
- Diamond, Coal, Gold, Iron

## Future Enhancements

Potential improvements could include:
- Better 3D rendering with proper cube faces
- Multiplayer support
- More complex world generation
- Day/night cycle
- Mobs and combat
- Advanced lighting and shadows

## Browser Compatibility

The game works on all modern browsers that support:
- HTML5 Canvas
- JavaScript ES6+
- Pointer Lock API

Enjoy building and exploring in your own Minecraft-inspired world!