// Main game system
class Game {
    constructor() {
        this.world = null;
        this.player = null;
        this.renderer = null;
        this.inputHandler = null;
        this.lastTime = 0;
        this.running = false;
        this.fps = 60;
        this.frameInterval = 1000 / this.fps;
        
        // Set up UI event listeners
        this.setupUIEventListeners();
    }

    // Initialize the game
    init() {
        // Create world
        this.world = new World();
        
        // Create player
        this.player = new Player(this.world);
        
        // Create renderer
        this.renderer = new Renderer('game-canvas', this.world, this.player);
        
        // Create input handler
        this.inputHandler = new InputHandler(this.player, this.renderer, this.world);
        
        console.log('Game initialized successfully!');
    }

    // Set up UI event listeners
    setupUIEventListeners() {
        // Pause menu buttons
        document.getElementById('resume-btn').addEventListener('click', () => {
            this.inputHandler.hidePauseMenu();
        });
        
        document.getElementById('settings-btn').addEventListener('click', () => {
            alert('Settings menu would open here');
        });
        
        document.getElementById('quit-btn').addEventListener('click', () => {
            this.inputHandler.hidePauseMenu();
            // In a real game, this would return to main menu
            console.log('Game quit to menu');
        });
        
        // Hotbar slot selection
        document.querySelectorAll('.hotbar-slot').forEach((slot, index) => {
            slot.addEventListener('click', () => {
                // Remove active class from all slots
                document.querySelectorAll('.hotbar-slot').forEach(s => {
                    s.classList.remove('active');
                });
                
                // Add active class to clicked slot
                slot.classList.add('active');
                
                // Update player's selected block
                this.player.selectHotbarSlot(index);
                
                // Update block indicator
                const blockTypes = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'sand', 'glass', 'diamond', 'coal'];
                const blockName = blockTypes[index] || 'Unknown';
                document.getElementById('block-indicator').textContent = `Selected: ${blockName.charAt(0).toUpperCase() + blockName.slice(1)} Block`;
            });
        });
    }

    // Start the game loop
    start() {
        if (this.running) return;
        
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((currentTime) => this.gameLoop(currentTime));
        
        console.log('Game started!');
    }

    // Stop the game loop
    stop() {
        this.running = false;
        console.log('Game stopped!');
    }

    // Main game loop
    gameLoop(currentTime) {
        if (!this.running) return;
        
        // Calculate delta time
        const deltaTime = currentTime - this.lastTime;
        
        // Update game state if enough time has passed (to maintain target FPS)
        if (deltaTime > this.frameInterval) {
            this.update(deltaTime / 1000); // Convert to seconds
            this.lastTime = currentTime - (deltaTime % this.frameInterval);
        }
        
        // Render the frame
        this.renderer.render();
        
        // Continue the game loop
        requestAnimationFrame((currentTime) => this.gameLoop(currentTime));
    }

    // Update game state
    update(deltaTime) {
        // Don't update if game is paused
        if (this.inputHandler.gamePaused) return;
        
        // Update input state
        this.inputHandler.update();
        
        // Update player
        this.player.update(deltaTime);
        
        // Update other game systems here if needed
        // For example: update entities, particles, animations, etc.
    }

    // Get game state
    getState() {
        return {
            world: this.world,
            player: this.player,
            renderer: this.renderer,
            inputHandler: this.inputHandler,
            running: this.running
        };
    }

    // Reset the game
    reset() {
        this.stop();
        
        // Reinitialize the game
        this.init();
        
        // Restart the game
        this.start();
    }
}

// Add a simple loading screen or initialization check
window.addEventListener('load', () => {
    console.log('WebCraft - Minecraft Clone is loading...');
    
    // Check if all required components are loaded
    const requiredScripts = ['voxel.js', 'world.js', 'player.js', 'renderer.js', 'input.js', 'game.js'];
    const loadedScripts = Array.from(document.scripts)
        .filter(script => script.src && script.src.includes('js/'))
        .map(script => script.src.split('/').pop());
    
    const allLoaded = requiredScripts.every(script => loadedScripts.includes(script));
    
    if (allLoaded) {
        console.log('All game components loaded successfully!');
    } else {
        console.error('Some game components failed to load:', 
            requiredScripts.filter(script => !loadedScripts.includes(script)));
    }
});