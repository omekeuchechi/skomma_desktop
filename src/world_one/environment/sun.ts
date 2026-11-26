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

export interface TimeOfDay {
  darkness: number; // 0-1 scale
  shadowLength: number; // Multiplier for shadow length
  shadowOpacity: number; // Shadow opacity
  groundTint: number; // Color tint for ground
  ambientLight: number; // Ambient light level
}

/**
 * Gets current time of day properties based on system time
 * @returns TimeOfDay object with current lighting properties
 */
export function getTimeOfDay(): TimeOfDay {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  let darkness = 0;
  let shadowLength = 1;
  let shadowOpacity = 0.15;
  let groundTint = 0x218727; // Default green
  let ambientLight = 1;

  if (totalMinutes >= 360 && totalMinutes < 1080) {
    // Daytime
    if (totalMinutes >= 360 && totalMinutes < 480) {
      // Dawn
      const progress = (totalMinutes - 360) / 120;
      darkness = 0.3 * (1 - progress);
      shadowLength = 1.5 - (progress * 0.5); // Long shadows fading to normal
      shadowOpacity = 0.2 - (progress * 0.05);
      groundTint = interpolateColor(0x1a5a1f, 0x218727, progress);
      ambientLight = 0.7 + (progress * 0.3);
    } else if (totalMinutes >= 480 && totalMinutes < 960) {
      // Full day
      darkness = 0;
      shadowLength = 1;
      shadowOpacity = 0.15;
      groundTint = 0x218727;
      ambientLight = 1;
    } else if (totalMinutes >= 960 && totalMinutes < 1080) {
      // Dusk
      const progress = (totalMinutes - 960) / 120;
      darkness = 0.3 * progress;
      shadowLength = 1 + (progress * 0.5); // Normal shadows getting longer
      shadowOpacity = 0.15 + (progress * 0.1);
      groundTint = interpolateColor(0x218727, 0x1a4a1f, progress);
      ambientLight = 1 - (progress * 0.3);
    }
  } else {
    // Nighttime
    if (totalMinutes >= 1080 || totalMinutes < 60) {
      // Full night
      darkness = 0.5;
      shadowLength = 1.8; // Long shadows at night
      shadowOpacity = 0.25;
      groundTint = 0x0a2a0f;
      ambientLight = 0.4;
    } else if (totalMinutes >= 60 && totalMinutes < 360) {
      // Early morning
      const progress = (totalMinutes - 60) / 300;
      darkness = 0.5 * (1 - progress);
      shadowLength = 1.8 - (progress * 0.3);
      shadowOpacity = 0.25 - (progress * 0.1);
      groundTint = interpolateColor(0x0a2a0f, 0x1a5a1f, progress);
      ambientLight = 0.4 + (progress * 0.3);
    }
  }

  return { darkness, shadowLength, shadowOpacity, groundTint, ambientLight };
}

/**
 * Interpolates between two colors
 */
function interpolateColor(color1: number, color2: number, factor: number): number {
  const c1 = Phaser.Display.Color.ValueToColor(color1);
  const c2 = Phaser.Display.Color.ValueToColor(color2);
  
  const r = Math.round(c1.r + (c2.r - c1.r) * factor);
  const g = Math.round(c1.g + (c2.g - c1.g) * factor);
  const b = Math.round(c1.b + (c2.b - c1.b) * factor);
  
  return Phaser.Display.Color.GetColor(r, g, b);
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

/**
 * Creates day/night cycle lighting effects based on system time
 * @param scene - Phaser scene instance
 * @param worldBounds - World bounds for lighting
 * @returns The overlay rectangle for further manipulation
 */
export function createDayNightCycle(scene: Phaser.Scene, worldBounds: { minX: number; maxX: number; minY: number; maxY: number }): Phaser.GameObjects.Rectangle {
  const overlay = scene.add.rectangle(
    (worldBounds.minX + worldBounds.maxX) / 2,
    (worldBounds.minY + worldBounds.maxY) / 2,
    worldBounds.maxX - worldBounds.minX,
    worldBounds.maxY - worldBounds.minY,
    0x000080
  );
  overlay.setOrigin(0.5, 0.5);
  overlay.setAlpha(0);
  overlay.setDepth(1);
  overlay.setBlendMode(Phaser.BlendModes.MULTIPLY);

  // Store overlay globally for access by other systems
  (window as { dayNightOverlay?: Phaser.GameObjects.Rectangle }).dayNightOverlay = overlay;

  // Function to calculate darkness based on system time
  const updateDayNight = () => {
    const timeOfDay = getTimeOfDay();
    overlay.setAlpha(timeOfDay.darkness);
    
    // Store current time of day globally for other systems to use
    (window as { currentTimeOfDay?: TimeOfDay }).currentTimeOfDay = timeOfDay;
  };

  // Update every minute
  scene.time.addEvent({
    delay: 60000, // Update every minute
    callback: updateDayNight,
    loop: true
  });

  // Initial update
  updateDayNight();

  return overlay;
}
