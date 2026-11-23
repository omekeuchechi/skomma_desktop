/**
 * RoadTileSystem - Tile-based road system with path-friendly connections
 * Manages road placement, connections, and rendering
 */

export enum RoadTileType {
  STRAIGHT = 'straight',
  CORNER = 'corner',
  T_JUNCTION = 't_junction',
  CROSSROADS = 'crossroads',
  END = 'end'
}

export interface RoadTile {
  x: number;
  y: number;
  type: RoadTileType;
  rotation: number; // in radians
  connections: {
    north: boolean;
    south: boolean;
    east: boolean;
    west: boolean;
  };
}

export interface RoadPath {
  tiles: RoadTile[];
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export class RoadTileSystem {
  private scene: Phaser.Scene;
  private tileSize: number;
  private tiles: Map<string, RoadTile> = new Map();
  private roadContainer: Phaser.GameObjects.Container;
  private tileSprites: Map<string, Phaser.GameObjects.Sprite> = new Map();

  constructor(scene: Phaser.Scene, tileSize: number = 128) {
    this.scene = scene;
    this.tileSize = tileSize;
    this.roadContainer = scene.add.container(0, 0);
    this.roadContainer.setDepth(10); // Above ground (depth 0) and grid lines (depth 1)
    this.roadContainer.setVisible(true);
    console.log('Road container created with depth:', this.roadContainer.depth, 'visible:', this.roadContainer.visible);
  }

  /**
   * Add a road tile at the specified position
   */
  addTile(x: number, y: number, type: RoadTileType, rotation: number = 0): RoadTile {
    const tile: RoadTile = {
      x,
      y,
      type,
      rotation,
      connections: this.getConnectionsForType(type)
    };

    const key = `${x},${y}`;
    this.tiles.set(key, tile);

    // Render the tile
    this.renderTile(tile);

    return tile;
  }

  /**
   * Get connections based on tile type
   */
  private getConnectionsForType(type: RoadTileType): RoadTile['connections'] {
    switch (type) {
      case RoadTileType.STRAIGHT:
        return { north: true, south: true, east: false, west: false };
      case RoadTileType.CORNER:
        return { north: true, east: true, south: false, west: false };
      case RoadTileType.T_JUNCTION:
        return { north: true, south: true, east: true, west: false };
      case RoadTileType.CROSSROADS:
        return { north: true, south: true, east: true, west: true };
      case RoadTileType.END:
        return { north: true, south: false, east: false, west: false };
      default:
        return { north: false, south: false, east: false, west: false };
    }
  }

  /**
   * Render a single road tile
   */
  private renderTile(tile: RoadTile): void {
    const key = `${tile.x},${tile.y}`;

    // Get the appropriate texture key based on type
    let textureKey: string;
    switch (tile.type) {
      case RoadTileType.STRAIGHT:
        textureKey = 'road_straight';
        break;
      case RoadTileType.CORNER:
        textureKey = 'road_corner';
        break;
      case RoadTileType.T_JUNCTION:
        textureKey = 'road_tjunction';
        break;
      case RoadTileType.CROSSROADS:
        textureKey = 'road_crossroads';
        break;
      case RoadTileType.END:
        textureKey = 'road_straight';
        break;
      default:
        textureKey = 'road_straight';
    }

    // Check if texture exists
    if (!this.scene.textures.exists(textureKey)) {
      console.error(`Texture ${textureKey} does not exist!`);
      return;
    }

    const worldX = tile.x;
    const worldY = tile.y;
    const sprite = this.scene.add.sprite(worldX, worldY, textureKey);
    sprite.setRotation(tile.rotation);
    sprite.setOrigin(0.5, 0.5);
    sprite.setVisible(true);
    sprite.setAlpha(1);
    this.roadContainer.add(sprite);
    this.tileSprites.set(key, sprite);

    console.log(`Road tile rendered at: ${worldX}, ${worldY}, type: ${tile.type}, texture: ${textureKey}, visible: ${sprite.visible}, alpha: ${sprite.alpha}, depth: ${sprite.depth}, width: ${sprite.width}, height: ${sprite.height}`);
  }

  /**
   * Create a road path from start to end
   */
  createPath(startX: number, startY: number, endX: number, endY: number): RoadPath {
    const tiles: RoadTile[] = [];

    // Simple straight path for now
    const dx = endX - startX;
    const dy = endY - startY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.ceil(distance / this.tileSize);

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(startX + dx * t);
      const y = Math.round(startY + dy * t);

      const type = i === 0 || i === steps ? RoadTileType.END : RoadTileType.STRAIGHT;
      const rotation = Math.abs(dx) > Math.abs(dy) ? 0 : Math.PI / 2;

      const tile = this.addTile(x, y, type, rotation);
      tiles.push(tile);
    }

    return {
      tiles,
      startX,
      startY,
      endX,
      endY
    };
  }

  /**
   * Create a grid-based road network
   */
  createGridRoadNetwork(
    startX: number,
    startY: number,
    rows: number,
    cols: number,
    spacing: number
  ): void {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = startX + col * spacing;
        const y = startY + row * spacing;

        // Determine tile type based on position
        let type: RoadTileType;
        if (row === 0 && col === 0) {
          type = RoadTileType.CORNER;
        } else if (row === 0 && col === cols - 1) {
          type = RoadTileType.CORNER;
        } else if (row === rows - 1 && col === 0) {
          type = RoadTileType.CORNER;
        } else if (row === rows - 1 && col === cols - 1) {
          type = RoadTileType.CORNER;
        } else if (row === 0 || row === rows - 1) {
          type = RoadTileType.STRAIGHT;
        } else if (col === 0 || col === cols - 1) {
          type = RoadTileType.STRAIGHT;
        } else {
          type = RoadTileType.CROSSROADS;
        }

        let rotation = 0;
        if (row === 0 && col === 0) rotation = Math.PI / 2;
        else if (row === 0 && col === cols - 1) rotation = Math.PI;
        else if (row === rows - 1 && col === 0) rotation = 0;
        else if (row === rows - 1 && col === cols - 1) rotation = -Math.PI / 2;
        else if (row === 0 || row === rows - 1) rotation = 0;
        else if (col === 0 || col === cols - 1) rotation = Math.PI / 2;

        this.addTile(x, y, type, rotation);
      }
    }
  }

  /**
   * Get tile at specific world coordinates
   */
  getTileAt(x: number, y: number): RoadTile | null {
    // Find the closest tile within half the tile size
    for (const tile of this.tiles.values()) {
      const dx = Math.abs(tile.x - x);
      const dy = Math.abs(tile.y - y);
      if (dx < this.tileSize / 2 && dy < this.tileSize / 2) {
        return tile;
      }
    }
    return null;
  }

  /**
   * Check if a position is on a road
   */
  isOnRoad(x: number, y: number): boolean {
    return this.getTileAt(x, y) !== null;
  }

  /**
   * Get all tiles
   */
  getAllTiles(): RoadTile[] {
    return Array.from(this.tiles.values());
  }

  /**
   * Get all tile positions for mini map
   */
  getTilePositions(): Array<{ x: number; y: number; width: number; height: number }> {
    return Array.from(this.tiles.values()).map(tile => ({
      x: tile.x,
      y: tile.y,
      width: this.tileSize,
      height: this.tileSize
    }));
  }

  /**
   * Clear all road tiles
   */
  clear(): void {
    this.tileSprites.forEach((sprite) => {
      sprite.destroy();
    });
    this.tileSprites.clear();
    this.tiles.clear();
  }

  /**
   * Get the road container
   */
  getContainer(): Phaser.GameObjects.Container {
    return this.roadContainer;
  }
}
