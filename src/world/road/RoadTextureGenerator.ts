/**
 * RoadTextureGenerator - Generates road textures using Canvas API
 * Creates asphalt, lane markings, and road edges procedurally
 */

export class RoadTextureGenerator {
  private scene: Phaser.Scene;
  private tileWidth: number;
  private tileHeight: number;

  constructor(scene: Phaser.Scene, tileWidth: number = 128, tileHeight: number = 128) {
    this.scene = scene;
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
  }

  /**
   * Generate a straight road texture
   */
  generateStraightRoad(): Phaser.Textures.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = this.tileWidth;
    canvas.height = this.tileHeight;
    const ctx = canvas.getContext('2d')!;

    // Asphalt base - darker for better visibility
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, this.tileWidth, this.tileHeight);

    // Center lane markings (dashed) - brighter yellow
    ctx.beginPath();
    ctx.moveTo(this.tileWidth / 2, 0);
    ctx.lineTo(this.tileWidth / 2, this.tileHeight);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 5;
    ctx.setLineDash([40, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Road edges - bright white
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(10, this.tileHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.tileWidth - 10, 0);
    ctx.lineTo(this.tileWidth - 10, this.tileHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Add subtle texture
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * this.tileWidth;
      const y = Math.random() * this.tileHeight;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = this.scene.textures.createCanvas('road_straight', canvas.width, canvas.height);
    if (texture) {
      texture.draw(0, 0, canvas);
      console.log('Road straight texture created successfully');
    } else {
      console.error('Failed to create road straight texture');
    }
    return texture!;
  }

  /**
   * Generate a road corner texture (top-left corner)
   */
  generateRoadCorner(): Phaser.Textures.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = this.tileWidth;
    canvas.height = this.tileHeight;
    const ctx = canvas.getContext('2d')!;

    // Asphalt base
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, this.tileWidth, this.tileHeight);

    // Corner curve
    ctx.beginPath();
    ctx.arc(this.tileWidth / 2, this.tileHeight / 2, this.tileWidth / 2, Math.PI, Math.PI * 1.5);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 5;
    ctx.setLineDash([40, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Road edges
    ctx.beginPath();
    ctx.moveTo(10, this.tileHeight / 2);
    ctx.lineTo(this.tileWidth / 2, this.tileHeight / 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.tileWidth / 2, 10);
    ctx.lineTo(this.tileWidth / 2, this.tileHeight / 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Add subtle texture
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * this.tileWidth;
      const y = Math.random() * this.tileHeight;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = this.scene.textures.createCanvas('road_corner', canvas.width, canvas.height);
    if (texture) {
      texture.draw(0, 0, canvas);
      console.log('Road corner texture created successfully');
    } else {
      console.error('Failed to create road corner texture');
    }
    return texture!;
  }

  /**
   * Generate a T-junction texture
   */
  generateRoadTJunction(): Phaser.Textures.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = this.tileWidth;
    canvas.height = this.tileHeight;
    const ctx = canvas.getContext('2d')!;

    // Asphalt base
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, this.tileWidth, this.tileHeight);

    // Vertical road
    ctx.beginPath();
    ctx.moveTo(this.tileWidth / 2, 0);
    ctx.lineTo(this.tileWidth / 2, this.tileHeight);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 5;
    ctx.setLineDash([40, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Horizontal road (bottom half)
    ctx.beginPath();
    ctx.moveTo(0, this.tileHeight * 0.75);
    ctx.lineTo(this.tileWidth, this.tileHeight * 0.75);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 5;
    ctx.setLineDash([40, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Road edges
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(10, this.tileHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.tileWidth - 10, 0);
    ctx.lineTo(this.tileWidth - 10, this.tileHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, this.tileHeight - 10);
    ctx.lineTo(this.tileWidth, this.tileHeight - 10);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Add subtle texture
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * this.tileWidth;
      const y = Math.random() * this.tileHeight;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = this.scene.textures.createCanvas('road_tjunction', canvas.width, canvas.height);
    if (texture) {
      texture.draw(0, 0, canvas);
      console.log('Road T-junction texture created successfully');
    } else {
      console.error('Failed to create road T-junction texture');
    }
    return texture!;
  }

  /**
   * Generate a crossroads texture
   */
  generateRoadCrossroads(): Phaser.Textures.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = this.tileWidth;
    canvas.height = this.tileHeight;
    const ctx = canvas.getContext('2d')!;

    // Asphalt base
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, this.tileWidth, this.tileHeight);

    // Vertical lane markings
    ctx.beginPath();
    ctx.moveTo(this.tileWidth / 2, 0);
    ctx.lineTo(this.tileWidth / 2, this.tileHeight);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 5;
    ctx.setLineDash([40, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Horizontal lane markings
    ctx.beginPath();
    ctx.moveTo(0, this.tileHeight / 2);
    ctx.lineTo(this.tileWidth, this.tileHeight / 2);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 5;
    ctx.setLineDash([40, 30]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Road edges
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(10, this.tileHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(this.tileWidth - 10, 0);
    ctx.lineTo(this.tileWidth - 10, this.tileHeight);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(this.tileWidth, 10);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, this.tileHeight - 10);
    ctx.lineTo(this.tileWidth, this.tileHeight - 10);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Add subtle texture
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * this.tileWidth;
      const y = Math.random() * this.tileHeight;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = this.scene.textures.createCanvas('road_crossroads', canvas.width, canvas.height);
    if (texture) {
      texture.draw(0, 0, canvas);
      console.log('Road crossroads texture created successfully');
    } else {
      console.error('Failed to create road crossroads texture');
    }
    return texture!;
  }

  /**
   * Draw asphalt base color
   */
  private drawAsphalt(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x, y, width, height);
  }

  /**
   * Draw a dashed line
   */
  private drawDashedLine(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    lineWidth: number,
    color: string,
    dashLength: number,
    gapLength: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash([dashLength, gapLength]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  /**
   * Draw road edge (white solid line)
   */
  private drawRoadEdge(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  /**
   * Add asphalt texture details (noise/grain)
   */
  private addAsphaltTexture(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
    const imageData = ctx.getImageData(x, y, width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 20;
      data[i] = Math.max(0, Math.min(255, data[i] + noise));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
    }

    ctx.putImageData(imageData, x, y);
  }

  /**
   * Generate all road textures at once
   */
  generateAllRoadTextures(): void {
    this.generateStraightRoad();
    this.generateRoadCorner();
    this.generateRoadTJunction();
    this.generateRoadCrossroads();
  }
}
