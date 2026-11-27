import Phaser from 'phaser';

export interface SunConfig {
  position: { x: number; y: number };
  radius?: number;
  color?: number; // Hex color
  glowColor?: number; // Hex color for glow
  rayCount?: number;
  rayLength?: number;
  pulseSpeed?: number; // Speed of pulsing animation
  rotationSpeed?: number; // Speed of ray rotation
}

/**
 * Creates a sun object for a 2D top-down world
 * @param scene - Phaser scene instance
 * @param config - Sun configuration
 * @returns Container with sun graphics
 */
export function createSun(scene: Phaser.Scene, config: SunConfig): Phaser.GameObjects.Container {
  const {
    position,
    radius = 200,
    color = 0xffeb3b,
    glowColor = 0xffc107,
    rayCount = 12,
    rayLength = 60,
    pulseSpeed = 2000,
    rotationSpeed = 3000
  } = config;

  const sunContainer = scene.add.container(position.x, position.y);

  // Main sun body
  const sunBody = scene.add.circle(0, 0, radius, color);
  sunBody.setOrigin(0.5, 0.5);
  sunBody.setDepth(5);
  sunContainer.add(sunBody);

  // Sun glow (outer glow effect)
  const sunGlow = scene.add.circle(0, 0, radius * 1.3, glowColor);
  sunGlow.setOrigin(0.5, 0.5);
  sunGlow.setAlpha(0.3);
  sunGlow.setBlendMode(Phaser.BlendModes.ADD);
  sunGlow.setDepth(4);
  sunContainer.add(sunGlow);

  // Pulse animation for glow
  scene.tweens.add({
    targets: sunGlow,
    alpha: { from: 0.3, to: 0.5 },
    scale: { from: 1, to: 1.1 },
    duration: pulseSpeed,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Sun rays (radiating outward)
  const raysContainer = scene.add.container(0, 0);
  raysContainer.setDepth(6);
  sunContainer.add(raysContainer);

  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2;
    const rayX = Math.cos(angle) * radius;
    const rayY = Math.sin(angle) * radius;

    const ray = scene.add.graphics();
    ray.lineStyle(3, color, 0.4);
    ray.beginPath();
    ray.moveTo(0, 0);
    ray.lineTo(Math.cos(angle) * (radius + rayLength), Math.sin(angle) * (radius + rayLength));
    ray.strokePath();
    raysContainer.add(ray);
  }

  // Rotate rays slowly
  scene.tweens.add({
    targets: raysContainer,
    rotation: Math.PI * 2,
    duration: rotationSpeed,
    repeat: -1,
    ease: 'Linear'
  });

  // Sun corona (bright inner glow)
  const corona = scene.add.circle(0, 0, radius * 0.7, 0xffffff);
  corona.setOrigin(0.5, 0.5);
  corona.setAlpha(0.2);
  corona.setBlendMode(Phaser.BlendModes.ADD);
  corona.setDepth(7);
  sunContainer.add(corona);

  // Corona pulse
  scene.tweens.add({
    targets: corona,
    alpha: { from: 0.2, to: 0.3 },
    scale: { from: 1, to: 1.05 },
    duration: pulseSpeed * 0.8,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Light particles emitting from sun
  function createLightParticle() {
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    const distance = radius + Phaser.Math.FloatBetween(0, rayLength);
    const particleX = Math.cos(angle) * distance;
    const particleY = Math.sin(angle) * distance;

    const particle = scene.add.circle(particleX, particleY, 2, 0xffffff);
    particle.setAlpha(0);
    particle.setBlendMode(Phaser.BlendModes.ADD);
    sunContainer.add(particle);

    scene.tweens.add({
      targets: particle,
      alpha: { from: 0, to: 0.4 },
      scale: { from: 0.5, to: 1.5 },
      x: { from: particleX, to: particleX * 1.2 },
      y: { from: particleY, to: particleY * 1.2 },
      duration: Phaser.Math.FloatBetween(1000, 2000),
      ease: 'Sine.easeOut',
      onComplete: () => {
        particle.destroy();
      }
    });
  }

  // Spawn light particles periodically
  scene.time.addEvent({
    delay: 200,
    callback: createLightParticle,
    loop: true
  });

  return sunContainer;
}
