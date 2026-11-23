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

  return doorContainer;
}

/**
 * Simple wooden door for residential buildings
 */
function createSimpleDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number
): void {
  // Door colors
  const doorColor = 0x5D4037;
  const doorFrameColor = 0x3E2723;
  const doorLightColor = 0x8D6E63;
  const handleColor = 0xFFD700;

  // Door frame (outer)
  const frameThickness = 10;
  const doorFrame = scene.add.rectangle(
    0,
    0,
    width + frameThickness * 2,
    height + frameThickness * 2,
    doorFrameColor
  );
  doorFrame.setOrigin(0.5, 0.5);
  doorFrame.setDepth(20);
  doorContainer.add(doorFrame);

  // Main door panel
  const doorPanel = scene.add.rectangle(
    0,
    0,
    width,
    height,
    doorColor
  );
  doorPanel.setOrigin(0.5, 0.5);
  doorPanel.setDepth(21);
  doorContainer.add(doorPanel);

  // Add wood grain texture to door
  const doorGrain = scene.add.graphics();
  doorGrain.lineStyle(1, doorLightColor, 0.15);
  doorGrain.setDepth(22);
  const grainSpacing = 8;
  for (let y = -height / 2 + 10; y < height / 2 - 10; y += grainSpacing) {
    doorGrain.beginPath();
    doorGrain.moveTo(-width / 2 + 10, y);
    doorGrain.lineTo(width / 2 - 10, y);
    doorGrain.strokePath();
  }
  doorContainer.add(doorGrain);

  // Door inner frame (panels)
  const innerFrameThickness = 4;
  const panelMargin = 15;

  // Top panel frame
  const topPanelFrame = scene.add.rectangle(
    0,
    -height / 4,
    width - panelMargin * 2,
    innerFrameThickness,
    doorLightColor
  );
  topPanelFrame.setOrigin(0.5, 0.5);
  topPanelFrame.setDepth(22);
  doorContainer.add(topPanelFrame);

  // Bottom panel frame
  const bottomPanelFrame = scene.add.rectangle(
    0,
    height / 4,
    width - panelMargin * 2,
    innerFrameThickness,
    doorLightColor
  );
  bottomPanelFrame.setOrigin(0.5, 0.5);
  bottomPanelFrame.setDepth(22);
  doorContainer.add(bottomPanelFrame);

  // Vertical panel divider
  const verticalDivider = scene.add.rectangle(
    0,
    0,
    innerFrameThickness,
    height - panelMargin * 2,
    doorLightColor
  );
  verticalDivider.setOrigin(0.5, 0.5);
  verticalDivider.setDepth(22);
  doorContainer.add(verticalDivider);

  // Door handle
  const handleSize = 8;
  const handleX = width / 2 - 20;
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

  // Handle glow effect
  const handleGlow = scene.add.rectangle(
    handleX,
    0,
    handleSize + 4,
    handleSize * 2 + 4,
    handleColor,
    0.3
  );
  handleGlow.setOrigin(0.5, 0.5);
  handleGlow.setDepth(22);
  doorContainer.add(handleGlow);

  // Add subtle animation to handle glow
  scene.tweens.add({
    targets: handleGlow,
    alpha: 0.5,
    duration: 1500,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Add door shadow for depth
  const doorShadow = scene.add.rectangle(
    3,
    3,
    width + frameThickness * 2,
    height + frameThickness * 2,
    0x000000,
    0.2
  );
  doorShadow.setOrigin(0.5, 0.5);
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);

  // Add subtle door movement animation (slight breathing effect)
  scene.tweens.add({
    targets: doorContainer,
    scaleX: 1.02,
    duration: 2000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });
}

/**
 * Bank door - sturdy, metallic with security features
 */
function createBankDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number
): void {
  // Door colors
  const doorColor = 0x424242;
  const doorFrameColor = 0x212121;
  const doorLightColor = 0x757575;
  const handleColor = 0xC0C0C0;

  // Door frame (outer) - thicker for security
  const frameThickness = 15;
  const doorFrame = scene.add.rectangle(
    0,
    0,
    width + frameThickness * 2,
    height + frameThickness * 2,
    doorFrameColor
  );
  doorFrame.setOrigin(0.5, 0.5);
  doorFrame.setDepth(20);
  doorContainer.add(doorFrame);

  // Main door panel
  const doorPanel = scene.add.rectangle(
    0,
    0,
    width,
    height,
    doorColor
  );
  doorPanel.setOrigin(0.5, 0.5);
  doorPanel.setDepth(21);
  doorContainer.add(doorPanel);

  // Add metallic texture lines
  const doorTexture = scene.add.graphics();
  doorTexture.lineStyle(2, doorLightColor, 0.3);
  doorTexture.setDepth(22);
  const textureSpacing = 12;
  for (let y = -height / 2 + 15; y < height / 2 - 15; y += textureSpacing) {
    doorTexture.beginPath();
    doorTexture.moveTo(-width / 2 + 15, y);
    doorTexture.lineTo(width / 2 - 15, y);
    doorTexture.strokePath();
  }
  doorContainer.add(doorTexture);

  // Security bars (horizontal)
  const barThickness = 6;
  for (let i = -2; i <= 2; i++) {
    const barY = i * (height / 6);
    const bar = scene.add.rectangle(
      0,
      barY,
      width - 20,
      barThickness,
      doorLightColor
    );
    bar.setOrigin(0.5, 0.5);
    bar.setDepth(22);
    doorContainer.add(bar);
  }

  // Heavy metal handle
  const handleSize = 12;
  const handleX = width / 2 - 25;
  const handle = scene.add.rectangle(
    handleX,
    0,
    handleSize,
    handleSize * 2.5,
    handleColor
  );
  handle.setOrigin(0.5, 0.5);
  handle.setDepth(23);
  doorContainer.add(handle);

  // Handle glow (steady, not pulsing)
  const handleGlow = scene.add.rectangle(
    handleX,
    0,
    handleSize + 6,
    handleSize * 2.5 + 6,
    handleColor,
    0.4
  );
  handleGlow.setOrigin(0.5, 0.5);
  handleGlow.setDepth(22);
  doorContainer.add(handleGlow);

  // Add door shadow
  const doorShadow = scene.add.rectangle(
    4,
    4,
    width + frameThickness * 2,
    height + frameThickness * 2,
    0x000000,
    0.3
  );
  doorShadow.setOrigin(0.5, 0.5);
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Skyscraper door - large, modern, glass and steel
 */
function createSkyscraperDoor(
  scene: Phaser.Scene,
  doorContainer: Phaser.GameObjects.Container,
  width: number,
  height: number
): void {
  // Door colors
  const doorColor = 0x90A4AE;
  const doorFrameColor = 0x546E7A;
  const glassColor = 0xB0BEC5;
  const accentColor = 0x263238;

  // Door frame (outer) - sleek and modern
  const frameThickness = 8;
  const doorFrame = scene.add.rectangle(
    0,
    0,
    width + frameThickness * 2,
    height + frameThickness * 2,
    doorFrameColor
  );
  doorFrame.setOrigin(0.5, 0.5);
  doorFrame.setDepth(20);
  doorContainer.add(doorFrame);

  // Main door panel
  const doorPanel = scene.add.rectangle(
    0,
    0,
    width,
    height,
    doorColor
  );
  doorPanel.setOrigin(0.5, 0.5);
  doorPanel.setDepth(21);
  doorContainer.add(doorPanel);

  // Glass panel (center)
  const glassMargin = 20;
  const glassPanel = scene.add.rectangle(
    0,
    0,
    width - glassMargin * 2,
    height - glassMargin * 2,
    glassColor,
    0.7
  );
  glassPanel.setOrigin(0.5, 0.5);
  glassPanel.setDepth(22);
  doorContainer.add(glassPanel);

  // Glass reflection lines
  const glassReflection = scene.add.graphics();
  glassReflection.lineStyle(3, 0xFFFFFF, 0.3);
  glassReflection.setDepth(23);
  glassReflection.beginPath();
  glassReflection.moveTo(-width / 4, -height / 3);
  glassReflection.lineTo(-width / 4, height / 3);
  glassReflection.strokePath();
  doorContainer.add(glassReflection);

  // Vertical metal dividers
  const dividerThickness = 4;
  const divider1 = scene.add.rectangle(
    -width / 4,
    0,
    dividerThickness,
    height - glassMargin * 2,
    accentColor
  );
  divider1.setOrigin(0.5, 0.5);
  divider1.setDepth(22);
  doorContainer.add(divider1);

  const divider2 = scene.add.rectangle(
    width / 4,
    0,
    dividerThickness,
    height - glassMargin * 2,
    accentColor
  );
  divider2.setOrigin(0.5, 0.5);
  divider2.setDepth(22);
  doorContainer.add(divider2);

  // Modern handle (bar style)
  const handleHeight = height / 3;
  const handleWidth = 8;
  const handleX = width / 2 - 15;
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

  // LED indicator light
  const ledSize = 6;
  const led = scene.add.circle(
    -width / 2 + 20,
    -height / 2 + 20,
    ledSize,
    0x4CAF50
  );
  led.setDepth(23);
  doorContainer.add(led);

  // LED glow animation
  scene.tweens.add({
    targets: led,
    alpha: 0.6,
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Add door shadow
  const doorShadow = scene.add.rectangle(
    3,
    3,
    width + frameThickness * 2,
    height + frameThickness * 2,
    0x000000,
    0.25
  );
  doorShadow.setOrigin(0.5, 0.5);
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Automatic sliding door - modern with opening animation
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
  const doorFrameColor = 0x455A64;
  const glassColor = 0xCFD8DC;

  // Door frame (outer)
  const frameThickness = 6;
  const doorFrame = scene.add.rectangle(
    0,
    0,
    width + frameThickness * 2,
    height + frameThickness * 2,
    doorFrameColor
  );
  doorFrame.setOrigin(0.5, 0.5);
  doorFrame.setDepth(20);
  doorContainer.add(doorFrame);

  // Left door panel
  const leftDoor = scene.add.rectangle(
    -width / 4,
    0,
    width / 2 - 5,
    height,
    doorColor
  );
  leftDoor.setOrigin(0.5, 0.5);
  leftDoor.setDepth(21);
  doorContainer.add(leftDoor);

  // Right door panel
  const rightDoor = scene.add.rectangle(
    width / 4,
    0,
    width / 2 - 5,
    height,
    doorColor
  );
  rightDoor.setOrigin(0.5, 0.5);
  rightDoor.setDepth(21);
  doorContainer.add(rightDoor);

  // Glass panels
  const glassMargin = 10;
  const leftGlass = scene.add.rectangle(
    -width / 4,
    0,
    width / 2 - 5 - glassMargin * 2,
    height - glassMargin * 2,
    glassColor,
    0.6
  );
  leftGlass.setOrigin(0.5, 0.5);
  leftGlass.setDepth(22);
  doorContainer.add(leftGlass);

  const rightGlass = scene.add.rectangle(
    width / 4,
    0,
    width / 2 - 5 - glassMargin * 2,
    height - glassMargin * 2,
    glassColor,
    0.6
  );
  rightGlass.setOrigin(0.5, 0.5);
  rightGlass.setDepth(22);
  doorContainer.add(rightGlass);

  // Sensor indicator light
  const sensorSize = 5;
  const sensor = scene.add.circle(
    0,
    -height / 2 + 15,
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

  // Add door shadow
  const doorShadow = scene.add.rectangle(
    2,
    2,
    width + frameThickness * 2,
    height + frameThickness * 2,
    0x000000,
    0.2
  );
  doorShadow.setOrigin(0.5, 0.5);
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
}

/**
 * Revolving door - circular with rotating animation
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
  const doorFrameColor = 0x37474F;
  const glassColor = 0xB0BEC5;

  // Door frame (outer)
  const frameThickness = 10;
  const doorFrame = scene.add.rectangle(
    0,
    0,
    width + frameThickness * 2,
    height + frameThickness * 2,
    doorFrameColor
  );
  doorFrame.setOrigin(0.5, 0.5);
  doorFrame.setDepth(20);
  doorContainer.add(doorFrame);

  // Central hub
  const hubRadius = 15;
  const hub = scene.add.circle(
    0,
    0,
    hubRadius,
    doorFrameColor
  );
  hub.setDepth(22);
  doorContainer.add(hub);

  // Rotating door wings (4 wings)
  const wingWidth = width / 2 - 25;
  const wingHeight = height - 30;
  const wings: Phaser.GameObjects.Rectangle[] = [];

  for (let i = 0; i < 4; i++) {
    const wing = scene.add.rectangle(
      wingWidth / 2,
      0,
      wingWidth,
      wingHeight,
      doorColor
    );
    wing.setOrigin(0.5, 0.5);
    wing.setDepth(21);
    wing.setRotation((Math.PI / 2) * i);
    doorContainer.add(wing);
    wings.push(wing);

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

  // Rotation animation
  const rotationDuration = 8000 / animationSpeed;
  scene.tweens.add({
    targets: doorContainer,
    rotation: Math.PI * 2,
    duration: rotationDuration,
    repeat: -1,
    ease: 'Linear'
  });

  // Add door shadow
  const doorShadow = scene.add.rectangle(
    3,
    3,
    width + frameThickness * 2,
    height + frameThickness * 2,
    0x000000,
    0.25
  );
  doorShadow.setOrigin(0.5, 0.5);
  doorShadow.setDepth(19);
  doorContainer.add(doorShadow);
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

    // Load indoor scene
    const sceneName = door.getData('sceneName');
    const isShop = door.getData('isShop');
    const shopId = door.getData('shopId');
    if (sceneName) {
      onEnterScene(sceneName, { x: door.x, y: door.y }, isShop, shopId);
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
