// Voxel/Block system
class Voxel {
    constructor(type = 'air', position = {x: 0, y: 0, z: 0}) {
        this.type = type;
        this.position = position;
        this.active = type !== 'air';
        this.colors = {
            'grass': '#7CFC00',
            'dirt': '#8B4513',
            'stone': '#808080',
            'wood': '#A0522D',
            'leaves': '#228B22',
            'water': '#0000FF',
            'sand': '#F4A460',
            'glass': '#87CEEB',
            'diamond': '#00BFFF',
            'coal': '#2F4F4F',
            'gold': '#FFD700',
            'iron': '#C0C0C0'
        };
    }

    getColor() {
        return this.colors[this.type] || '#FFFFFF';
    }

    static getBlockTypes() {
        return [
            'air', 'grass', 'dirt', 'stone', 'wood', 
            'leaves', 'water', 'sand', 'glass', 
            'diamond', 'coal', 'gold', 'iron'
        ];
    }
}

// Block face directions
const FaceDirection = {
    TOP: 0,
    BOTTOM: 1,
    FRONT: 2,
    BACK: 3,
    LEFT: 4,
    RIGHT: 5
};

// Block definition with textures and properties
class BlockType {
    constructor(name, color, hardness = 1, transparent = false, solid = true) {
        this.name = name;
        this.color = color;
        this.hardness = hardness; // How many hits to break
        this.transparent = transparent;
        this.solid = solid;
    }
}

// Block registry
class BlockRegistry {
    constructor() {
        this.blocks = new Map();
        this.initBlocks();
    }

    initBlocks() {
        // Register different block types
        this.registerBlock('air', new BlockType('air', '#000000', 0, true, false));
        this.registerBlock('grass', new BlockType('grass', '#7CFC00', 1, false, true));
        this.registerBlock('dirt', new BlockType('dirt', '#8B4513', 1, false, true));
        this.registerBlock('stone', new BlockType('stone', '#808080', 3, false, true));
        this.registerBlock('wood', new BlockType('wood', '#A0522D', 2, false, true));
        this.registerBlock('leaves', new BlockType('leaves', '#228B22', 1, false, true));
        this.registerBlock('water', new BlockType('water', '#0000FF', 0, true, false));
        this.registerBlock('sand', new BlockType('sand', '#F4A460', 1, false, true));
        this.registerBlock('glass', new BlockType('glass', '#87CEEB', 1, true, true));
        this.registerBlock('diamond', new BlockType('diamond', '#00BFFF', 5, false, true));
        this.registerBlock('coal', new BlockType('coal', '#2F4F4F', 3, false, true));
        this.registerBlock('gold', new BlockType('gold', '#FFD700', 4, false, true));
        this.registerBlock('iron', new BlockType('iron', '#C0C0C0', 4, false, true));
    }

    registerBlock(name, blockType) {
        this.blocks.set(name, blockType);
    }

    getBlock(name) {
        return this.blocks.get(name);
    }

    getAllBlockNames() {
        return Array.from(this.blocks.keys());
    }
}

// Global block registry instance
const blockRegistry = new BlockRegistry();