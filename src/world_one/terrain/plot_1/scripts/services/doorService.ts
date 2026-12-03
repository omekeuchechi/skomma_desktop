import Phaser from 'phaser';

export type DoorType = 'simple' | 'bank' | 'skyscraper' | 'automatic' | 'revolving';

export interface DoorCreateConfig {
  position: { x: number; y: number };
  width: number;
  height: number;
  sceneName: string; // Indoor scene to load
  soundKey?: string; // Sound to play on entry
  isShop?: boolean; // Whether this door leads to a shop
  shopId?: string; // Dynamic shop ID from user assignment
  rotation?: number; // Rotation in radians
  type?: DoorType; // Door type for different styles and animations
  animationSpeed?: number; // Speed of door animation (0-1)
}

/**
 * Generate wood grain texture using canvas
 */
function generateWoodTexture(scene: Phaser.Scene, baseColor: number, width: number, height: number): string {
  const textureKey = `wood_${baseColor}_${width}_${height}`;

  // Check if texture already exists
  if (scene.textures.exists(textureKey)) {
    return textureKey;
  }

  const canvas = scene.textures.createCanvas(textureKey, width, height);

  if (canvas && canvas.canvas) {
    const ctx = canvas.canvas.getContext('2d');

    if (ctx) {
      // Base color
      const color = Phaser.Display.Color.IntegerToColor(baseColor);
      const colorObj = color.color;
      const r = (colorObj >> 16) & 0xff;
      const g = (colorObj >> 8) & 0xff;
      const b = colorObj & 0xff;

      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(0, 0, width, height);

      // Wood grain lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.lineWidth = 1;
      for (let y = 0; y < height; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x < width; x += 10) {
          ctx.lineTo(x, y + Math.sin(x * 0.1) * 2);
        }
        ctx.stroke();
      }

      // Darker grain lines
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 2;
      for (let y = 0; y < height; y += 12) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x < width; x += 8) {
          ctx.lineTo(x, y + Math.sin(x * 0.15) * 3);
        }
        ctx.stroke();
      }

      // Add some wood knots
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      for (let i = 0; i < 3; i++) {
        const knotX = Math.random() * width;
        const knotY = Math.random() * height;
        ctx.beginPath();
        ctx.arc(knotX, knotY, 3 + Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      canvas.refresh();
    }
  }

  return textureKey;
}

/**
 * Generate metal texture using canvas
 */
function generateMetalTexture(scene: Phaser.Scene, baseColor: number, width: number, height: number): string {
  const textureKey = `metal_${baseColor}_${width}_${height}`;

  // Check if texture already exists
  if (scene.textures.exists(textureKey)) {
    return textureKey;
  }

  const canvas = scene.textures.createCanvas(textureKey, width, height);

  if (canvas && canvas.canvas) {
    const ctx = canvas.canvas.getContext('2d');

    if (ctx) {
      // Base color
      const color = Phaser.Display.Color.IntegerToColor(baseColor);
      const colorObj = color.color;
      const r = (colorObj >> 16) & 0xff;
      const g = (colorObj >> 8) & 0xff;
      const b = colorObj & 0xff;

      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(0, 0, width, height);

      // Brushed metal lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      for (let y = 0; y < height; y += 2) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Highlight lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      for (let y = 0; y < height; y += 15) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Add some scratch marks
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const startX = Math.random() * width;
        const startY = Math.random() * height;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + Math.random() * 20, startY + Math.random() * 10);
        ctx.stroke();
      }

      canvas.refresh();
    }
  }

  return textureKey;
}

/**
 * Creates a door object with collision detection
 */
export function createDoor(
  scene: Phaser.Scene,
  config: DoorCreateConfig
): Phaser.GameObjects.Container {
  const { position, width, height, sceneName, soundKey, isShop, shopId, rotation = 0, type = 'simple', animationSpeed = 1 } = config;

  // Create door container
  const doorContainer = scene.add.container(position.x, position.y);

  // Apply rotation if specified
  if (rotation !== 0) {
    doorContainer.setRotation(rotation);
  }

  // Door type specific styling
  const doorType = type;

  switch (doorType) {
    case 'simple':
      createSimpleDoor(scene, doorContainer, width, height);
      break;
    case 'bank':
      createBankDoor(scene, doorContainer, width, height);
      break;
    case 'skyscraper':
      createSkyscraperDoor(scene, doorContainer, width, height);
      break;
    case 'automatic':
      createAutomaticDoor(scene, doorContainer, width, height, animationSpeed);
      break;
    case 'revolving':
      createRevolvingDoor(scene, doorContainer, width, height, animationSpeed);
      break;
    default:
      createSimpleDoor(scene, doorContainer, width, height);
  }

  doorContainer.setDepth(20);

  // Store door metadata on the container
  doorContainer.setData('isDoor', true);
  doorContainer.setData('sceneName', sceneName);
  doorContainer.setData('soundKey', soundKey || 'opening_door');
  doorContainer.setData('hasPlayedSound', false);
  doorContainer.setData('isShop', isShop || false);
  doorContainer.setData('shopId', shopId || null);
  doorContainer.setData('doorType', doorType);
  doorContainer.setData('isOpening', false); // Track if door is currently opening
  doorContainer.setData('isOpen', false); // Track if door is fully open

  return doorContainer;
}

/**
 * Animate door opening with swing effect
 */
export function animateDoorOpen(
  door: Phaser.GameObjects.Container,
  scene: Phaser.Scene,
  callback?: () => void
): void {
  if (door.getData('isOpening') || door.getData('isOpen')) {
    return; // Already opening or open
  }

  door.setData('isOpening', true);

  // Play door opening sound
  const soundKey = door.getData('soundKey');
  if (soundKey) {
    try {
      scene.sound.play(soundKey, { volume: 0.5 });
    } catch (e) {
      // Sound failed, continue without it
    }
  }

  // Create dust particles at door
  createDustParticles(scene, door.x, door.y);

  // Animate door swing
  const doorType = door.getData('doorType');
  const doorPanel = door.getData('doorPanel');

  if (doorType === 'revolving') {
    // Revolving door - faster rotation
    scene.tweens.add({
      targets: door,
      rotation: door.rotation + Math.PI / 2,
      duration: 800,
      ease: 'Power2.easeOut',
      onComplete: () => {
        door.setData('isOpening', false);
        door.setData('isOpen', true);
        if (callback) callback();
      }
    });
  } else if (doorType === 'automatic') {
    // Automatic sliding door - slide panels apart
    const leftDoor = door.list.find((child: any) => child.x < 0);
    const rightDoor = door.list.find((child: any) => child.x > 0);

    if (leftDoor && rightDoor) {
      scene.tweens.add({
        targets: [leftDoor, rightDoor],
        x: (target: any) => target.x < 0 ? target.x - 30 : target.x + 30,
        duration: 600,
        ease: 'Power2.easeOut',
        onComplete: () => {
          door.setData('isOpening', false);
          door.setData('isOpen', true);
          if (callback) callback();
        }
      });
    } else {
      door.setData('isOpening', false);
      door.setData('isOpen', true);
      if (callback) callback();
    }
  } else {
    // Regular swing door - actually rotate the door panel
    if (doorPanel) {
      scene.tweens.add({
        targets: doorPanel,
        rotation: Math.PI / 2, // Rotate 90 degrees
        duration: 600,
        ease: 'Power2.easeOut',
        onComplete: () => {
          door.setData('isOpening', false);
          door.setData('isOpen', true);
          if (callback) callback();
        }
      });
    } else {
      // Fallback if no door panel reference
      door.setData('isOpening', false);
      door.setData('isOpen', true);
      if (callback) callback();
    }
  }
}

/**
 * Create dust particles when door opens
 */
function createDustParticles(scene: Phaser.Scene, x: number, y: number): void {
  // Create a simple particle texture
  const particleKey = 'dust_particle';
  const particleCanvas = scene.textures.createCanvas(particleKey, 8, 8);

  if (particleCanvas && particleCanvas.canvas) {
    const ctx = particleCanvas.canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = 'rgba(139, 119, 101, 0.5)';
      ctx.beginPath();
      ctx.arc(4, 4, 3, 0, Math.PI * 2);
      ctx.fill();
      particleCanvas.refresh();
    }
  }

  const particles = scene.add.particles(x, y, particleKey, {
    speed: { min: 20, max: 50 },
    angle: { min: 180, max: 360 },
    scale: { start: 0.5, end: 0 },
    alpha: { start: 0.3, end: 0 },
    lifespan: 800,
    quantity: 10,
    blendMode: 'ADD'
  });

  // Auto-destroy after particles finish
  scene.time.delayedCall(1000, () => {
    particles.destroy();
  });
}

/**
 * Simple wooden door for residential buildings - simplified with canvas texture
 */
function createSimpleDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number
): void {
  // Door colors
  const doorColor = 0x5D4037;
  const wallColor = 0x4E342E;
  const wallShadeColor = 0x3E2723;
  const thresholdColor = 0x8D6E63;
  const handleColor = 0xFFD700;

  const wallThickness = 12;
  const doorWidth = width;
  const doorHeight = height;

  // --- Building wall outline ---
  const wallGraphics = scene.add.graphics();
  wallGraphics.setDepth(20);

  // Left wall section
  wallGraphics.fillStyle(wallColor, 1);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, -doorHeight / 2, wallThickness, doorHeight);

  // Right wall section
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);

  // Top wall section
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2 - wallThickness, doorWidth, wallThickness);

  // Wall shading
  wallGraphics.fillStyle(wallShadeColor, 0.4);
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, doorHeight / 2, doorWidth + wallThickness * 2, wallThickness);

  doorContainer.add(wallGraphics);

  // --- Door panel with canvas texture ---
  const doorTextureKey = generateWoodTexture(scene, doorColor, doorWidth - wallThickness, doorHeight);
  const doorPanel = scene.add.image(0, 0, doorTextureKey);
  doorPanel.setOrigin(0.5, 0.5);
  doorPanel.setDepth(21);
  doorContainer.add(doorPanel);

  // Store door panel reference for animation
  doorContainer.setData('doorPanel', doorPanel);

  // --- Door handle ---
  const handleSize = 6;
  const handleX = doorWidth / 4;
  const handle = scene.add.rectangle(
    handleX,
    0,
    handleSize,
    handleSize * 2,
    handleColor
  );
  handle.setOrigin(0.5, 0.5);
  handle.setDepth(22);
  doorContainer.add(handle);

  // --- Door threshold ---
  const thresholdHeight = 8;
  const threshold = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight / 2,
    doorWidth - wallThickness * 2,
    thresholdHeight,
    thresholdColor
  );
  threshold.setOrigin(0.5, 0.5);
  threshold.setDepth(20);
  doorContainer.add(threshold);

  // --- Entry indicator ---
  const entryArrow = scene.add.graphics();
  entryArrow.fillStyle(0x4CAF50, 0.8);
  entryArrow.setDepth(23);
  entryArrow.beginPath();
  entryArrow.moveTo(0, -doorHeight / 2 - 20);
  entryArrow.lineTo(-10, -doorHeight / 2 - 35);
  entryArrow.lineTo(10, -doorHeight / 2 - 35);
  entryArrow.closePath();
  entryArrow.fillPath();
  doorContainer.add(entryArrow);

  scene.tweens.add({
    targets: entryArrow,
    alpha: 0.4,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Door shadow ---
  const doorShadow = scene.add.graphics();
  doorShadow.fillStyle(0x000000, 0.15);
  doorShadow.fillRect(
    -doorWidth / 2 + 3,
    -doorHeight / 2 + 3,
    doorWidth - wallThickness,
    doorHeight
  );
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Bank door - sturdy, metallic with security features - redesigned for top-down view
 */
function createBankDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number
): void {
  // Door colors
  const doorColor = 0x424242;
  const wallColor = 0x37474F;
  const wallShadeColor = 0x263238;
  const thresholdColor = 0x616161;
  const handleColor = 0xC0C0C0;

  const wallThickness = 15;
  const doorWidth = width;
  const doorHeight = height;

  // --- Building wall outline ---
  const wallGraphics = scene.add.graphics();
  wallGraphics.setDepth(20);

  // Left wall section
  wallGraphics.fillStyle(wallColor, 1);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, -doorHeight / 2, wallThickness, doorHeight);

  // Right wall section
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);

  // Top wall section
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2 - wallThickness, doorWidth, wallThickness);

  // Wall shading
  wallGraphics.fillStyle(wallShadeColor, 0.4);
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, doorHeight / 2, doorWidth + wallThickness * 2, wallThickness);

  doorContainer.add(wallGraphics);

  // --- Door panel with canvas texture ---
  const doorTextureKey = generateMetalTexture(scene, doorColor, doorWidth - wallThickness, doorHeight);
  const doorPanel = scene.add.image(0, 0, doorTextureKey);
  doorPanel.setOrigin(0.5, 0.5);
  doorPanel.setDepth(21);
  doorContainer.add(doorPanel);

  // Store door panel reference for animation
  doorContainer.setData('doorPanel', doorPanel);

  // --- Security bars ---
  const barThickness = 6;
  for (let i = -2; i <= 2; i++) {
    const barY = i * (doorHeight / 6);
    const bar = scene.add.rectangle(
      0,
      barY,
      doorWidth - wallThickness - 10,
      barThickness,
      0x757575
    );
    bar.setOrigin(0.5, 0.5);
    bar.setDepth(22);
    doorContainer.add(bar);
  }

  // --- Door handle ---
  const handleSize = 10;
  const handleX = doorWidth / 4;
  const handle = scene.add.rectangle(
    handleX,
    0,
    handleSize,
    handleSize * 2,
    handleColor
  );
  handle.setOrigin(0.5, 0.5);
  handle.setDepth(23);
  doorContainer.add(handle);

  // --- Door threshold ---
  const thresholdHeight = 10;
  const threshold = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight / 2,
    doorWidth - wallThickness * 2,
    thresholdHeight,
    thresholdColor
  );
  threshold.setOrigin(0.5, 0.5);
  threshold.setDepth(20);
  doorContainer.add(threshold);

  // --- Entry indicator ---
  const entryArrow = scene.add.graphics();
  entryArrow.fillStyle(0x4CAF50, 0.8);
  entryArrow.setDepth(24);
  entryArrow.beginPath();
  entryArrow.moveTo(0, -doorHeight / 2 - 20);
  entryArrow.lineTo(-10, -doorHeight / 2 - 35);
  entryArrow.lineTo(10, -doorHeight / 2 - 35);
  entryArrow.closePath();
  entryArrow.fillPath();
  doorContainer.add(entryArrow);

  scene.tweens.add({
    targets: entryArrow,
    alpha: 0.4,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Door shadow ---
  const doorShadow = scene.add.graphics();
  doorShadow.fillStyle(0x000000, 0.2);
  doorShadow.fillRect(
    -doorWidth / 2 + 4,
    -doorHeight / 2 + 4,
    doorWidth - wallThickness,
    doorHeight
  );
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Skyscraper door - large, modern, glass and steel - redesigned for top-down view
 */
function createSkyscraperDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number
): void {
  // Door colors
  const doorColor = 0x90A4AE;
  const wallColor = 0x546E7A;
  const wallShadeColor = 0x37474F;
  const glassColor = 0xB0BEC5;
  const accentColor = 0x263238;
  const thresholdColor = 0x78909C;

  const wallThickness = 12;
  const trimThickness = 4;
  const doorWidth = width;
  const doorHeight = height;

  // --- Building wall outline ---
  const wallGraphics = scene.add.graphics();
  wallGraphics.setDepth(20);

  // Left wall section
  wallGraphics.fillStyle(wallColor, 1);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, -doorHeight / 2, wallThickness, doorHeight);

  // Right wall section
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);

  // Top wall section
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2 - wallThickness, doorWidth, wallThickness);

  // Wall shading
  wallGraphics.fillStyle(wallShadeColor, 0.4);
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, doorHeight / 2, doorWidth + wallThickness * 2, wallThickness);

  // Door jamb/trim
  const trimColor = wallShadeColor;
  wallGraphics.fillStyle(trimColor, 1);
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2, trimThickness, doorHeight);
  wallGraphics.fillRect(doorWidth / 2 - trimThickness, -doorHeight / 2, trimThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2, doorWidth, trimThickness);

  doorContainer.add(wallGraphics);

  // --- Door panel (offset) ---
  const doorOffset = doorWidth / 6;
  const doorTextureKey = generateMetalTexture(scene, doorColor, doorWidth - wallThickness, doorHeight);
  const doorPanel = scene.add.image(doorOffset, 0, doorTextureKey);
  doorPanel.setOrigin(0.5, 0.5);
  doorPanel.setDepth(21);
  doorContainer.add(doorPanel);

  // Door shading
  const doorShading = scene.add.graphics();
  doorShading.fillStyle(0x000000, 0.12);
  doorShading.fillRect(
    doorOffset + (doorWidth - wallThickness) / 2,
    -doorHeight / 2,
    (doorWidth - wallThickness) / 2,
    doorHeight
  );
  doorShading.setDepth(22);
  doorContainer.add(doorShading);

  // --- Door hinges ---
  const hingeSize = 9;
  const hingeColor = 0x37474F;
  const hinge1 = scene.add.circle(
    -doorWidth / 2 + wallThickness / 2,
    -doorHeight / 2 + 25,
    hingeSize / 2,
    hingeColor
  );
  hinge1.setDepth(23);
  doorContainer.add(hinge1);

  const hinge2 = scene.add.circle(
    -doorWidth / 2 + wallThickness / 2,
    doorHeight / 2 - 25,
    hingeSize / 2,
    hingeColor
  );
  hinge2.setDepth(23);
  doorContainer.add(hinge2);

  // --- Glass panel ---
  const glassMargin = 15;
  const glassPanel = scene.add.rectangle(
    doorOffset,
    0,
    doorWidth - wallThickness - glassMargin * 2,
    doorHeight - glassMargin * 2,
    glassColor,
    0.7
  );
  glassPanel.setOrigin(0.5, 0.5);
  glassPanel.setDepth(22);
  doorContainer.add(glassPanel);

  // Glass reflection
  const glassReflection = scene.add.graphics();
  glassReflection.lineStyle(2, 0xFFFFFF, 0.2);
  glassReflection.setDepth(23);
  glassReflection.beginPath();
  glassReflection.moveTo(-doorWidth / 4, -height / 3);
  glassReflection.lineTo(-doorWidth / 4, height / 3);
  glassReflection.strokePath();
  doorContainer.add(glassReflection);

  // --- Door swing arc ---
  const swingArc = scene.add.graphics();
  swingArc.lineStyle(2, 0xFFFFFF, 0.3);
  swingArc.setDepth(22);
  const arcRadius = doorWidth / 2;
  swingArc.beginPath();
  swingArc.arc(0, 0, arcRadius, -Math.PI / 2, 0, false);
  swingArc.strokePath();
  doorContainer.add(swingArc);

  // --- Door threshold ---
  const thresholdHeight = 10;
  const thresholdDepth = 6;
  const thresholdWidth = doorWidth - wallThickness * 2;

  // Main threshold surface
  const threshold = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight / 2,
    thresholdWidth,
    thresholdHeight,
    thresholdColor
  );
  threshold.setOrigin(0.5, 0.5);
  threshold.setDepth(20);
  doorContainer.add(threshold);

  // Threshold front face (shows 3D depth)
  const thresholdFront = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight + thresholdDepth / 2,
    thresholdWidth,
    thresholdDepth,
    Phaser.Display.Color.ValueToColor(thresholdColor).darken(20).color
  );
  thresholdFront.setOrigin(0.5, 0.5);
  thresholdFront.setDepth(21);
  doorContainer.add(thresholdFront);

  // Threshold shadow
  const thresholdShade = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight + thresholdDepth + 2,
    thresholdWidth,
    3,
    0x000000,
    0.3
  );
  thresholdShade.setOrigin(0.5, 0.5);
  thresholdShade.setDepth(22);
  doorContainer.add(thresholdShade);

  // --- Vertical metal dividers ---
  const dividerThickness = 4;
  const divider1 = scene.add.rectangle(
    doorOffset - doorWidth / 4,
    0,
    dividerThickness,
    doorHeight - glassMargin * 2,
    accentColor
  );
  divider1.setOrigin(0.5, 0.5);
  divider1.setDepth(22);
  doorContainer.add(divider1);

  const divider2 = scene.add.rectangle(
    doorOffset + doorWidth / 4,
    0,
    dividerThickness,
    doorHeight - glassMargin * 2,
    accentColor
  );
  divider2.setOrigin(0.5, 0.5);
  divider2.setDepth(22);
  doorContainer.add(divider2);

  // --- Modern handle ---
  const handleHeight = height / 3;
  const handleWidth = 6;
  const handleX = doorOffset - doorWidth / 5;
  const handle = scene.add.rectangle(
    handleX,
    0,
    handleWidth,
    handleHeight,
    accentColor
  );
  handle.setOrigin(0.5, 0.5);
  handle.setDepth(23);
  doorContainer.add(handle);

  // --- LED indicator ---
  const ledSize = 5;
  const led = scene.add.circle(
    -doorWidth / 2 + 15,
    -doorHeight / 2 + 15,
    ledSize,
    0x4CAF50
  );
  led.setDepth(23);
  doorContainer.add(led);

  scene.tweens.add({
    targets: led,
    alpha: 0.6,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Entry indicator ---
  const entryArrow = scene.add.graphics();
  entryArrow.fillStyle(0x4CAF50, 0.8);
  entryArrow.setDepth(24);
  entryArrow.beginPath();
  entryArrow.moveTo(0, -doorHeight / 2 - 20);
  entryArrow.lineTo(-10, -doorHeight / 2 - 35);
  entryArrow.lineTo(10, -doorHeight / 2 - 35);
  entryArrow.closePath();
  entryArrow.fillPath();
  doorContainer.add(entryArrow);

  scene.tweens.add({
    targets: entryArrow,
    alpha: 0.4,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Door shadow ---
  const doorShadow = scene.add.graphics();
  doorShadow.fillStyle(0x000000, 0.2);
  doorShadow.fillRect(
    doorOffset - (doorWidth - wallThickness) / 2 + 3,
    -doorHeight / 2 + 3,
    doorWidth - wallThickness,
    doorHeight
  );
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Automatic sliding door - modern with opening animation - redesigned for top-down view
 */
function createAutomaticDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number,
  animationSpeed: number
): void {
  // Door colors
  const doorColor = 0x78909C;
  const wallColor = 0x455A64;
  const wallShadeColor = 0x37474F;
  const glassColor = 0xCFD8DC;
  const thresholdColor = 0x607D8B;

  const wallThickness = 10;
  const trimThickness = 4;
  const doorWidth = width;
  const doorHeight = height;

  // --- Building wall outline ---
  const wallGraphics = scene.add.graphics();
  wallGraphics.setDepth(20);

  // Left wall section
  wallGraphics.fillStyle(wallColor, 1);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, -doorHeight / 2, wallThickness, doorHeight);

  // Right wall section
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);

  // Top wall section
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2 - wallThickness, doorWidth, wallThickness);

  // Wall shading
  wallGraphics.fillStyle(wallShadeColor, 0.4);
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, doorHeight / 2, doorWidth + wallThickness * 2, wallThickness);

  // Door jamb/trim
  const trimColor = wallShadeColor;
  wallGraphics.fillStyle(trimColor, 1);
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2, trimThickness, doorHeight);
  wallGraphics.fillRect(doorWidth / 2 - trimThickness, -doorHeight / 2, trimThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2, doorWidth, trimThickness);

  doorContainer.add(wallGraphics);

  // --- Left door panel (sliding) ---
  const leftDoorTextureKey = generateMetalTexture(scene, doorColor, doorWidth / 2 - 5, doorHeight);
  const leftDoor = scene.add.image(-doorWidth / 4, 0, leftDoorTextureKey);
  leftDoor.setOrigin(0.5, 0.5);
  leftDoor.setDepth(21);
  doorContainer.add(leftDoor);

  // Left door shading
  const leftShading = scene.add.graphics();
  leftShading.fillStyle(0x000000, 0.1);
  leftShading.fillRect(
    -doorWidth / 4 + (doorWidth / 2 - 5) / 2,
    -doorHeight / 2,
    (doorWidth / 2 - 5) / 2,
    doorHeight
  );
  leftShading.setDepth(22);
  doorContainer.add(leftShading);

  // --- Right door panel (sliding) ---
  const rightDoorTextureKey = generateMetalTexture(scene, doorColor, doorWidth / 2 - 5, doorHeight);
  const rightDoor = scene.add.image(doorWidth / 4, 0, rightDoorTextureKey);
  rightDoor.setOrigin(0.5, 0.5);
  rightDoor.setDepth(21);
  doorContainer.add(rightDoor);

  // Right door shading
  const rightShading = scene.add.graphics();
  rightShading.fillStyle(0x000000, 0.1);
  rightShading.fillRect(
    doorWidth / 4 - (doorWidth / 2 - 5) / 2,
    -doorHeight / 2,
    (doorWidth / 2 - 5) / 2,
    doorHeight
  );
  rightShading.setDepth(22);
  doorContainer.add(rightShading);

  // --- Glass panels ---
  const glassMargin = 8;
  const leftGlass = scene.add.rectangle(
    -doorWidth / 4,
    0,
    doorWidth / 2 - 5 - glassMargin * 2,
    doorHeight - glassMargin * 2,
    glassColor,
    0.6
  );
  leftGlass.setOrigin(0.5, 0.5);
  leftGlass.setDepth(22);
  doorContainer.add(leftGlass);

  const rightGlass = scene.add.rectangle(
    doorWidth / 4,
    0,
    doorWidth / 2 - 5 - glassMargin * 2,
    doorHeight - glassMargin * 2,
    glassColor,
    0.6
  );
  rightGlass.setOrigin(0.5, 0.5);
  rightGlass.setDepth(22);
  doorContainer.add(rightGlass);

  // --- Door threshold ---
  const thresholdHeight = 8;
  const threshold = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight / 2,
    doorWidth - wallThickness * 2,
    thresholdHeight,
    thresholdColor
  );
  threshold.setOrigin(0.5, 0.5);
  threshold.setDepth(20);
  doorContainer.add(threshold);

  // Threshold shading
  const thresholdShade = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight / 2 + 2,
    doorWidth - wallThickness * 2,
    thresholdHeight - 2,
    0x000000,
    0.2
  );
  thresholdShade.setOrigin(0.5, 0.5);
  thresholdShade.setDepth(21);
  doorContainer.add(thresholdShade);

  // --- Sensor indicator light ---
  const sensorSize = 5;
  const sensor = scene.add.circle(
    0,
    -doorHeight / 2 + 12,
    sensorSize,
    0xFF5722
  );
  sensor.setDepth(23);
  doorContainer.add(sensor);

  // Sensor glow animation
  const animDuration = 2000 / animationSpeed;
  scene.tweens.add({
    targets: sensor,
    alpha: 0.4,
    duration: animDuration,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Entry indicator ---
  const entryArrow = scene.add.graphics();
  entryArrow.fillStyle(0x4CAF50, 0.8);
  entryArrow.setDepth(24);
  entryArrow.beginPath();
  entryArrow.moveTo(0, -doorHeight / 2 - 20);
  entryArrow.lineTo(-10, -doorHeight / 2 - 35);
  entryArrow.lineTo(10, -doorHeight / 2 - 35);
  entryArrow.closePath();
  entryArrow.fillPath();
  doorContainer.add(entryArrow);

  scene.tweens.add({
    targets: entryArrow,
    alpha: 0.4,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Door shadow ---
  const doorShadow = scene.add.graphics();
  doorShadow.fillStyle(0x000000, 0.15);
  doorShadow.fillRect(
    -doorWidth / 2 - wallThickness + 2,
    -doorHeight / 2 + 2,
    doorWidth + wallThickness * 2,
    doorHeight
  );
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Revolving door - circular with rotating animation - redesigned for top-down view
 */
function createRevolvingDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number,
  animationSpeed: number
): void {
  // Door colors
  const doorColor = 0x607D8B;
  const wallColor = 0x37474F;
  const wallShadeColor = 0x263238;
  const glassColor = 0xB0BEC5;
  const thresholdColor = 0x546E7A;

  const wallThickness = 12;
  const trimThickness = 4;
  const doorWidth = width;
  const doorHeight = height;

  // --- Building wall outline ---
  const wallGraphics = scene.add.graphics();
  wallGraphics.setDepth(20);

  // Left wall section
  wallGraphics.fillStyle(wallColor, 1);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, -doorHeight / 2, wallThickness, doorHeight);

  // Right wall section
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);

  // Top wall section
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2 - wallThickness, doorWidth, wallThickness);

  // Wall shading
  wallGraphics.fillStyle(wallShadeColor, 0.4);
  wallGraphics.fillRect(doorWidth / 2, -doorHeight / 2, wallThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2 - wallThickness, doorHeight / 2, doorWidth + wallThickness * 2, wallThickness);

  // Door jamb/trim
  const trimColor = wallShadeColor;
  wallGraphics.fillStyle(trimColor, 1);
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2, trimThickness, doorHeight);
  wallGraphics.fillRect(doorWidth / 2 - trimThickness, -doorHeight / 2, trimThickness, doorHeight);
  wallGraphics.fillRect(-doorWidth / 2, -doorHeight / 2, doorWidth, trimThickness);

  doorContainer.add(wallGraphics);

  // --- Central hub ---
  const hubRadius = 18;
  const hub = scene.add.circle(
    0,
    0,
    hubRadius,
    wallColor
  );
  hub.setDepth(22);
  doorContainer.add(hub);

  // Hub shading
  const hubShade = scene.add.circle(
    2,
    2,
    hubRadius,
    0x000000,
    0.2
  );
  hubShade.setDepth(21);
  doorContainer.add(hubShade);

  // --- Rotating door wings (4 wings) ---
  const wingWidth = doorWidth / 2 - 25;
  const wingHeight = doorHeight - 30;
  const wings: Phaser.GameObjects.Image[] = [];

  for (let i = 0; i < 4; i++) {
    const wingTextureKey = generateMetalTexture(scene, doorColor, wingWidth, wingHeight);
    const wing = scene.add.image(wingWidth / 2, 0, wingTextureKey);
    wing.setOrigin(0.5, 0.5);
    wing.setDepth(21);
    wing.setRotation((Math.PI / 2) * i);
    doorContainer.add(wing);
    wings.push(wing);

    // Wing shading (calculate rotated coordinates manually)
    const wingShading = scene.add.graphics();
    wingShading.fillStyle(0x000000, 0.1);
    const angle = (Math.PI / 2) * i;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    // Calculate rotated rectangle corners
    const x1 = wingWidth / 2;
    const y1 = -wingHeight / 2;
    const x2 = wingWidth;
    const y2 = -wingHeight / 2;
    const x3 = wingWidth;
    const y3 = wingHeight / 2;
    const x4 = wingWidth / 2;
    const y4 = wingHeight / 2;

    // Rotate and translate points
    const rx1 = x1 * cos - y1 * sin;
    const ry1 = x1 * sin + y1 * cos;
    const rx2 = x2 * cos - y2 * sin;
    const ry2 = x2 * sin + y2 * cos;
    const rx3 = x3 * cos - y3 * sin;
    const ry3 = x3 * sin + y3 * cos;
    const rx4 = x4 * cos - y4 * sin;
    const ry4 = x4 * sin + y4 * cos;

    wingShading.beginPath();
    wingShading.moveTo(rx1, ry1);
    wingShading.lineTo(rx2, ry2);
    wingShading.lineTo(rx3, ry3);
    wingShading.lineTo(rx4, ry4);
    wingShading.closePath();
    wingShading.fillPath();
    wingShading.setDepth(22);
    doorContainer.add(wingShading);

    // Glass panel on wing
    const glassMargin = 8;
    const wingGlass = scene.add.rectangle(
      wingWidth / 2,
      0,
      wingWidth - glassMargin * 2,
      wingHeight - glassMargin * 2,
      glassColor,
      0.5
    );
    wingGlass.setOrigin(0.5, 0.5);
    wingGlass.setDepth(22);
    wingGlass.setRotation((Math.PI / 2) * i);
    doorContainer.add(wingGlass);
  }

  // --- Door threshold ---
  const thresholdHeight = 10;
  const thresholdDepth = 6;
  const thresholdWidth = doorWidth - wallThickness * 2;

  // Main threshold surface
  const threshold = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight / 2,
    thresholdWidth,
    thresholdHeight,
    thresholdColor
  );
  threshold.setOrigin(0.5, 0.5);
  threshold.setDepth(20);
  doorContainer.add(threshold);

  // Threshold front face (shows 3D depth)
  const thresholdFront = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight + thresholdDepth / 2,
    thresholdWidth,
    thresholdDepth,
    Phaser.Display.Color.ValueToColor(thresholdColor).darken(20).color
  );
  thresholdFront.setOrigin(0.5, 0.5);
  thresholdFront.setDepth(21);
  doorContainer.add(thresholdFront);

  // Threshold shadow
  const thresholdShade = scene.add.rectangle(
    0,
    doorHeight / 2 + thresholdHeight + thresholdDepth + 2,
    thresholdWidth,
    3,
    0x000000,
    0.3
  );
  thresholdShade.setOrigin(0.5, 0.5);
  thresholdShade.setDepth(22);
  doorContainer.add(thresholdShade);

  // --- Entry indicator ---
  const entryArrow = scene.add.graphics();
  entryArrow.fillStyle(0x4CAF50, 0.8);
  entryArrow.setDepth(24);
  entryArrow.beginPath();
  entryArrow.moveTo(0, -doorHeight / 2 - 20);
  entryArrow.lineTo(-10, -doorHeight / 2 - 35);
  entryArrow.lineTo(10, -doorHeight / 2 - 35);
  entryArrow.closePath();
  entryArrow.fillPath();
  doorContainer.add(entryArrow);

  scene.tweens.add({
    targets: entryArrow,
    alpha: 0.4,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // --- Door shadow ---
  const doorShadow = scene.add.graphics();
  doorShadow.fillStyle(0x000000, 0.2);
  doorShadow.fillRect(
    -doorWidth / 2 - wallThickness + 3,
    -doorHeight / 2 + 3,
    doorWidth + wallThickness * 2,
    doorHeight
  );
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);

  // --- Rotation animation ---
  const rotationDuration = 8000 / animationSpeed;
  scene.tweens.add({
    targets: doorContainer,
    rotation: Math.PI * 2,
    duration: rotationDuration,
    repeat: -1,
    ease: 'Linear'
  });
}

/**
 * Checks if passport collides with door and triggers action
 */
export function checkDoorCollision(
  passport: Phaser.GameObjects.Container,
  door: Phaser.GameObjects.Container,
  scene: Phaser.Scene,
  onEnterScene: (sceneName: string, doorPosition?: { x: number; y: number }, isShop?: boolean, shopId?: string) => void
): boolean {
  const passportBounds = passport.getBounds();
  const doorBounds = door.getBounds();

  // Check intersection
  const isColliding = Phaser.Geom.Intersects.RectangleToRectangle(
    passportBounds,
    doorBounds
  );

  if (isColliding) {
    const hasPlayedSound = door.getData('hasPlayedSound');
    const soundKey = door.getData('soundKey');
    const isOpen = door.getData('isOpen');

    // Play sound if not already played (only if audio is enabled)
    if (!hasPlayedSound && soundKey && !scene.sound.mute) {
      try {
        scene.sound.play(soundKey, { volume: 0.5 });
        door.setData('hasPlayedSound', true);

        // Reset sound flag after a delay (sound plays asynchronously)
        setTimeout(() => {
          door.setData('hasPlayedSound', false);
        }, 1000);
      } catch (error) {
        // Sound playback failed (e.g., interrupted), continue without sound
        console.log('Sound playback skipped:', error);
        // Still set the flag to prevent retrying
        door.setData('hasPlayedSound', true);
        setTimeout(() => {
          door.setData('hasPlayedSound', false);
        }, 1000);
      }
    }

    // Animate door opening if not already open
    if (!isOpen) {
      animateDoorOpen(door, scene, () => {
        // After door opens, trigger scene entry
        const sceneName = door.getData('sceneName');
        const isShop = door.getData('isShop');
        const shopId = door.getData('shopId');
        if (sceneName) {
          onEnterScene(sceneName, { x: door.x, y: door.y }, isShop, shopId);
        }
      });
    } else {
      // Door already open, trigger scene entry immediately
      const sceneName = door.getData('sceneName');
      const isShop = door.getData('isShop');
      const shopId = door.getData('shopId');
      if (sceneName) {
        onEnterScene(sceneName, { x: door.x, y: door.y }, isShop, shopId);
      }
    }

    return true;
  }

  // Reset sound flag when not colliding
  door.setData('hasPlayedSound', false);

  return false;
}

/**
 * Get all doors in a container
 */
export function getDoorsInContainer(
  container: Phaser.GameObjects.Container
): Phaser.GameObjects.Container[] {
  const doors: Phaser.GameObjects.Container[] = [];

  container.list.forEach((child) => {
    if (child instanceof Phaser.GameObjects.Container) {
      const isDoor = child.getData('isDoor');
      if (isDoor) {
        doors.push(child);
      }
    }
  });

  return doors;
}
