/**
 * RoadVFX - Visual effects for roads
 * Handles dust particles, animated lane markings, and road ambiance
 */

export class RoadVFX {
  private scene: Phaser.Scene;
  private dustParticles: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private animatedMarkings: Phaser.GameObjects.TileSprite[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Create dust particle emitter for when characters walk on roads
   */
  createDustParticles(x: number, y: number): Phaser.GameObjects.Particles.ParticleEmitter {
    // Create dust texture if it doesn't exist
    if (!this.scene.textures.exists('dust_particle')) {
      this.createDustTexture();
    }

    const dustEmitter = this.scene.add.particles(x, y, 'dust_particle', {
      speed: { min: 20, max: 50 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.6, end: 0 },
      lifespan: 800,
      frequency: 100,
      blendMode: Phaser.BlendModes.ADD,
      emitting: false
    });

    this.dustParticles = dustEmitter;
    return dustEmitter;
  }

  /**
   * Create a simple dust particle texture
   */
  private createDustTexture(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d')!;

    // Draw a soft circular gradient
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(200, 200, 200, 1)');
    gradient.addColorStop(0.5, 'rgba(150, 150, 150, 0.5)');
    gradient.addColorStop(1, 'rgba(100, 100, 100, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 16, 16);

    const texture = this.scene.textures.createCanvas('dust_particle', canvas.width, canvas.height);
    texture!.draw(0, 0, canvas);
  }

  /**
   * Emit dust particles at a specific position
   */
  emitDust(x: number, y: number): void {
    if (this.dustParticles) {
      this.dustParticles.emitParticleAt(x, y, 3);
    }
  }

  /**
   * Create animated lane markings on a road
   */
  createAnimatedMarking(x: number, y: number, width: number, height: number, horizontal: boolean = false): Phaser.GameObjects.TileSprite {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Draw animated lane marking pattern
    ctx.fillStyle = '#555555';
    ctx.fillRect(0, 0, width, height);

    // Draw dashed yellow line
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 3;
    ctx.setLineDash([20, 15]);

    if (horizontal) {
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();
    }

    ctx.setLineDash([]);

    const textureKey = `animated_marking_${Date.now()}`;
    const texture = this.scene.textures.createCanvas(textureKey, canvas.width, canvas.height);
    texture!.draw(0, 0, canvas);

    const tileSprite = this.scene.add.tileSprite(x, y, width, height, textureKey);
    tileSprite.setDepth(5);

    this.animatedMarkings.push(tileSprite);

    return tileSprite;
  }

  /**
   * Animate lane markings (scroll effect)
   */
  animateMarkings(speed: number = 1): void {
    this.animatedMarkings.forEach((marking) => {
      marking.tilePositionX += speed;
    });
  }

  /**
   * Create wet road reflection effect
   */
  createWetRoadEffect(x: number, y: number, width: number, height: number): Phaser.GameObjects.Graphics {
    const graphics = this.scene.add.graphics();
    graphics.setDepth(6);

    // Draw semi-transparent overlay for wet effect
    graphics.fillStyle(0x4a6fa5, 0.2);
    graphics.fillRect(x, y, width, height);

    // Add subtle shine lines
    graphics.lineStyle(1, 0xffffff, 0.1);
    for (let i = 0; i < 5; i++) {
      const lineY = y + (height / 5) * i;
      graphics.beginPath();
      graphics.moveTo(x, lineY);
      graphics.lineTo(x + width, lineY);
      graphics.strokePath();
    }

    return graphics;
  }

  /**
   * Create tire track effect
   */
  createTireTrack(x: number, y: number, rotation: number = 0): Phaser.GameObjects.Graphics {
    const graphics = this.scene.add.graphics();
    graphics.setDepth(4);
    graphics.setRotation(rotation);

    // Draw tire tracks
    graphics.lineStyle(2, 0x2a2a2a, 0.3);
    graphics.beginPath();
    graphics.moveTo(-10, 0);
    graphics.lineTo(10, 0);
    graphics.strokePath();

    graphics.beginPath();
    graphics.moveTo(-10, 5);
    graphics.lineTo(10, 5);
    graphics.strokePath();

    graphics.setPosition(x, y);

    return graphics;
  }

  /**
   * Update all VFX (call in scene update loop)
   */
  update(): void {
    this.animateMarkings(0.5);
  }

  /**
   * Clean up all VFX
   */
  destroy(): void {
    if (this.dustParticles) {
      this.dustParticles.destroy();
      this.dustParticles = null;
    }

    this.animatedMarkings.forEach((marking) => {
      marking.destroy();
    });
    this.animatedMarkings = [];
  }
}
