// World system
class World {
    constructor(size = {x: 32, y: 16, z: 32}) {
        this.size = size;
        this.chunks = new Map();
        this.chunkSize = 16; // 16x16x16 chunks
        this.voxels = new Array(size.x * size.y * size.z);
        this.generateWorld();
    }

    // Convert world coordinates to array index
    getIndex(x, y, z) {
        if (x < 0 || x >= this.size.x || 
            y < 0 || y >= this.size.y || 
            z < 0 || z >= this.size.z) {
            return -1; // Out of bounds
        }
        return y * this.size.x * this.size.z + z * this.size.x + x;
    }

    // Get voxel at position
    getVoxel(x, y, z) {
        const index = this.getIndex(x, y, z);
        if (index === -1) return new Voxel('air');
        return this.voxels[index] || new Voxel('air');
    }

    // Set voxel at position
    setVoxel(x, y, z, type) {
        const index = this.getIndex(x, y, z);
        if (index === -1) return false;
        
        if (!this.voxels[index]) {
            this.voxels[index] = new Voxel(type, {x, y, z});
        } else {
            this.voxels[index].type = type;
            this.voxels[index].active = type !== 'air';
        }
        return true;
    }

    // Generate the world using noise functions
    generateWorld() {
        // Generate terrain using simple height map
        for (let x = 0; x < this.size.x; x++) {
            for (let z = 0; z < this.size.z; z++) {
                // Simple terrain height calculation
                const height = Math.floor(this.size.y / 2) + Math.floor(Math.sin(x * 0.1) * Math.cos(z * 0.1) * 3);
                
                for (let y = 0; y < this.size.y; y++) {
                    let blockType = 'air';
                    
                    if (y < 2) {
                        blockType = 'bedrock'; // Bedrock at bottom
                    } else if (y < height - 3) {
                        blockType = 'stone'; // Stone deep underground
                    } else if (y < height - 1) {
                        blockType = 'dirt'; // Dirt layer
                    } else if (y === height - 1) {
                        blockType = 'grass'; // Grass on top
                    } else if (y < height + 3 && Math.random() < 0.3) {
                        // Random ores underground
                        const oreChance = Math.random();
                        if (oreChance < 0.02) blockType = 'diamond';
                        else if (oreChance < 0.05) blockType = 'gold';
                        else if (oreChance < 0.1) blockType = 'iron';
                        else if (oreChance < 0.2) blockType = 'coal';
                    }
                    
                    this.setVoxel(x, y, z, blockType);
                }
                
                // Add some trees randomly
                if (Math.random() < 0.02 && this.getVoxel(x, height, z).type === 'grass') {
                    this.generateTree(x, height + 1, z);
                }
            }
        }
        
        // Add water bodies
        this.addWaterBodies();
    }

    // Generate a tree at the given position
    generateTree(x, y, z) {
        // Tree trunk
        for (let i = 0; i < 4; i++) {
            if (y + i < this.size.y) {
                this.setVoxel(x, y + i, z, 'wood');
            }
        }
        
        // Tree leaves
        for (let lx = -2; lx <= 2; lx++) {
            for (let lz = -2; lz <= 2; lz++) {
                for (let ly = 0; ly <= 2; ly++) {
                    const leafX = x + lx;
                    const leafY = y + 3 + ly;
                    const leafZ = z + lz;
                    
                    if (leafX >= 0 && leafX < this.size.x &&
                        leafY >= 0 && leafY < this.size.y &&
                        leafZ >= 0 && leafZ < this.size.z) {
                        
                        // Make leaves more dense in the center
                        const distance = Math.sqrt(lx*lx + ly*ly + lz*lz);
                        if (distance <= 2.5 && Math.random() > 0.3) {
                            // Don't replace existing blocks
                            if (this.getVoxel(leafX, leafY, leafZ).type === 'air') {
                                this.setVoxel(leafX, leafY, leafZ, 'leaves');
                            }
                        }
                    }
                }
            }
        }
    }

    // Add water bodies to the world
    addWaterBodies() {
        // Add a water lake
        const lakeX = Math.floor(this.size.x / 2);
        const lakeZ = Math.floor(this.size.z / 2);
        const lakeSize = 5;
        const lakeDepth = 3;
        
        for (let x = lakeX - lakeSize; x < lakeX + lakeSize; x++) {
            for (let z = lakeZ - lakeSize; z < lakeZ + lakeSize; z++) {
                if (x >= 0 && x < this.size.x && z >= 0 && z < this.size.z) {
                    // Calculate distance from center to make circular lake
                    const dist = Math.sqrt(Math.pow(x - lakeX, 2) + Math.pow(z - lakeZ, 2));
                    if (dist <= lakeSize - 1) {
                        // Find the surface height at this position
                        for (let y = this.size.y - 1; y >= 0; y--) {
                            if (this.getVoxel(x, y, z).type !== 'air') {
                                // Replace top blocks with water
                                for (let d = 0; d < lakeDepth; d++) {
                                    if (y - d >= 0) {
                                        this.setVoxel(x, y - d, z, 'water');
                                    }
                                }
                                break;
                            }
                        }
                    }
                }
            }
        }
    }

    // Check if a position is solid (can be collided with)
    isSolid(x, y, z) {
        const voxel = this.getVoxel(x, y, z);
        if (!voxel) return false;
        const block = blockRegistry.getBlock(voxel.type);
        return block && block.solid;
    }

    // Get adjacent blocks
    getAdjacent(x, y, z) {
        return {
            top: this.getVoxel(x, y + 1, z),
            bottom: this.getVoxel(x, y - 1, z),
            front: this.getVoxel(x, y, z + 1),
            back: this.getVoxel(x, y, z - 1),
            left: this.getVoxel(x - 1, y, z),
            right: this.getVoxel(x + 1, y, z)
        };
    }

    // Break a block
    breakBlock(x, y, z) {
        if (this.getVoxel(x, y, z).type !== 'air') {
            this.setVoxel(x, y, z, 'air');
            return true;
        }
        return false;
    }

    // Place a block
    placeBlock(x, y, z, blockType) {
        if (this.getVoxel(x, y, z).type === 'air') {
            this.setVoxel(x, y, z, blockType);
            return true;
        }
        return false;
    }

    // Get world bounds
    getBounds() {
        return {
            minX: 0,
            minY: 0,
            minZ: 0,
            maxX: this.size.x - 1,
            maxY: this.size.y - 1,
            maxZ: this.size.z - 1
        };
    }
}