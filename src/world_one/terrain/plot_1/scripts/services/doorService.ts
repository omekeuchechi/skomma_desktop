import Phaser from 'phaser';

export interface DoorConfig {
  position: { x: number; y: number };
  width: number;
  height: number;
  sceneName: string; // Indoor scene to load
  soundKey?: string; // Sound to play on entry
  isShop?: boolean; // Whether this door leads to a shop
  shopId?: string; // Dynamic shop ID from user assignment
}

/**
 * Creates a door object with collision detection
 */
export function createDoor(
  scene: Phaser.Scene,
  config: DoorConfig
): Phaser.GameObjects.Container {
  const { position, width, height, sceneName, soundKey, isShop, shopId } = config;

  // Create door container
  const doorContainer = scene.add.container(position.x, position.y);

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

  doorContainer.setDepth(20);

  // Add subtle door movement animation (slight breathing effect)
  scene.tweens.add({
    targets: doorContainer,
    scaleX: 1.02,
    duration: 2000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Store door metadata on the container
  doorContainer.setData('isDoor', true);
  doorContainer.setData('sceneName', sceneName);
  doorContainer.setData('soundKey', soundKey || 'opening_door');
  doorContainer.setData('hasPlayedSound', false);
  doorContainer.setData('isShop', isShop || false);
  doorContainer.setData('shopId', shopId || null);

  return doorContainer;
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
