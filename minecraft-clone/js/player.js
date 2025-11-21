// Player system
class Player {
    constructor(world) {
        this.world = world;
        this.position = { x: 16, y: 10, z: 16 }; // Start above ground
        this.velocity = { x: 0, y: 0, z: 0 };
        this.rotation = { x: 0, y: 0 }; // x is up/down, y is left/right
        this.size = { x: 0.6, y: 1.8, z: 0.6 }; // Player dimensions
        this.onGround = false;
        this.speed = 0.1;
        this.jumpStrength = 0.3;
        this.gravity = 0.015;
        this.selectedBlock = 'dirt'; // Default block to place
        this.inventory = this.createDefaultInventory();
        this.health = 20;
        this.hunger = 20;
        this.air = 300; // Air for underwater
    }

    createDefaultInventory() {
        // Create a default inventory with some blocks
        return {
            'grass': 10,
            'dirt': 20,
            'stone': 10,
            'wood': 10,
            'leaves': 5,
            'sand': 5,
            'glass': 5,
            'diamond': 1,
            'coal': 5
        };
    }

    // Update player state
    update(deltaTime) {
        // Apply gravity
        this.velocity.y -= this.gravity;

        // Update position based on velocity
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.position.z += this.velocity.z * deltaTime;

        // Simple collision detection
        this.handleCollisions();

        // Slow down horizontal movement (friction)
        this.velocity.x *= 0.9;
        this.velocity.z *= 0.9;

        // Update air when underwater
        if (this.world.getVoxel(
            Math.floor(this.position.x), 
            Math.floor(this.position.y), 
            Math.floor(this.position.z)
        ).type === 'water') {
            this.air--;
            if (this.air <= 0) {
                this.health -= 1;
                this.air = 300; // Reset air
            }
        } else {
            this.air = 300; // Reset air when not underwater
        }

        // Keep health and hunger in bounds
        this.health = Math.max(0, Math.min(20, this.health));
        this.hunger = Math.max(0, Math.min(20, this.hunger));
    }

    // Handle collisions with blocks
    handleCollisions() {
        // Check all 8 corners of the player's bounding box
        const corners = [
            {x: this.position.x - this.size.x/2, y: this.position.y - this.size.y/2, z: this.position.z - this.size.z/2},
            {x: this.position.x + this.size.x/2, y: this.position.y - this.size.y/2, z: this.position.z - this.size.z/2},
            {x: this.position.x - this.size.x/2, y: this.position.y - this.size.y/2, z: this.position.z + this.size.z/2},
            {x: this.position.x + this.size.x/2, y: this.position.y - this.size.y/2, z: this.position.z + this.size.z/2},
            {x: this.position.x - this.size.x/2, y: this.position.y + this.size.y/2, z: this.position.z - this.size.z/2},
            {x: this.position.x + this.size.x/2, y: this.position.y + this.size.y/2, z: this.position.z - this.size.z/2},
            {x: this.position.x - this.size.x/2, y: this.position.y + this.size.y/2, z: this.position.z + this.size.z/2},
            {x: this.position.x + this.size.x/2, y: this.position.y + this.size.y/2, z: this.position.z + this.size.z/2}
        ];

        for (const corner of corners) {
            const blockX = Math.floor(corner.x);
            const blockY = Math.floor(corner.y);
            const blockZ = Math.floor(corner.z);

            if (this.world.isSolid(blockX, blockY, blockZ)) {
                // Collision detected - adjust position and velocity
                // For simplicity, we'll just stop movement in that direction
                const playerCenterX = this.position.x;
                const playerCenterY = this.position.y;
                const playerCenterZ = this.position.z;

                // Check X axis collision
                if ((corner.x < playerCenterX && this.velocity.x > 0) || 
                    (corner.x > playerCenterX && this.velocity.x < 0)) {
                    this.velocity.x = 0;
                    this.position.x = this.velocity.x > 0 ? 
                        blockX - this.size.x/2 : blockX + 1 + this.size.x/2;
                }

                // Check Y axis collision
                if ((corner.y < playerCenterY && this.velocity.y > 0) || 
                    (corner.y > playerCenterY && this.velocity.y < 0)) {
                    this.velocity.y = 0;
                    this.onGround = (this.velocity.y <= 0);
                    this.position.y = this.velocity.y > 0 ? 
                        blockY - this.size.y/2 : blockY + 1 + this.size.y/2;
                }

                // Check Z axis collision
                if ((corner.z < playerCenterZ && this.velocity.z > 0) || 
                    (corner.z > playerCenterZ && this.velocity.z < 0)) {
                    this.velocity.z = 0;
                    this.position.z = this.velocity.z > 0 ? 
                        blockZ - this.size.z/2 : blockZ + 1 + this.size.z/2;
                }
            }
        }
    }

    // Move the player in a direction
    move(direction, amount = 1) {
        const moveVector = this.getMovementVector(direction);
        
        this.velocity.x += moveVector.x * this.speed * amount;
        this.velocity.z += moveVector.z * this.speed * amount;
    }

    // Get movement vector based on rotation
    getMovementVector(direction) {
        // Convert rotation to radians
        const rotY = this.rotation.y * Math.PI / 180;
        
        let x = 0, z = 0;
        
        switch(direction) {
            case 'forward':
                x = -Math.sin(rotY);
                z = -Math.cos(rotY);
                break;
            case 'backward':
                x = Math.sin(rotY);
                z = Math.cos(rotY);
                break;
            case 'left':
                x = -Math.cos(rotY);
                z = Math.sin(rotY);
                break;
            case 'right':
                x = Math.cos(rotY);
                z = -Math.sin(rotY);
                break;
        }
        
        return { x, z, y: 0 };
    }

    // Make the player jump
    jump() {
        if (this.onGround) {
            this.velocity.y = this.jumpStrength;
            this.onGround = false;
        }
    }

    // Check if a block can be placed at a position
    canPlaceBlock(x, y, z) {
        // Check if the position is within bounds and is air
        const bounds = this.world.getBounds();
        if (x < bounds.minX || x > bounds.maxX || 
            y < bounds.minY || y > bounds.maxY || 
            z < bounds.minZ || z > bounds.maxZ) {
            return false;
        }
        
        return this.world.getVoxel(x, y, z).type === 'air';
    }

    // Try to break a block
    breakBlock(x, y, z) {
        // Check if player is close enough to the block
        const distance = Math.sqrt(
            Math.pow(x - this.position.x, 2) +
            Math.pow(y - this.position.y, 2) +
            Math.pow(z - this.position.z, 2)
        );
        
        if (distance <= 5) { // Max 5 blocks away
            const blockType = this.world.getVoxel(x, y, z).type;
            if (blockType !== 'air' && blockType !== 'bedrock') {
                // Add the block to inventory
                if (this.inventory[blockType] !== undefined) {
                    this.inventory[blockType] = (this.inventory[blockType] || 0) + 1;
                } else {
                    this.inventory[blockType] = 1;
                }
                
                return this.world.breakBlock(x, y, z);
            }
        }
        return false;
    }

    // Try to place a block
    placeBlock(x, y, z) {
        // Check if player is close enough to the block
        const distance = Math.sqrt(
            Math.pow(x - this.position.x, 2) +
            Math.pow(y - this.position.y, 2) +
            Math.pow(z - this.position.z, 2)
        );
        
        if (distance <= 5) { // Max 5 blocks away
            // Check if player has the block in inventory
            if ((this.inventory[this.selectedBlock] || 0) > 0) {
                if (this.world.placeBlock(x, y, z, this.selectedBlock)) {
                    this.inventory[this.selectedBlock]--;
                    return true;
                }
            }
        }
        return false;
    }

    // Get the block the player is looking at
    getLookingAtBlock(maxDistance = 5) {
        // Raycast from player position in the direction they're looking
        const direction = this.getLookingDirection();
        const stepSize = 0.1;
        
        for (let i = 0; i < maxDistance / stepSize; i++) {
            const testX = this.position.x + direction.x * i * stepSize;
            const testY = this.position.y + direction.y * i * stepSize;
            const testZ = this.position.z + direction.z * i * stepSize;
            
            const blockX = Math.floor(testX);
            const blockY = Math.floor(testY);
            const blockZ = Math.floor(testZ);
            
            if (this.world.getVoxel(blockX, blockY, blockZ).type !== 'air') {
                return { x: blockX, y: blockY, z: blockZ };
            }
        }
        
        return null;
    }

    // Get the direction the player is looking
    getLookingDirection() {
        const rotX = this.rotation.x * Math.PI / 180;
        const rotY = this.rotation.y * Math.PI / 180;
        
        // Calculate direction vector based on pitch and yaw
        const x = -Math.cos(rotX) * Math.sin(rotY);
        const y = -Math.sin(rotX);
        const z = -Math.cos(rotX) * Math.cos(rotY);
        
        return { x, y, z };
    }

    // Change the selected block in the hotbar
    selectHotbarSlot(slotIndex) {
        const blockTypes = ['grass', 'dirt', 'stone', 'wood', 'leaves', 'sand', 'glass', 'diamond', 'coal'];
        if (slotIndex >= 0 && slotIndex < blockTypes.length) {
            this.selectedBlock = blockTypes[slotIndex];
        }
    }

    // Get player's eye position (slightly above center)
    getEyePosition() {
        return {
            x: this.position.x,
            y: this.position.y + this.size.y * 0.8,
            z: this.position.z
        };
    }
}