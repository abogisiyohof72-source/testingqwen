// Input handling system
class InputHandler {
    constructor(player, renderer, world) {
        this.player = player;
        this.renderer = renderer;
        this.world = world;
        this.keys = {};
        this.mouse = { x: 0, y: 0, locked: false };
        this.previousMouse = { x: 0, y: 0 };
        this.mouseSensitivity = 0.2;
        
        // Game state
        this.gamePaused = false;
        this.inventoryVisible = false;
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        // Mouse events for looking around
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        
        // Mouse click events for breaking/placing blocks
        document.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('mouseup', (e) => this.onMouseUp(e));
        
        // Mouse wheel for zoom (not implemented yet)
        document.addEventListener('wheel', (e) => this.onMouseWheel(e));
        
        // Prevent context menu on right-click
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        
        // Request pointer lock when clicking on canvas
        document.getElementById('game-canvas').addEventListener('click', () => {
            this.requestPointerLock();
        });
        
        // Handle pointer lock changes
        document.addEventListener('pointerlockchange', () => {
            this.mouse.locked = document.pointerLockElement !== null;
            if (!this.mouse.locked) {
                // Show pause menu when pointer is unlocked
                this.showPauseMenu();
            }
        });
        
        // Handle visibility change (tab switching)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.mouse.locked) {
                this.exitPointerLock();
            }
        });
    }

    // Key down handler
    onKeyDown(event) {
        this.keys[event.code] = true;
        
        // Handle special keys
        switch(event.code) {
            case 'KeyW':
                this.player.move('forward');
                break;
            case 'KeyS':
                this.player.move('backward');
                break;
            case 'KeyA':
                this.player.move('left');
                break;
            case 'KeyD':
                this.player.move('right');
                break;
            case 'Space':
                this.player.jump();
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
                // Sprint - increase speed
                this.player.speed = 0.2;
                break;
            case 'KeyE':
                this.toggleInventory();
                break;
            case 'Escape':
                if (this.inventoryVisible) {
                    this.toggleInventory();
                } else {
                    this.togglePause();
                }
                break;
            // Number keys for hotbar selection
            case 'Digit1':
                this.player.selectHotbarSlot(0);
                this.updateHotbarUI(0);
                break;
            case 'Digit2':
                this.player.selectHotbarSlot(1);
                this.updateHotbarUI(1);
                break;
            case 'Digit3':
                this.player.selectHotbarSlot(2);
                this.updateHotbarUI(2);
                break;
            case 'Digit4':
                this.player.selectHotbarSlot(3);
                this.updateHotbarUI(3);
                break;
            case 'Digit5':
                this.player.selectHotbarSlot(4);
                this.updateHotbarUI(4);
                break;
            case 'Digit6':
                this.player.selectHotbarSlot(5);
                this.updateHotbarUI(5);
                break;
            case 'Digit7':
                this.player.selectHotbarSlot(6);
                this.updateHotbarUI(6);
                break;
            case 'Digit8':
                this.player.selectHotbarSlot(7);
                this.updateHotbarUI(7);
                break;
            case 'Digit9':
                this.player.selectHotbarSlot(8);
                this.updateHotbarUI(8);
                break;
        }
        
        // Prevent default for movement keys to avoid scrolling
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
            event.preventDefault();
        }
    }

    // Key up handler
    onKeyUp(event) {
        this.keys[event.code] = false;
        
        switch(event.code) {
            case 'ShiftLeft':
            case 'ShiftRight':
                // Return to normal speed
                this.player.speed = 0.1;
                break;
        }
    }

    // Mouse move handler for looking around
    onMouseMove(event) {
        if (!this.mouse.locked) return;
        
        const movementX = event.movementX || 0;
        const movementY = event.movementY || 0;
        
        // Update player rotation
        this.player.rotation.y -= movementX * this.mouseSensitivity;
        this.player.rotation.x -= movementY * this.mouseSensitivity;
        
        // Limit vertical rotation to prevent flipping
        this.player.rotation.x = Math.max(-90, Math.min(90, this.player.rotation.x));
    }

    // Mouse down handler for breaking/placing blocks
    onMouseDown(event) {
        if (this.gamePaused || this.inventoryVisible) return;
        
        if (!this.mouse.locked) {
            this.requestPointerLock();
            return;
        }
        
        // Left click - break block
        if (event.button === 0) {
            const lookingAt = this.player.getLookingAtBlock();
            if (lookingAt) {
                this.player.breakBlock(lookingAt.x, lookingAt.y, lookingAt.z);
            }
        }
        // Right click - place block
        else if (event.button === 2) {
            // Find the adjacent block to place on
            const direction = this.player.getLookingDirection();
            const eyePos = this.player.getEyePosition();
            
            // Raycast to find the block we're looking at
            const maxDistance = 5;
            const stepSize = 0.1;
            
            for (let i = 0; i < maxDistance / stepSize; i++) {
                const testX = eyePos.x + direction.x * i * stepSize;
                const testY = eyePos.y + direction.y * i * stepSize;
                const testZ = eyePos.z + direction.z * i * stepSize;
                
                const blockX = Math.floor(testX);
                const blockY = Math.floor(testY);
                const blockZ = Math.floor(testZ);
                
                if (this.world.getVoxel(blockX, blockY, blockZ).type !== 'air') {
                    // Found a block, try to place on the face we're looking at
                    // For simplicity, we'll place on the face closest to us
                    const adjacentX = Math.floor(testX + direction.x * 0.5);
                    const adjacentY = Math.floor(testY + direction.y * 0.5);
                    const adjacentZ = Math.floor(testZ + direction.z * 0.5);
                    
                    if (this.player.canPlaceBlock(adjacentX, adjacentY, adjacentZ)) {
                        this.player.placeBlock(adjacentX, adjacentY, adjacentZ);
                    }
                    break;
                }
            }
        }
    }

    // Mouse up handler
    onMouseUp(event) {
        // Currently not used, but reserved for future functionality
    }

    // Mouse wheel handler
    onMouseWheel(event) {
        // For future zoom functionality
        event.preventDefault();
    }

    // Request pointer lock to capture mouse
    requestPointerLock() {
        const canvas = document.getElementById('game-canvas');
        if (canvas) {
            canvas.requestPointerLock().catch(err => {
                console.log(`Pointer lock failed: ${err}`);
            });
        }
    }

    // Exit pointer lock
    exitPointerLock() {
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }

    // Toggle pause state
    togglePause() {
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            this.exitPointerLock();
            this.showPauseMenu();
        } else {
            this.hidePauseMenu();
        }
    }

    // Show pause menu
    showPauseMenu() {
        document.getElementById('pause-menu').classList.remove('hidden');
        this.gamePaused = true;
    }

    // Hide pause menu
    hidePauseMenu() {
        document.getElementById('pause-menu').classList.add('hidden');
        this.gamePaused = false;
    }

    // Toggle inventory
    toggleInventory() {
        this.inventoryVisible = !this.inventoryVisible;
        const fullInventory = document.getElementById('full-inventory');
        
        if (this.inventoryVisible) {
            if (!fullInventory) {
                this.createFullInventory();
            }
            document.getElementById('full-inventory').style.display = 'block';
        } else {
            if (fullInventory) {
                document.getElementById('full-inventory').style.display = 'none';
            }
        }
    }

    // Create full inventory UI
    createFullInventory() {
        // Create the inventory element if it doesn't exist
        let inventoryEl = document.getElementById('full-inventory');
        if (!inventoryEl) {
            inventoryEl = document.createElement('div');
            inventoryEl.id = 'full-inventory';
            document.getElementById('game-container').appendChild(inventoryEl);
            
            // Generate inventory grid
            let inventoryHTML = '<h2>Inventory</h2><div class="inventory-grid">';
            
            // Create 9x3 grid (like Minecraft)
            for (let row = 0; row < 3; row++) {
                for (let col = 0; col < 9; col++) {
                    const index = row * 9 + col;
                    const blockTypes = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'sand', 'glass', 'diamond', 'coal'];
                    const blockType = blockTypes[index % blockTypes.length] || 'air';
                    const count = this.player.inventory[blockType] || 0;
                    
                    inventoryHTML += `
                        <div class="inventory-slot" data-index="${index}">
                            <div class="item-icon">${this.getBlockIcon(blockType)}</div>
                            <div class="item-count">${count}</div>
                        </div>
                    `;
                }
            }
            
            inventoryHTML += '</div>';
            
            // Add hotbar at the bottom
            inventoryHTML += '<div class="inventory-row">';
            for (let i = 0; i < 9; i++) {
                const blockTypes = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'sand', 'glass', 'diamond', 'coal'];
                const blockType = blockTypes[i];
                const count = this.player.inventory[blockType] || 0;
                
                inventoryHTML += `
                    <div class="inventory-slot hotbar-slot" data-index="${i}">
                        <div class="item-icon">${this.getBlockIcon(blockType)}</div>
                        <div class="item-count">${count}</div>
                    </div>
                `;
            }
            inventoryHTML += '</div>';
            
            inventoryEl.innerHTML = inventoryHTML;
        }
    }

    // Get icon for a block type
    getBlockIcon(blockType) {
        const icons = {
            'grass': '🌱',
            'dirt': '🌍',
            'stone': '🪨',
            'wood': '🪵',
            'leaves': '🍃',
            'water': '💧',
            'sand': '🏖️',
            'glass': '🪟',
            'diamond': '💎',
            'coal': '⚫',
            'gold': '🥇',
            'iron': '⚙️',
            'air': ''
        };
        
        return icons[blockType] || '❓';
    }

    // Update hotbar UI to show selected slot
    updateHotbarUI(selectedSlot) {
        // Remove active class from all slots
        document.querySelectorAll('.hotbar-slot').forEach(slot => {
            slot.classList.remove('active');
        });
        
        // Add active class to selected slot
        const selectedElement = document.querySelector(`.hotbar-slot[data-slot="${selectedSlot}"]`);
        if (selectedElement) {
            selectedElement.classList.add('active');
        }
        
        // Update block indicator text
        const blockTypes = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'sand', 'glass', 'diamond', 'coal'];
        const blockName = blockTypes[selectedSlot] || 'Unknown';
        document.getElementById('block-indicator').textContent = `Selected: ${blockName.charAt(0).toUpperCase() + blockName.slice(1)} Block`;
    }

    // Update input state each frame
    update() {
        // Handle continuous key presses
        if (this.keys['KeyW']) this.player.move('forward');
        if (this.keys['KeyS']) this.player.move('backward');
        if (this.keys['KeyA']) this.player.move('left');
        if (this.keys['KeyD']) this.player.move('right');
        
        // Handle sprint
        if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) {
            this.player.speed = 0.2;
        } else {
            this.player.speed = 0.1;
        }
    }
}