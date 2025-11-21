// Renderer system using 2D canvas to simulate 3D
class Renderer {
    constructor(canvasId, world, player) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.world = world;
        this.player = player;
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
        
        // FOV and projection settings
        this.fov = Math.PI / 3; // 60 degrees
        this.near = 0.1;
        this.far = 100;
        
        // For performance optimization
        this.renderDistance = 8; // How many blocks to render in each direction
        this.renderChunks = [];
        
        // Lighting
        this.ambientLight = 0.7;
        
        // Resize handling
        window.addEventListener('resize', () => {
            this.width = this.canvas.width = window.innerWidth;
            this.height = this.canvas.height = window.innerHeight;
        });
    }

    // Main render function
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#87CEEB'; // Sky color
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw horizon line
        this.drawHorizon();
        
        // Render world blocks
        this.renderWorld();
        
        // Draw GUI elements
        this.drawGUI();
    }

    // Draw the horizon line
    drawHorizon() {
        const horizonY = this.height / 2 - this.player.rotation.x * 2;
        this.ctx.strokeStyle = '#87CEEB';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(0, horizonY);
        this.ctx.lineTo(this.width, horizonY);
        this.ctx.stroke();
    }

    // Render the 3D world
    renderWorld() {
        // Get player's position and rotation
        const playerX = this.player.position.x;
        const playerY = this.player.position.y;
        const playerZ = this.player.position.z;
        const rotY = this.player.rotation.y * Math.PI / 180;
        const rotX = this.player.rotation.x * Math.PI / 180;
        
        // Calculate view vectors
        const viewCos = Math.cos(rotY);
        const viewSin = Math.sin(rotY);
        const pitchCos = Math.cos(rotX);
        const pitchSin = Math.sin(rotX);
        
        // Render blocks within render distance
        const startX = Math.floor(playerX - this.renderDistance);
        const endX = Math.floor(playerX + this.renderDistance);
        const startY = Math.floor(playerY - this.renderDistance);
        const endY = Math.floor(playerY + this.renderDistance);
        const startZ = Math.floor(playerZ - this.renderDistance);
        const endZ = Math.floor(playerZ + this.renderDistance);
        
        // Get bounds of the world
        const bounds = this.world.getBounds();
        
        // Sort blocks by distance for proper rendering order
        const blocksToRender = [];
        
        for (let x = Math.max(startX, bounds.minX); x <= Math.min(endX, bounds.maxX); x++) {
            for (let y = Math.max(startY, bounds.minY); y <= Math.min(endY, bounds.maxY); y++) {
                for (let z = Math.max(startZ, bounds.minZ); z <= Math.min(endZ, bounds.maxZ); z++) {
                    const voxel = this.world.getVoxel(x, y, z);
                    if (voxel.type !== 'air') {
                        // Calculate distance from player
                        const dist = Math.sqrt(
                            Math.pow(x - playerX, 2) +
                            Math.pow(y - playerY, 2) +
                            Math.pow(z - playerZ, 2)
                        );
                        
                        // Only render blocks that have at least one visible face
                        if (this.hasVisibleFace(x, y, z)) {
                            blocksToRender.push({
                                x, y, z, 
                                type: voxel.type,
                                distance: dist
                            });
                        }
                    }
                }
            }
        }
        
        // Sort blocks by distance (farthest first for proper depth rendering)
        blocksToRender.sort((a, b) => b.distance - a.distance);
        
        // Render each block
        for (const block of blocksToRender) {
            this.renderBlock(block.x, block.y, block.z, block.type);
        }
    }

    // Check if a block has any visible faces
    hasVisibleFace(x, y, z) {
        // A block is visible if at least one of its 6 faces is exposed to air or transparent block
        return (
            this.world.getVoxel(x, y+1, z).type === 'air' || 
            this.world.getVoxel(x, y+1, z).type === 'water' ||
            this.world.getVoxel(x, y-1, z).type === 'air' ||
            this.world.getVoxel(x, y-1, z).type === 'water' ||
            this.world.getVoxel(x, y, z+1).type === 'air' ||
            this.world.getVoxel(x, y, z+1).type === 'water' ||
            this.world.getVoxel(x, y, z-1).type === 'air' ||
            this.world.getVoxel(x, y, z-1).type === 'water' ||
            this.world.getVoxel(x-1, y, z).type === 'air' ||
            this.world.getVoxel(x-1, y, z).type === 'water' ||
            this.world.getVoxel(x+1, y, z).type === 'air' ||
            this.world.getVoxel(x+1, y, z).type === 'water'
        );
    }

    // Render a single block
    renderBlock(x, y, z, type) {
        // Get block color
        const block = blockRegistry.getBlock(type);
        if (!block) return;
        
        const color = block.color;
        
        // Calculate position relative to player
        const relX = x - this.player.position.x;
        const relY = y - this.player.position.y;
        const relZ = z - this.player.position.z;
        
        // Apply rotation transformation
        const rotY = -this.player.rotation.y * Math.PI / 180;
        const cos = Math.cos(rotY);
        const sin = Math.sin(rotY);
        
        // Rotate around the Y axis (yaw)
        const rotatedX = relX * cos - relZ * sin;
        const rotatedZ = relX * sin + relZ * cos;
        const rotatedY = relY;
        
        // Apply perspective projection
        if (rotatedZ <= 0.1) return; // Don't render blocks behind the player
        
        const scale = this.width / 4; // Adjust for field of view
        const projectedX = (rotatedX / rotatedZ) * scale + this.width / 2;
        const projectedY = (rotatedY / rotatedZ) * scale + this.height / 2;
        
        // Calculate size based on distance
        const size = Math.max(1, scale / rotatedZ * 0.5);
        
        // Draw the block as a square for now (top-down approach)
        // In a more advanced implementation, we would draw a cube with all 6 faces
        this.ctx.fillStyle = color;
        
        // Add simple shading based on height
        const lightIntensity = Math.min(1, this.ambientLight + (y / this.world.size.y) * 0.3);
        const shadedColor = this.shadeColor(color, lightIntensity);
        this.ctx.fillStyle = shadedColor;
        
        // Draw the block
        this.ctx.fillRect(
            projectedX - size/2, 
            projectedY - size/2, 
            size, 
            size
        );
        
        // Add a border to make blocks more distinct
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 0.5;
        this.ctx.strokeRect(
            projectedX - size/2, 
            projectedY - size/2, 
            size, 
            size
        );
    }

    // Helper function to shade a color
    shadeColor(color, intensity) {
        // Convert hex color to RGB
        let r = parseInt(color.substring(1, 3), 16);
        let g = parseInt(color.substring(3, 5), 16);
        let b = parseInt(color.substring(5, 7), 16);
        
        // Apply intensity
        r = Math.min(255, Math.max(0, Math.floor(r * intensity)));
        g = Math.min(255, Math.max(0, Math.floor(g * intensity)));
        b = Math.min(255, Math.max(0, Math.floor(b * intensity)));
        
        // Convert back to hex
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }

    // Draw GUI elements
    drawGUI() {
        // Draw health bar
        this.drawBar(20, this.height - 100, 200, 20, '#ff0000', this.player.health / 20);
        
        // Draw hunger bar
        this.drawBar(this.width - 220, this.height - 100, 200, 20, '#ffaa00', this.player.hunger / 20);
        
        // Draw air bar if underwater
        if (this.world.getVoxel(
            Math.floor(this.player.position.x), 
            Math.floor(this.player.position.y), 
            Math.floor(this.player.position.z)
        ).type === 'water') {
            this.drawBar(this.width / 2 - 100, 50, 200, 10, '#00aaff', this.player.air / 300);
        }
    }

    // Draw a generic bar (health, hunger, air, etc.)
    drawBar(x, y, width, height, color, fillRatio) {
        // Background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(x, y, width, height);
        
        // Border
        this.ctx.strokeStyle = '#555';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x, y, width, height);
        
        // Fill
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width * fillRatio, height);
    }
}