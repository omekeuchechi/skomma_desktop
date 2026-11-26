import Phaser from 'phaser';
import { PlotConfig, Position, Shape, BuildingRoof, SoundConfig, DecorativeObject, LightFixture } from '../types/index';

/**
 * Creates a plot with specified configuration
 * @param scene - Phaser scene instance
 * @param config - Plot configuration object
 * @returns Container with all plot elements
 */
export function createPlot(
  scene: Phaser.Scene,
  config: PlotConfig
): Phaser.GameObjects.Container {
  const { position, width, height, groundShape, groundRadius, groundColor, shapes, shapesPositions, buildingRoofs, objCollision, objSounds, decorativeObjects, lightFixtures } = config;

  // Create plot container
  const plotContainer = scene.add.container(position.x, position.y);

  // Get current time of day for dynamic ground color
  const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
    groundTint: 0x218727,
    ambientLight: 1
  };

  // Create plot ground
  if (groundShape && groundShape !== 'rectangle') {
    const baseColor = groundColor ? parseInt(groundColor.replace('#', '0x'), 16) : 0x707070;
    // Apply time-based tint to ground color
    const colorObj = Phaser.Display.Color.ValueToColor(baseColor);
    const tintObj = Phaser.Display.Color.ValueToColor(timeOfDay.groundTint);
    const ambientFactor = timeOfDay.ambientLight;
    const color = Phaser.Display.Color.GetColor(
      Math.round((colorObj.red * 0.7 + tintObj.red * 0.3) * ambientFactor),
      Math.round((colorObj.green * 0.7 + tintObj.green * 0.3) * ambientFactor),
      Math.round((colorObj.blue * 0.7 + tintObj.blue * 0.3) * ambientFactor)
    );
    const radius = groundRadius || Math.min(width, height) / 2;

    switch (groundShape) {
      case 'circle':
        const circle = scene.add.circle(0, 0, radius, color);
        circle.setOrigin(0.5, 0.5);
        plotContainer.add(circle);
        break;

      case 'ellipse':
        const ellipse = scene.add.ellipse(0, 0, width / 2, height / 2, color);
        ellipse.setOrigin(0.5, 0.5);
        plotContainer.add(ellipse);
        break;

      case 'triangle':
        const triangleGraphics = scene.add.graphics();
        triangleGraphics.fillStyle(color, 1);
        triangleGraphics.beginPath();
        triangleGraphics.moveTo(0, -radius);
        triangleGraphics.lineTo(-radius, radius);
        triangleGraphics.lineTo(radius, radius);
        triangleGraphics.closePath();
        triangleGraphics.fillPath();
        plotContainer.add(triangleGraphics);
        break;

      case 'star':
        const starGraphics = scene.add.graphics();
        const innerRadius = radius / 2;
        starGraphics.fillStyle(color, 1);
        starGraphics.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? radius : innerRadius;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          const x = r * Math.cos(angle);
          const y = r * Math.sin(angle);
          if (i === 0) {
            starGraphics.moveTo(x, y);
          } else {
            starGraphics.lineTo(x, y);
          }
        }
        starGraphics.closePath();
        starGraphics.fillPath();
        plotContainer.add(starGraphics);
        break;

      case 'diamond':
        const diamondGraphics = scene.add.graphics();
        diamondGraphics.fillStyle(color, 1);
        diamondGraphics.beginPath();
        diamondGraphics.moveTo(0, -radius);
        diamondGraphics.lineTo(radius, 0);
        diamondGraphics.lineTo(0, radius);
        diamondGraphics.lineTo(-radius, 0);
        diamondGraphics.closePath();
        diamondGraphics.fillPath();
        plotContainer.add(diamondGraphics);
        break;

      case 'hexagon':
        const hexGraphics = scene.add.graphics();
        hexGraphics.fillStyle(color, 1);
        hexGraphics.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3 - Math.PI / 2;
          const x = radius * Math.cos(angle);
          const y = radius * Math.sin(angle);
          if (i === 0) {
            hexGraphics.moveTo(x, y);
          } else {
            hexGraphics.lineTo(x, y);
          }
        }
        hexGraphics.closePath();
        hexGraphics.fillPath();
        plotContainer.add(hexGraphics);
        break;
    }
  } else {
    // Default rectangular ground (gray #707070)
    const baseColor = groundColor ? parseInt(groundColor.replace('#', '0x'), 16) : 0x707070;
    // Apply time-based tint to ground color
    const colorObj = Phaser.Display.Color.ValueToColor(baseColor);
    const tintObj = Phaser.Display.Color.ValueToColor(timeOfDay.groundTint);
    const ambientFactor = timeOfDay.ambientLight;
    const color = Phaser.Display.Color.GetColor(
      Math.round((colorObj.red * 0.7 + tintObj.red * 0.3) * ambientFactor),
      Math.round((colorObj.green * 0.7 + tintObj.green * 0.3) * ambientFactor),
      Math.round((colorObj.blue * 0.7 + tintObj.blue * 0.3) * ambientFactor)
    );
    const plotGround = scene.add.rectangle(0, 0, width, height, color);
    plotGround.setOrigin(0.5, 0.5);
    plotContainer.add(plotGround);
  }

  // Add shapes to plot
  shapes.forEach((shape, index) => {
    const shapePos = shapesPositions[index] || { x: 0, y: 0 };
    const shapeObj = createShape(scene, shape, shapePos);
    if (shapeObj) {
      plotContainer.add(shapeObj);
    }
  });

  // Add building roofs
  buildingRoofs.forEach((building, index) => {
    const buildingObj = createBuilding(scene, building, objCollision[index] || false);
    if (buildingObj) {
      plotContainer.add(buildingObj);
    }
  });

  // Add decorative objects
  if (decorativeObjects) {
    decorativeObjects.forEach((obj) => {
      const decorativeObj = createDecorativeObject(scene, obj);
      if (decorativeObj) {
        plotContainer.add(decorativeObj);
      }
    });
  }

  // Add light fixtures (illumination zones that cut through darkness)
  if (lightFixtures) {
    const dayNightOverlay = (window as { dayNightOverlay?: Phaser.GameObjects.Rectangle }).dayNightOverlay;

    lightFixtures.forEach((light) => {
      const illuminationObj = createIlluminationZone(scene, light, dayNightOverlay);
      if (illuminationObj) {
        plotContainer.add(illuminationObj);
      }
    });
  }

  // Store sound configurations for later use
  plotContainer.setData('sounds', objSounds);

  return plotContainer;
}

/**
 * Creates a shape object based on configuration
 */
function createShape(
  scene: Phaser.Scene,
  shape: Shape,
  position: Position
): Phaser.GameObjects.GameObject | null {
  const { type, width, height, radius, color, texture, points, innerRadius } = shape;
  
  // Get current time of day for dynamic shape colors
  const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
    ambientLight: 1,
    groundTint: 0x218727
  };
  
  // Apply ambient light to shape color
  const baseColor = parseInt(color.replace('#', '0x'), 16);
  const colorObj = Phaser.Display.Color.ValueToColor(baseColor);
  const tintObj = Phaser.Display.Color.ValueToColor(timeOfDay.groundTint);
  const ambientFactor = timeOfDay.ambientLight;
  const colorValue = Phaser.Display.Color.GetColor(
    Math.round((colorObj.red * 0.85 + tintObj.red * 0.15) * ambientFactor),
    Math.round((colorObj.green * 0.85 + tintObj.green * 0.15) * ambientFactor),
    Math.round((colorObj.blue * 0.85 + tintObj.blue * 0.15) * ambientFactor)
  );

  switch (type) {
    case 'rectangle':
      if (texture) {
        const rect = scene.add.image(position.x, position.y, texture);
        rect.setOrigin(0.5, 0.5);
        if (width && height) {
          rect.displayWidth = width;
          rect.displayHeight = height;
        }
        return rect;
      } else {
        const rect = scene.add.rectangle(position.x, position.y, width || 100, height || 100, colorValue);
        rect.setOrigin(0.5, 0.5);
        return rect;
      }

    case 'circle':
      if (texture) {
        const circle = scene.add.image(position.x, position.y, texture);
        circle.setOrigin(0.5, 0.5);
        if (radius) {
          circle.displayWidth = radius * 2;
          circle.displayHeight = radius * 2;
        }
        return circle;
      } else {
        const circle = scene.add.circle(position.x, position.y, radius || 50, colorValue);
        circle.setOrigin(0.5, 0.5);
        return circle;
      }

    case 'ellipse':
      if (texture) {
        const ellipse = scene.add.image(position.x, position.y, texture);
        ellipse.setOrigin(0.5, 0.5);
        if (width && height) {
          ellipse.displayWidth = width;
          ellipse.displayHeight = height;
        }
        return ellipse;
      } else {
        const ellipse = scene.add.ellipse(position.x, position.y, (width || 100) / 2, (height || 60) / 2, colorValue);
        ellipse.setOrigin(0.5, 0.5);
        return ellipse;
      }

    case 'triangle':
      const graphics = scene.add.graphics();
      const triangleSize = width || 100;
      graphics.fillStyle(colorValue, 1);
      graphics.beginPath();
      graphics.moveTo(position.x, position.y - triangleSize / 2);
      graphics.lineTo(position.x - triangleSize / 2, position.y + triangleSize / 2);
      graphics.lineTo(position.x + triangleSize / 2, position.y + triangleSize / 2);
      graphics.closePath();
      graphics.fillPath();
      return graphics;

    case 'star':
      const starGraphics = scene.add.graphics();
      const outerRadius = radius || 50;
      const starInnerRadius = innerRadius || outerRadius / 2;
      const starPoints = points || 5;
      starGraphics.fillStyle(colorValue, 1);
      starGraphics.beginPath();
      for (let i = 0; i < starPoints * 2; i++) {
        const r = i % 2 === 0 ? outerRadius : starInnerRadius;
        const angle = (i * Math.PI) / starPoints - Math.PI / 2;
        const x = position.x + r * Math.cos(angle);
        const y = position.y + r * Math.sin(angle);
        if (i === 0) {
          starGraphics.moveTo(x, y);
        } else {
          starGraphics.lineTo(x, y);
        }
      }
      starGraphics.closePath();
      starGraphics.fillPath();
      return starGraphics;

    case 'diamond':
      const diamondGraphics = scene.add.graphics();
      const diamondSize = width || 100;
      diamondGraphics.fillStyle(colorValue, 1);
      diamondGraphics.beginPath();
      diamondGraphics.moveTo(position.x, position.y - diamondSize / 2);
      diamondGraphics.lineTo(position.x + diamondSize / 2, position.y);
      diamondGraphics.lineTo(position.x, position.y + diamondSize / 2);
      diamondGraphics.lineTo(position.x - diamondSize / 2, position.y);
      diamondGraphics.closePath();
      diamondGraphics.fillPath();
      return diamondGraphics;

    case 'hexagon':
      const hexGraphics = scene.add.graphics();
      const hexRadius = radius || 50;
      hexGraphics.fillStyle(colorValue, 1);
      hexGraphics.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3 - Math.PI / 2;
        const x = position.x + hexRadius * Math.cos(angle);
        const y = position.y + hexRadius * Math.sin(angle);
        if (i === 0) {
          hexGraphics.moveTo(x, y);
        } else {
          hexGraphics.lineTo(x, y);
        }
      }
      hexGraphics.closePath();
      hexGraphics.fillPath();
      return hexGraphics;

    case 'custom':
      // For custom shapes, you can add more complex logic here
      return null;

    default:
      return null;
  }
}

/**
 * Creates a building with roof and door
 */
function createBuilding(
  scene: Phaser.Scene,
  building: BuildingRoof,
  hasCollision: boolean
): Phaser.GameObjects.Container | null {
  const { image, position, width, height, hasDoor, doorPosition, doorImage, sceneName, building_name, cursorOffsetX, cursorOffsetY } = building;

  const buildingContainer = scene.add.container(position.x, position.y);

  // Get current time of day for dynamic shadow properties
  const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
    shadowLength: 1,
    shadowOpacity: 0.15
  };

  // Add realistic building shadow (cast by light from top-left)
  // Shadow extends diagonally to bottom-right with proper proportions
  const shadowOffsetX = width * 0.03; // 3% offset to the right (subtle)
  const shadowOffsetY = height * 0.15 * timeOfDay.shadowLength; // Dynamic based on time
  const shadowWidth = width * 0.95; // Slightly narrower than building
  const shadowHeight = height * 0.6 * timeOfDay.shadowLength; // Dynamic based on time
  
  const shadowGraphics = scene.add.graphics();
  shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity); // Dynamic opacity
  shadowGraphics.fillRect(
    shadowOffsetX,
    shadowOffsetY,
    shadowWidth,
    shadowHeight
  );
  shadowGraphics.setDepth(0);
  buildingContainer.add(shadowGraphics);

  // Add shadow VFX - subtle pulse/glow effect (more prominent at night)
  const shadowGlow = scene.add.graphics();
  const glowIntensity = timeOfDay.shadowOpacity * 0.4;
  shadowGlow.fillStyle(0x000000, glowIntensity);
  shadowGlow.fillRect(
    shadowOffsetX - 5,
    shadowOffsetY - 5,
    shadowWidth + 10,
    shadowHeight + 10
  );
  shadowGlow.setDepth(0);
  buildingContainer.add(shadowGlow);

  // Animate shadow glow for ambient effect (faster at night)
  const pulseSpeed = timeOfDay.shadowLength > 1.2 ? 2000 : 3000;
  scene.tweens.add({
    targets: shadowGlow,
    alpha: { from: glowIntensity, to: glowIntensity * 1.5 },
    duration: pulseSpeed,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Load and add building roof image
  const roof = scene.add.image(0, 0, image);
  roof.setOrigin(0.5, 0.5);
  roof.displayWidth = width;
  roof.displayHeight = height;
  roof.setDepth(10);
  buildingContainer.add(roof);

  // Add shader effect (subtle gradient overlay, darker at night)
  const shaderGraphics = scene.add.graphics();

  // Create gradient effect from top-left to bottom-right
  const gradientSteps = 10;
  const ambientFactor = timeOfDay.ambientLight;
  for (let i = 0; i < gradientSteps; i++) {
    const alpha = (0.05 + (i / gradientSteps) * 0.05) * (2 - ambientFactor);
    const stepHeight = height / gradientSteps;
    const stepY = -height / 2 + (i * stepHeight);

    shaderGraphics.fillStyle(0x000000, alpha);
    shaderGraphics.fillRect(-width / 2, stepY, width, stepHeight + 1);
  }

  shaderGraphics.setDepth(11);
  buildingContainer.add(shaderGraphics);

  // Add highlight/shine effect (simulating light reflection)
  const shineGraphics = scene.add.graphics();
  shineGraphics.fillStyle(0xffffff, 0.08);
  shineGraphics.fillEllipse(
    -width / 4,
    -height / 4,
    width / 3,
    height / 4
  );
  shineGraphics.setDepth(12);
  buildingContainer.add(shineGraphics);

  // Add ambient glow for depth
  const glowGraphics = scene.add.graphics();
  glowGraphics.lineStyle(3, 0xffffff, 0.05);
  glowGraphics.strokeRect(-width / 2 - 2, -height / 2 - 2, width + 4, height + 4);
  glowGraphics.setDepth(13);
  buildingContainer.add(glowGraphics);

  // Add blue cursor-like pointer on top of building
  const cursorGraphics = scene.add.graphics();
  cursorGraphics.fillStyle(0x0066ff, 1);
  // Draw triangle shape (like a football cursor)
  cursorGraphics.beginPath();
  cursorGraphics.moveTo(0, -height / 2 + 35);
  cursorGraphics.lineTo(-8, -height / 2 + 20);
  cursorGraphics.lineTo(8, -height / 2 + 20);
  cursorGraphics.closePath();
  cursorGraphics.fillPath();
  cursorGraphics.setDepth(100);
  cursorGraphics.setPosition(cursorOffsetX || 0, cursorOffsetY || 0);
  buildingContainer.add(cursorGraphics);

  // Add cursor animation (subtle bounce)
  const baseY = cursorOffsetY || 0;
  scene.tweens.add({
    targets: cursorGraphics,
    y: { from: baseY, to: baseY + 5 },
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  // Add building name text (positioned right above cursor)
  if (building_name) {
    const nameText = scene.add.text(0, -height / 2 - 25, building_name, {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#ffffff',
      backgroundColor: '#0066ff',
      padding: { x: 4, y: 2 }
    });
    nameText.setOrigin(0.5, 0.5);
    nameText.setDepth(101);
    buildingContainer.add(nameText);
  }

  // Add door if specified
  if (hasDoor && doorPosition) {
    if (doorImage) {
      const door = scene.add.image(doorPosition.x, doorPosition.y, doorImage);
      door.setOrigin(0.5, 0.5);
      buildingContainer.add(door);
    }

    // Store door position for collision detection (even without door image)
    buildingContainer.setData('doorPosition', doorPosition);
    buildingContainer.setData('doorImage', doorImage || '');
    buildingContainer.setData('sceneName', sceneName || '');
  }

  // Add collision if specified
  if (hasCollision) {
    buildingContainer.setData('hasCollision', true);
  }

  return buildingContainer;
}

/**
 * Creates a decorative object based on configuration
 */
function createDecorativeObject(
  scene: Phaser.Scene,
  obj: DecorativeObject
): Phaser.GameObjects.GameObject | null {
  const { type, position, width, height, radius, size, color, texture, rotation, hasCollision, text, font, fontSize } = obj;
  const colorValue = color ? parseInt(color.replace('#', '0x'), 16) : 0xffffff;
  const scale = size || 1;

  switch (type) {
    case 'sign':
      if (texture) {
        const sign = scene.add.image(position.x, position.y, texture);
        sign.setOrigin(0.5, 0.5);
        if (width && height) {
          sign.displayWidth = width;
          sign.displayHeight = height;
        }
        if (rotation) sign.setRotation(rotation);
        if (hasCollision) sign.setData('hasCollision', true);
        return sign;
      } else {
        const signWidth = width || 100;
        const signHeight = height || 60;
        const legHeight = 20;
        const legWidth = 8;
        const signContainer = scene.add.container(position.x, position.y);

        // Get current time of day for dynamic sign effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          shadowLength: 1,
          shadowOpacity: 0.15,
          groundTint: 0x218727
        };

        // Sign shadow (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const shadowOffsetY = 15 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, signHeight / 2 + shadowOffsetY, signWidth * 0.8, 5 * timeOfDay.shadowLength);
        shadowGraphics.setDepth(0);
        signContainer.add(shadowGraphics);

        const signGraphics = scene.add.graphics();
        // Sign board
        const signColorObj = Phaser.Display.Color.ValueToColor(colorValue);
        const signColor = Phaser.Display.Color.GetColor(
          Math.round(signColorObj.red * timeOfDay.ambientLight),
          Math.round(signColorObj.green * timeOfDay.ambientLight),
          Math.round(signColorObj.blue * timeOfDay.ambientLight)
        );
        signGraphics.fillStyle(signColor, 1);
        signGraphics.fillRect(-signWidth / 2, -signHeight / 2, signWidth, signHeight);
        signGraphics.lineStyle(2, 0x000000, timeOfDay.ambientLight);
        signGraphics.strokeRect(-signWidth / 2, -signHeight / 2, signWidth, signHeight);

        // Left leg
        signGraphics.fillStyle(0x333333, 1);
        signGraphics.fillRect(-signWidth / 2 + 10, signHeight / 2, legWidth, legHeight);

        // Right leg
        signGraphics.fillRect(signWidth / 2 - 10 - legWidth, signHeight / 2, legWidth, legHeight);

        signContainer.add(signGraphics);

        if (text) {
          const textColor = timeOfDay.ambientLight < 0.6 ? '#ffffff' : '#000000';
          const textObj = scene.add.text(0, 0, text, {
            fontSize: `${fontSize || 16}px`,
            fontFamily: font || 'Arial',
            color: textColor,
            align: 'center'
          });
          textObj.setOrigin(0.5, 0.5);
          signContainer.add(textObj);
        }

        // Add invisible collision rectangle
        if (hasCollision) {
          const collisionRect = scene.add.rectangle(0, 0, signWidth, signHeight + legHeight, 0x000000, 0);
          collisionRect.setOrigin(0.5, 0.5);
          collisionRect.setData('hasCollision', true);
          collisionRect.setData('objectType', 'sign');
          signContainer.add(collisionRect);
        }

        if (rotation) signContainer.setRotation(rotation);
        return signContainer;
      }

    case 'chair':
      if (texture) {
        const chair = scene.add.image(position.x, position.y, texture);
        chair.setOrigin(0.5, 0.5);
        if (width && height) {
          chair.displayWidth = width;
          chair.displayHeight = height;
        }
        if (rotation) chair.setRotation(rotation);
        if (hasCollision) chair.setData('hasCollision', true);
        return chair;
      } else {
        const chairWidth = width || 40;
        const chairHeight = height || 40;
        const chairContainer = scene.add.container(position.x, position.y);

        // Get current time of day for dynamic chair effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          shadowLength: 1,
          shadowOpacity: 0.15,
          groundTint: 0x218727
        };

        // Chair shadow (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const shadowOffsetY = 8 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, chairHeight / 2 + shadowOffsetY, chairWidth * 0.7, 4 * timeOfDay.shadowLength);
        shadowGraphics.setDepth(0);
        chairContainer.add(shadowGraphics);

        const chairGraphics = scene.add.graphics();
        // Apply ambient light to chair color
        const chairColorObj = Phaser.Display.Color.ValueToColor(colorValue);
        const chairColor = Phaser.Display.Color.GetColor(
          Math.round(chairColorObj.red * timeOfDay.ambientLight),
          Math.round(chairColorObj.green * timeOfDay.ambientLight),
          Math.round(chairColorObj.blue * timeOfDay.ambientLight)
        );
        chairGraphics.fillStyle(chairColor, 1);
        // Simple chair shape
        chairGraphics.fillRect(-chairWidth / 2, -chairHeight / 2, chairWidth, chairHeight);
        chairGraphics.fillRect(-chairWidth / 2, chairHeight / 2, chairWidth / 3, 10); // Back
        chairContainer.add(chairGraphics);

        if (rotation) chairContainer.setRotation(rotation);
        if (hasCollision) chairContainer.setData('hasCollision', true);
        return chairContainer;
      }

    case 'fountain':
      if (texture) {
        const fountain = scene.add.image(position.x, position.y, texture);
        fountain.setOrigin(0.5, 0.5);
        if (width && height) {
          fountain.displayWidth = width;
          fountain.displayHeight = height;
        }
        if (scale !== 1) fountain.setScale(scale);
        if (rotation) fountain.setRotation(rotation);
        if (hasCollision) fountain.setData('hasCollision', true);
        return fountain;
      } else {
        // Enhanced fountain properties
        const waterHeight = obj.waterHeight || 15;
        const flowRate = obj.flowRate || 0.5;
        const mistIntensity = obj.mistIntensity || 0.3;
        const tierCount = obj.tierCount || 1;
        const waterColorValue = obj.waterColor ? parseInt(obj.waterColor.replace('#', '0x'), 16) : 0x5bb3e6;
        const splashRadius = obj.splashRadius || 20;
        const ambientVolume = obj.ambientVolume || 0.5;
        const maxSoundDistance = obj.maxDistance || 1500;

        // Get current time of day for dynamic fountain effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          shadowLength: 1,
          shadowOpacity: 0.15
        };

        const fountainRadius = (radius || 50) * scale;
        const basinWidth = 10 * scale;
        const fountainContainer = scene.add.container(position.x, position.y);
        fountainContainer.setScale(scale);

        // Store fountain config for sound system
        fountainContainer.setData('fountainConfig', {
          ambientVolume,
          maxDistance: maxSoundDistance
        });

        // Multi-tier base (if tierCount > 1)
        for (let tier = 0; tier < tierCount; tier++) {
          const tierRadius = fountainRadius * (1 - tier * 0.25);
          const tierY = -tier * 20;

          const tierGraphics = scene.add.graphics();
          tierGraphics.fillStyle(0x8a8a8a - tier * 0x101010, 1);
          tierGraphics.fillCircle(0, tierY, tierRadius);
          tierGraphics.fillStyle(0x6e6e6e - tier * 0x101010, 1);
          tierGraphics.fillCircle(0, tierY, tierRadius - basinWidth);
          tierGraphics.fillStyle(waterColorValue, 1);
          tierGraphics.fillCircle(0, tierY, tierRadius - basinWidth - 3);
          fountainContainer.add(tierGraphics);
        }

        // Main basin
        const baseGraphics = scene.add.graphics();
        baseGraphics.fillStyle(0x8a8a8a, 1);
        baseGraphics.fillCircle(0, 0, fountainRadius);
        baseGraphics.fillStyle(0x6e6e6e, 1);
        baseGraphics.fillCircle(0, 0, fountainRadius - basinWidth);
        baseGraphics.fillStyle(waterColorValue, 1);
        baseGraphics.fillCircle(0, 0, fountainRadius - basinWidth - 3);
        baseGraphics.fillStyle(0x2b7cb8, 1);
        baseGraphics.fillCircle(0, 0, fountainRadius * 0.4);
        baseGraphics.fillStyle(0x4a4a4a, 1);
        baseGraphics.fillCircle(0, 0, 8);
        fountainContainer.add(baseGraphics);

        // Multiple water jets (3 jets at different positions)
        const jetPositions = [
          { x: 0, y: -5 },
          { x: -8, y: -3 },
          { x: 8, y: -3 }
        ];

        jetPositions.forEach((jetPos, index) => {
          const jetHeight = waterHeight * (0.8 + index * 0.2);
          const jet = scene.add.circle(jetPos.x, jetPos.y, 3, waterColorValue);
          jet.setAlpha(0.6 * timeOfDay.ambientLight);
          fountainContainer.add(jet);

          scene.tweens.add({
            targets: jet,
            y: jetPos.y - jetHeight,
            scale: { from: 1, to: 0.5 },
            alpha: { from: 0.6 * timeOfDay.ambientLight, to: 0.3 * timeOfDay.ambientLight },
            duration: 400 + index * 100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        });

        // Water ripples from basin
        function createRipple() {
          const ripple = scene.add.graphics();
          ripple.lineStyle(1, waterColorValue, 0.4);
          ripple.strokeCircle(0, 0, fountainRadius * 0.3);
          fountainContainer.add(ripple);

          scene.tweens.add({
            targets: ripple,
            scale: { from: 1, to: 2.5 },
            alpha: { from: 0.4, to: 0 },
            duration: 3000,
            ease: 'Sine.easeOut',
            onComplete: () => {
              ripple.destroy();
            }
          });
        }

        scene.time.addEvent({
          delay: 1500,
          callback: createRipple,
          loop: true
        });

        // Water droplets falling from jets
        function createDroplet() {
          const jetIndex = Phaser.Math.Between(0, jetPositions.length - 1);
          const jetPos = jetPositions[jetIndex];
          const startX = jetPos.x + Phaser.Math.FloatBetween(-3, 3);
          const droplet = scene.add.circle(startX, jetPos.y - waterHeight, Phaser.Math.FloatBetween(1.5, 2.5), waterColorValue);
          droplet.setAlpha(0.6);
          fountainContainer.add(droplet);

          const targetX = startX + Phaser.Math.FloatBetween(-splashRadius, splashRadius);

          scene.tweens.add({
            targets: droplet,
            x: targetX,
            y: 8,
            alpha: 0,
            scale: { from: 1, to: 0.4 },
            duration: Phaser.Math.FloatBetween(500, 800),
            ease: 'Quad.easeIn',
            onComplete: () => {
              droplet.destroy();
              // Create small splash when droplet hits water
              createSplash(targetX, 8);
            }
          });
        }

        // Splash effect when droplet hits basin
        function createSplash(x: number, y: number) {
          const splash = scene.add.graphics();
          splash.lineStyle(1, 0xffffff, 0.6);
          splash.strokeCircle(x, y, 3);
          fountainContainer.add(splash);

          scene.tweens.add({
            targets: splash,
            scale: { from: 1, to: 3 },
            alpha: { from: 0.6, to: 0 },
            duration: 400,
            ease: 'Quad.easeOut',
            onComplete: () => {
              splash.destroy();
            }
          });
        }

        // Spawn droplets based on flow rate
        const dropletDelay = Math.floor(300 / flowRate);
        scene.time.addEvent({
          delay: dropletDelay,
          callback: createDroplet,
          loop: true
        });

        // Mist/vapor effect
        if (mistIntensity > 0) {
          function createMist() {
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const distance = Phaser.Math.FloatBetween(15, 30);
            const mist = scene.add.circle(
              Math.cos(angle) * distance,
              Math.sin(angle) * distance - 10,
              Phaser.Math.FloatBetween(3, 6),
              0xffffff
            );
            mist.setAlpha(0);
            mist.setBlendMode(Phaser.BlendModes.ADD);
            fountainContainer.add(mist);

            scene.tweens.add({
              targets: mist,
              alpha: { from: 0, to: mistIntensity * 0.3 },
              y: mist.y - 20,
              scale: { from: 1, to: 2 },
              duration: Phaser.Math.FloatBetween(2000, 3000),
              ease: 'Sine.easeOut',
              onComplete: () => {
                mist.destroy();
              }
            });
          }

          scene.time.addEvent({
            delay: 500,
            callback: createMist,
            loop: true
          });
        }

        // Light reflections/sparkles
        function createSparkle() {
          const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
          const distance = Phaser.Math.FloatBetween(10, 25);
          const sparkle = scene.add.circle(
            Math.cos(angle) * distance,
            Math.sin(angle) * distance - 8,
            Phaser.Math.FloatBetween(1, 2),
            0xffffff
          );
          sparkle.setAlpha(0);
          sparkle.setBlendMode(Phaser.BlendModes.ADD);
          fountainContainer.add(sparkle);

          scene.tweens.add({
            targets: sparkle,
            alpha: { from: 0, to: 0.5 },
            scale: { from: 1, to: 1.5 },
            duration: Phaser.Math.FloatBetween(300, 500),
            yoyo: true,
            repeat: 1,
            ease: 'Sine.easeInOut',
            onComplete: () => {
              sparkle.destroy();
            }
          });
        }

        scene.time.addEvent({
          delay: 600,
          callback: createSparkle,
          loop: true
        });

        // Ambient glow from water
        const waterGlow = scene.add.circle(0, 0, fountainRadius * 0.5, waterColorValue);
        waterGlow.setAlpha(0.1);
        waterGlow.setBlendMode(Phaser.BlendModes.ADD);
        fountainContainer.add(waterGlow);

        scene.tweens.add({
          targets: waterGlow,
          alpha: { from: 0.1, to: 0.15 },
          scale: { from: 1, to: 1.1 },
          duration: 3000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        if (rotation) fountainContainer.setRotation(rotation);

        // Add invisible collision rectangle
        if (hasCollision) {
          const collisionRect = scene.add.rectangle(0, 0, fountainRadius * 2, fountainRadius * 2, 0x000000, 0);
          collisionRect.setOrigin(0.5, 0.5);
          collisionRect.setData('hasCollision', true);
          collisionRect.setData('objectType', 'fountain');
          collisionRect.setData('fountainConfig', {
            ambientVolume,
            maxDistance: maxSoundDistance
          });
          fountainContainer.add(collisionRect);
        }

        fountainContainer.setData('objectType', 'fountain');
        return fountainContainer;
      }

    case 'tree':
      if (texture) {
        const tree = scene.add.image(position.x, position.y, texture);
        tree.setOrigin(0.5, 0.5);
        if (width && height) {
          tree.displayWidth = width;
          tree.displayHeight = height;
        }
        if (rotation) tree.setRotation(rotation);
        if (hasCollision) tree.setData('hasCollision', true);
        return tree;
      } else {
        const treeRadius = radius || 30;
        const trunkWidth = 12;
        const trunkHeight = 30;
        const treeContainer = scene.add.container(position.x, position.y);

        // Get current time of day for dynamic tree effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          groundTint: 0x218727,
          shadowLength: 1,
          shadowOpacity: 0.15
        };

        const treeGraphics = scene.add.graphics();

        // Trunk (wider at bottom)
        treeGraphics.fillStyle(0x5d4037, 1);
        treeGraphics.beginPath();
        treeGraphics.moveTo(-trunkWidth / 2, trunkHeight);
        treeGraphics.lineTo(trunkWidth / 2, trunkHeight);
        treeGraphics.lineTo(trunkWidth / 3, 0);
        treeGraphics.lineTo(-trunkWidth / 3, 0);
        treeGraphics.closePath();
        treeGraphics.fillPath();

        // Trunk texture lines
        treeGraphics.lineStyle(1, 0x3e2723, 0.5);
        treeGraphics.beginPath();
        treeGraphics.moveTo(-2, 5);
        treeGraphics.lineTo(-2, trunkHeight - 5);
        treeGraphics.moveTo(2, 5);
        treeGraphics.lineTo(2, trunkHeight - 5);
        treeGraphics.strokePath();

        // Trunk bark details
        treeGraphics.lineStyle(1, 0x4e342e, 0.3);
        for (let i = 0; i < 3; i++) {
          const barkY = 10 + i * 8;
          const barkX = Phaser.Math.FloatBetween(-trunkWidth / 3, trunkWidth / 3);
          treeGraphics.beginPath();
          treeGraphics.moveTo(barkX, barkY);
          treeGraphics.lineTo(barkX + Phaser.Math.FloatBetween(-2, 2), barkY + 4);
          treeGraphics.strokePath();
        }

        treeContainer.add(treeGraphics);

        // Foliage - multiple layers for depth with separate graphics for animation
        const foliageLayers: Phaser.GameObjects.Graphics[] = [];

        // Apply ambient light to foliage colors (darker at night)
        const ambientFactor = timeOfDay.ambientLight;
        const baseBottomColor = Phaser.Display.Color.ValueToColor(0x2e7d32);
        const baseMiddleColor = Phaser.Display.Color.ValueToColor(0x388e3c);
        const baseTopColor = Phaser.Display.Color.ValueToColor(0x43a047);
        const baseHighlightColor = Phaser.Display.Color.ValueToColor(0x66bb6a);
        const baseDetailColor = Phaser.Display.Color.ValueToColor(0x4caf50);

        const bottomColor = Phaser.Display.Color.GetColor(
          Math.round(baseBottomColor.red * ambientFactor),
          Math.round(baseBottomColor.green * ambientFactor),
          Math.round(baseBottomColor.blue * ambientFactor)
        );
        const middleColor = Phaser.Display.Color.GetColor(
          Math.round(baseMiddleColor.red * ambientFactor),
          Math.round(baseMiddleColor.green * ambientFactor),
          Math.round(baseMiddleColor.blue * ambientFactor)
        );
        const topColor = Phaser.Display.Color.GetColor(
          Math.round(baseTopColor.red * ambientFactor),
          Math.round(baseTopColor.green * ambientFactor),
          Math.round(baseTopColor.blue * ambientFactor)
        );
        const highlightColor = Phaser.Display.Color.GetColor(
          Math.round(baseHighlightColor.red * ambientFactor),
          Math.round(baseHighlightColor.green * ambientFactor),
          Math.round(baseHighlightColor.blue * ambientFactor)
        );
        const detailColor = Phaser.Display.Color.GetColor(
          Math.round(baseDetailColor.red * ambientFactor),
          Math.round(baseDetailColor.green * ambientFactor),
          Math.round(baseDetailColor.blue * ambientFactor)
        );

        // Bottom layer (largest, darkest green)
        const bottomLayer = scene.add.graphics();
        bottomLayer.fillStyle(bottomColor, 1);
        bottomLayer.fillCircle(0, -5, treeRadius * 0.9);
        treeContainer.add(bottomLayer);
        foliageLayers.push(bottomLayer);

        // Middle layer (medium green)
        const middleLayer = scene.add.graphics();
        middleLayer.fillStyle(middleColor, 1);
        middleLayer.fillCircle(0, -12, treeRadius * 0.8);
        treeContainer.add(middleLayer);
        foliageLayers.push(middleLayer);

        // Top layer (lighter green, smaller)
        const topLayer = scene.add.graphics();
        topLayer.fillStyle(topColor, 1);
        topLayer.fillCircle(0, -20, treeRadius * 0.6);
        treeContainer.add(topLayer);
        foliageLayers.push(topLayer);

        // Highlight on top (less visible at night)
        const highlightLayer = scene.add.graphics();
        highlightLayer.fillStyle(highlightColor, 0.3 * ambientFactor);
        highlightLayer.fillCircle(-treeRadius * 0.2, -25, treeRadius * 0.2);
        treeContainer.add(highlightLayer);

        // Additional foliage details - smaller circles for texture
        const detailLayer = scene.add.graphics();
        const detailCount = 8;
        for (let i = 0; i < detailCount; i++) {
          const angle = (i / detailCount) * Math.PI * 2;
          const detailRadius = treeRadius * 0.4;
          const detailX = Math.cos(angle) * detailRadius;
          const detailY = -10 + Math.sin(angle) * detailRadius * 0.5;
          const detailSize = treeRadius * 0.15 + Phaser.Math.FloatBetween(-0.05, 0.05);
          detailLayer.fillStyle(detailColor, 0.6 * ambientFactor);
          detailLayer.fillCircle(detailX, detailY, detailSize);
        }
        treeContainer.add(detailLayer);
        foliageLayers.push(detailLayer);

        // Wind sway animation for foliage layers
        foliageLayers.forEach((layer, index) => {
          const swayAmount = 2 + index * 0.5;
          const swaySpeed = 2000 + index * 200;
          scene.tweens.add({
            targets: layer,
            x: { from: 0, to: swayAmount },
            duration: swaySpeed,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        });

        // Falling leaves effect
        function createFallingLeaf() {
          const leafX = Phaser.Math.FloatBetween(-treeRadius * 0.8, treeRadius * 0.8);
          const leafY = -20 + Phaser.Math.FloatBetween(-treeRadius * 0.5, treeRadius * 0.3);
          const leafSize = Phaser.Math.FloatBetween(2, 4);
          const leafColor = Phaser.Utils.Array.GetRandom([0x4caf50, 0x66bb6a, 0x81c784, 0x388e3c]);

          const leaf = scene.add.circle(leafX, leafY, leafSize, leafColor);
          leaf.setAlpha(0.8);
          treeContainer.add(leaf);

          // Leaf falling animation with sway
          const fallDuration = Phaser.Math.FloatBetween(2000, 4000);
          const swayAmount = Phaser.Math.FloatBetween(10, 20);

          scene.tweens.add({
            targets: leaf,
            y: trunkHeight + 20,
            x: { from: leafX, to: leafX + Phaser.Math.FloatBetween(-swayAmount, swayAmount) },
            alpha: { from: 0.8, to: 0 },
            rotation: { from: 0, to: Phaser.Math.FloatBetween(-Math.PI, Math.PI) },
            duration: fallDuration,
            ease: 'Quad.easeIn',
            onComplete: () => {
              leaf.destroy();
            }
          });
        }

        // Spawn falling leaves periodically
        scene.time.addEvent({
          delay: Phaser.Math.FloatBetween(3000, 6000),
          callback: createFallingLeaf,
          loop: true
        });

        // Light rays (sunlight filtering through leaves) - only during day
        function createLightRay() {
          const rayGraphics = scene.add.graphics();
          const rayX = Phaser.Math.FloatBetween(-treeRadius * 0.5, treeRadius * 0.5);
          const rayY = -15;
          const rayLength = Phaser.Math.FloatBetween(15, 25);
          const rayWidth = Phaser.Math.FloatBetween(1, 2);

          rayGraphics.lineStyle(rayWidth, 0xffeb3b, 0.15 * timeOfDay.ambientLight);
          rayGraphics.beginPath();
          rayGraphics.moveTo(rayX, rayY);
          rayGraphics.lineTo(rayX + Phaser.Math.FloatBetween(-5, 5), rayY + rayLength);
          rayGraphics.strokePath();

          treeContainer.add(rayGraphics);

          scene.tweens.add({
            targets: rayGraphics,
            alpha: { from: 0.15 * timeOfDay.ambientLight, to: 0 },
            duration: Phaser.Math.FloatBetween(1000, 2000),
            ease: 'Sine.easeOut',
            onComplete: () => {
              rayGraphics.destroy();
            }
          });
        }

        // Spawn light rays periodically (less frequent at night)
        const rayDelay = timeOfDay.ambientLight > 0.5 
          ? Phaser.Math.FloatBetween(500, 1500) 
          : Phaser.Math.FloatBetween(3000, 5000);
        scene.time.addEvent({
          delay: rayDelay,
          callback: createLightRay,
          loop: true
        });

        // Shadow effect under the tree (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const treeShadowWidth = treeRadius * 1.2 * timeOfDay.shadowLength;
        const treeShadowHeight = treeRadius * 0.4 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, trunkHeight + 5, treeShadowWidth, treeShadowHeight);
        treeContainer.add(shadowGraphics);

        // Subtle shadow pulse (faster at night)
        const shadowPulseSpeed = timeOfDay.shadowLength > 1.2 ? 2000 : 3000;
        scene.tweens.add({
          targets: shadowGraphics,
          alpha: { from: timeOfDay.shadowOpacity, to: timeOfDay.shadowOpacity * 1.2 },
          scale: { from: 1, to: 1.05 },
          duration: shadowPulseSpeed,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        // Ambient glow around foliage
        const ambientGlow = scene.add.circle(0, -10, treeRadius * 0.7, 0x4caf50);
        ambientGlow.setAlpha(0.05);
        ambientGlow.setBlendMode(Phaser.BlendModes.ADD);
        treeContainer.add(ambientGlow);

        scene.tweens.add({
          targets: ambientGlow,
          alpha: { from: 0.05, to: 0.08 },
          scale: { from: 1, to: 1.02 },
          duration: 4000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        // Add invisible collision rectangle
        if (hasCollision) {
          const collisionRect = scene.add.rectangle(0, 0, treeRadius * 1.5, treeRadius * 1.5, 0x000000, 0);
          collisionRect.setOrigin(0.5, 0.5);
          collisionRect.setData('hasCollision', true);
          collisionRect.setData('objectType', 'tree');
          treeContainer.add(collisionRect);
        }

        if (rotation) treeContainer.setRotation(rotation);
        return treeContainer;
      }

    case 'bench':
      if (texture) {
        const bench = scene.add.image(position.x, position.y, texture);
        bench.setOrigin(0.5, 0.5);
        if (width && height) {
          bench.displayWidth = width;
          bench.displayHeight = height;
        }
        if (rotation) bench.setRotation(rotation);
        if (hasCollision) bench.setData('hasCollision', true);
        return bench;
      } else {
        const benchWidth = width || 80;
        const benchHeight = height || 20;
        const benchContainer = scene.add.container(position.x, position.y);

        // Get current time of day for dynamic bench effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          shadowLength: 1,
          shadowOpacity: 0.15,
          groundTint: 0x218727
        };

        // Bench shadow (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const shadowOffsetY = 12 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, benchHeight / 2 + shadowOffsetY, benchWidth * 0.9, 6 * timeOfDay.shadowLength);
        shadowGraphics.setDepth(0);
        benchContainer.add(shadowGraphics);

        const benchGraphics = scene.add.graphics();
        // Apply ambient light to bench color
        const benchColorObj = Phaser.Display.Color.ValueToColor(colorValue);
        const benchColor = Phaser.Display.Color.GetColor(
          Math.round(benchColorObj.red * timeOfDay.ambientLight),
          Math.round(benchColorObj.green * timeOfDay.ambientLight),
          Math.round(benchColorObj.blue * timeOfDay.ambientLight)
        );
        benchGraphics.fillStyle(benchColor, 1);
        benchGraphics.fillRect(-benchWidth / 2, -benchHeight / 2, benchWidth, benchHeight);
        // Legs
        benchGraphics.fillRect(-benchWidth / 2, benchHeight / 2, 5, 10);
        benchGraphics.fillRect(benchWidth / 2 - 5, benchHeight / 2, 5, 10);

        benchContainer.add(benchGraphics);

        // Add invisible collision rectangle
        if (hasCollision) {
          const collisionRect = scene.add.rectangle(0, 0, benchWidth, benchHeight + 10, 0x000000, 0);
          collisionRect.setOrigin(0.5, 0.5);
          collisionRect.setData('hasCollision', true);
          collisionRect.setData('objectType', 'bench');
          benchContainer.add(collisionRect);
        }

        if (rotation) benchContainer.setRotation(rotation);
        return benchContainer;
      }

    case 'lamp':
      if (texture) {
        const lamp = scene.add.image(position.x, position.y, texture);
        lamp.setOrigin(0.5, 0.5);
        if (width && height) {
          lamp.displayWidth = width;
          lamp.displayHeight = height;
        }
        if (rotation) lamp.setRotation(rotation);
        if (hasCollision) lamp.setData('hasCollision', true);
        return lamp;
      } else {
        // Get current time of day for dynamic lamp effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          darkness: 0,
          shadowLength: 1,
          shadowOpacity: 0.15,
          groundTint: 0x218727
        };

        const lampContainer = scene.add.container(position.x, position.y);
        const lampGraphics = scene.add.graphics();
        const lampHeight = height || 60;
        const lampWidth = width || 10;

        // Lamp shadow (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const shadowOffsetY = 10 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, lampHeight + shadowOffsetY, lampWidth * 3, 8 * timeOfDay.shadowLength);
        shadowGraphics.setDepth(0);
        lampContainer.add(shadowGraphics);

        // Pole
        const poleColorObj = Phaser.Display.Color.ValueToColor(0x333333);
        const poleColor = Phaser.Display.Color.GetColor(
          Math.round(poleColorObj.red * timeOfDay.ambientLight),
          Math.round(poleColorObj.green * timeOfDay.ambientLight),
          Math.round(poleColorObj.blue * timeOfDay.ambientLight)
        );
        lampGraphics.fillStyle(poleColor, 1);
        lampGraphics.fillRect(-lampWidth / 2, 0, lampWidth, lampHeight);
        lampContainer.add(lampGraphics);

        // Light glow (brighter at night)
        const lightIntensity = 1 - timeOfDay.ambientLight * 0.7; // Brighter when ambient light is low
        const lightGlow = scene.add.circle(0, 0, 15, 0xffeb3b);
        lightGlow.setAlpha(lightIntensity * 0.5);
        lightGlow.setBlendMode(Phaser.BlendModes.ADD);
        lampContainer.add(lightGlow);

        // Light core
        const lightCore = scene.add.circle(0, 0, 8, 0xffffff);
        lightCore.setAlpha(lightIntensity);
        lampContainer.add(lightCore);

        // Light pulse animation
        scene.tweens.add({
          targets: [lightGlow, lightCore],
          alpha: { from: lightIntensity * 0.5, to: lightIntensity * 0.7 },
          scale: { from: 1, to: 1.1 },
          duration: 2000,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });

        // Light rays (only visible at night)
        if (timeOfDay.darkness > 0.2) {
          const rayCount = 6;
          for (let i = 0; i < rayCount; i++) {
            const angle = (i / rayCount) * Math.PI * 2;
            const ray = scene.add.graphics();
            ray.lineStyle(2, 0xffeb3b, 0.3 * lightIntensity);
            ray.beginPath();
            ray.moveTo(0, 0);
            ray.lineTo(Math.cos(angle) * 25, Math.sin(angle) * 25);
            ray.strokePath();
            lampContainer.add(ray);
          }
        }

        if (rotation) lampContainer.setRotation(rotation);
        if (hasCollision) lampContainer.setData('hasCollision', true);
        return lampContainer;
      }

    case 'waterfall':
      if (texture) {
        const waterfall = scene.add.image(position.x, position.y, texture);
        waterfall.setOrigin(0.5, 0.5);
        if (width && height) {
          waterfall.displayWidth = width;
          waterfall.displayHeight = height;
        }
        if (rotation) waterfall.setRotation(rotation);
        if (hasCollision) waterfall.setData('hasCollision', true);
        return waterfall;
      } else {
        const waterfallWidth = width || 40;
        const waterfallHeight = height || 100;
        const waterfallContainer = scene.add.container(position.x, position.y);

        // Get current time of day for dynamic waterfall effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          shadowLength: 1,
          shadowOpacity: 0.15
        };

        // Waterfall shadow (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const shadowOffsetY = 25 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, waterfallHeight / 2 + shadowOffsetY, waterfallWidth * 1.5, 10 * timeOfDay.shadowLength);
        shadowGraphics.setDepth(0);
        waterfallContainer.add(shadowGraphics);

        const waterfallGraphics = scene.add.graphics();
        // Water flow
        const waterColor = Phaser.Display.Color.ValueToColor(0x4fc3f7);
        const adjustedWaterColor = Phaser.Display.Color.GetColor(
          Math.round(waterColor.red * timeOfDay.ambientLight),
          Math.round(waterColor.green * timeOfDay.ambientLight),
          Math.round(waterColor.blue * timeOfDay.ambientLight)
        );
        waterfallGraphics.fillStyle(adjustedWaterColor, 1);
        waterfallGraphics.fillRect(-waterfallWidth / 2, -waterfallHeight / 2, waterfallWidth, waterfallHeight);
        // Rock base
        waterfallGraphics.fillStyle(0x757575, 1);
        waterfallGraphics.fillRect(-waterfallWidth, waterfallHeight / 2, waterfallWidth * 2, 20);
        waterfallContainer.add(waterfallGraphics);

        if (rotation) waterfallContainer.setRotation(rotation);
        if (hasCollision) waterfallContainer.setData('hasCollision', true);
        return waterfallContainer;
      }

    case 'statue':
      if (texture) {
        const statue = scene.add.image(position.x, position.y, texture);
        statue.setOrigin(0.5, 0.5);
        if (width && height) {
          statue.displayWidth = width;
          statue.displayHeight = height;
        }
        if (rotation) statue.setRotation(rotation);
        if (hasCollision) statue.setData('hasCollision', true);
        return statue;
      } else {
        const statueHeight = height || 80;
        const statueWidth = width || 30;
        const statueContainer = scene.add.container(position.x, position.y);

        // Get current time of day for dynamic statue effects
        const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
          ambientLight: 1,
          shadowLength: 1,
          shadowOpacity: 0.15,
          groundTint: 0x218727
        };

        // Statue shadow (dynamic based on time)
        const shadowGraphics = scene.add.graphics();
        const shadowOffsetY = 20 * timeOfDay.shadowLength;
        shadowGraphics.fillStyle(0x000000, timeOfDay.shadowOpacity);
        shadowGraphics.fillEllipse(0, statueHeight / 2 + shadowOffsetY, statueWidth * 1.2, 8 * timeOfDay.shadowLength);
        shadowGraphics.setDepth(0);
        statueContainer.add(shadowGraphics);

        const statueGraphics = scene.add.graphics();
        // Base
        const baseColorObj = Phaser.Display.Color.ValueToColor(0x757575);
        const baseColor = Phaser.Display.Color.GetColor(
          Math.round(baseColorObj.red * timeOfDay.ambientLight),
          Math.round(baseColorObj.green * timeOfDay.ambientLight),
          Math.round(baseColorObj.blue * timeOfDay.ambientLight)
        );
        statueGraphics.fillStyle(baseColor, 1);
        statueGraphics.fillRect(-statueWidth / 2, statueHeight / 2 - 10, statueWidth, 10);
        // Body
        const bodyColorObj = Phaser.Display.Color.ValueToColor(colorValue);
        const bodyColor = Phaser.Display.Color.GetColor(
          Math.round(bodyColorObj.red * timeOfDay.ambientLight),
          Math.round(bodyColorObj.green * timeOfDay.ambientLight),
          Math.round(bodyColorObj.blue * timeOfDay.ambientLight)
        );
        statueGraphics.fillStyle(bodyColor, 1);
        statueGraphics.fillRect(-statueWidth / 4, -statueHeight / 2, statueWidth / 2, statueHeight);
        statueContainer.add(statueGraphics);

        if (rotation) statueContainer.setRotation(rotation);
        if (hasCollision) statueContainer.setData('hasCollision', true);
        return statueContainer;
      }

    case 'garage':
      const garageCapacity = obj.capacity || 10; // Default capacity of 10 vehicles

      // Calculate garage size based on capacity
      // Each vehicle needs approximately 150x300 space
      const vehicleWidth = 150;
      const vehicleLength = 300;
      const aisleWidth = 100;
      const padding = 50;

      // Calculate number of rows needed
      const vehiclesPerRow = Math.ceil(Math.sqrt(garageCapacity));
      const rows = Math.ceil(garageCapacity / vehiclesPerRow);

      const garageWidth = (vehiclesPerRow * vehicleWidth) + ((vehiclesPerRow - 1) * aisleWidth) + (padding * 2);
      const garageHeight = (rows * vehicleLength) + ((rows - 1) * aisleWidth) + (padding * 2) + 100; // Extra for entrance

      const garageContainer = scene.add.container(position.x, position.y);

      const garageGraphics = scene.add.graphics();

      // Garage floor (concrete)
      garageGraphics.fillStyle(0x9e9e9e, 1);
      garageGraphics.fillRect(-garageWidth / 2, -garageHeight / 2, garageWidth, garageHeight);

      // Floor texture lines
      garageGraphics.lineStyle(1, 0x757575, 0.3);
      const floorGridSize = 50;
      for (let x = -garageWidth / 2; x <= garageWidth / 2; x += floorGridSize) {
        garageGraphics.beginPath();
        garageGraphics.moveTo(x, -garageHeight / 2);
        garageGraphics.lineTo(x, garageHeight / 2);
        garageGraphics.strokePath();
      }
      for (let y = -garageHeight / 2; y <= garageHeight / 2; y += floorGridSize) {
        garageGraphics.beginPath();
        garageGraphics.moveTo(-garageWidth / 2, y);
        garageGraphics.lineTo(garageWidth / 2, y);
        garageGraphics.strokePath();
      }

      // Garage walls (full walls without door opening)
      const wallThickness = 15;
      const wallColor = 0x616161;

      // Left wall
      garageGraphics.fillStyle(wallColor, 1);
      garageGraphics.fillRect(-garageWidth / 2 - wallThickness, -garageHeight / 2, wallThickness, garageHeight);

      // Right wall
      garageGraphics.fillRect(garageWidth / 2, -garageHeight / 2, wallThickness, garageHeight);

      // Back wall
      garageGraphics.fillRect(-garageWidth / 2 - wallThickness, -garageHeight / 2 - wallThickness, garageWidth + wallThickness * 2, wallThickness);

      // Front wall (full wall without door opening)
      garageGraphics.fillRect(-garageWidth / 2 - wallThickness, garageHeight / 2, garageWidth + wallThickness * 2, wallThickness);

      // Parking space markings
      const parkingColor = 0xffeb3b;
      garageGraphics.lineStyle(2, parkingColor, 0.8);

      let vehicleCount = 0;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < vehiclesPerRow; col++) {
          if (vehicleCount >= garageCapacity) break;

          const spotX = -garageWidth / 2 + padding + (col * (vehicleWidth + aisleWidth)) + vehicleWidth / 2;
          const spotY = -garageHeight / 2 + padding + 100 + (row * (vehicleLength + aisleWidth)) + vehicleLength / 2;

          // Draw parking spot rectangle
          garageGraphics.strokeRect(
            spotX - vehicleWidth / 2,
            spotY - vehicleLength / 2,
            vehicleWidth,
            vehicleLength
          );

          // Parking number
          const numberText = scene.add.text(
            spotX,
            spotY - vehicleLength / 2 + 15,
            (vehicleCount + 1).toString(),
            {
              fontSize: '16px',
              fontFamily: 'Arial',
              color: '#ffeb3b',
              fontStyle: 'bold'
            }
          );
          numberText.setOrigin(0.5, 0.5);
          garageContainer.add(numberText);

          vehicleCount++;
        }
      }

      garageContainer.add(garageGraphics);

      // Garage sign
      const signGraphics = scene.add.graphics();
      signGraphics.fillStyle(0x212121, 1);
      signGraphics.fillRect(-60, -garageHeight / 2 - 30, 120, 25);
      signGraphics.lineStyle(2, 0xffffff, 1);
      signGraphics.strokeRect(-60, -garageHeight / 2 - 30, 120, 25);

      const signText = scene.add.text(
        0,
        -garageHeight / 2 - 17,
        `GARAGE (${garageCapacity})`,
        {
          fontSize: '14px',
          fontFamily: 'Arial',
          color: '#ffffff',
          fontStyle: 'bold'
        }
      );
      signText.setOrigin(0.5, 0.5);
      garageContainer.add(signGraphics);
      garageContainer.add(signGraphics);

      // Lighting fixtures
      const lightCount = Math.ceil(garageWidth / 300);
      for (let i = 0; i < lightCount; i++) {
        const lightX = -garageWidth / 2 + (garageWidth / (lightCount + 1)) * (i + 1);
        const lightY = -garageHeight / 2 + 30;

        const light = scene.add.circle(lightX, lightY, 8, 0xffeb3b);
        light.setAlpha(0.9);
        garageContainer.add(light);

        // Light glow
        const lightGlow = scene.add.circle(lightX, lightY, 20, 0xffeb3b);
        lightGlow.setAlpha(0.2);
        lightGlow.setBlendMode(Phaser.BlendModes.ADD);
        garageContainer.add(lightGlow);

        // Subtle light flicker
        scene.tweens.add({
          targets: lightGlow,
          alpha: { from: 0.2, to: 0.25 },
          duration: Phaser.Math.FloatBetween(500, 1500),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut'
        });
      }

      // Add invisible collision for garage walls
      if (hasCollision) {
        const wallCollision = scene.add.rectangle(0, 0, garageWidth + wallThickness * 2, garageHeight + wallThickness * 2, 0x000000, 0);
        wallCollision.setOrigin(0.5, 0.5);
        wallCollision.setData('hasCollision', true);
        wallCollision.setData('objectType', 'garage');
        garageContainer.add(wallCollision);
      }

      // Store garage metadata for the scene
      garageContainer.setData('objectType', 'garage');
      garageContainer.setData('capacity', garageCapacity);

      if (rotation) garageContainer.setRotation(rotation);
      return garageContainer;

    case 'custom':
      // For custom objects, you can add more complex logic here
      return null;

    default:
      return null;
  }
}

/**
 * Creates an illumination zone (light that reveals normal colors by cutting through darkness)
 */
function createIlluminationZone(
  scene: Phaser.Scene,
  light: LightFixture
): Phaser.GameObjects.GameObject | null {
  const { type, position, color, intensity, radius, height, rotation, flicker, animated, pulseSpeed, direction, beamAngle, hasCollision } = light;

  // Get current time of day for dynamic light effects
  const timeOfDay = (window as { currentTimeOfDay?: any }).currentTimeOfDay || {
    ambientLight: 1,
    darkness: 0,
    shadowLength: 1,
    shadowOpacity: 0.15
  };

  const lightColor = color ? parseInt(color.replace('#', '0x'), 16) : 0xffeb3b;
  const lightIntensity = intensity || 0.8;
  const lightRadius = radius || 100;
  const poleHeight = height || 60;

  // Light is only visible/active at night
  const isActive = timeOfDay.darkness > 0.2;
  const displayIntensity = isActive ? lightIntensity : lightIntensity * 0.2;

  switch (type) {
    case 'street':
      // Street light - creates illumination zone
      const streetContainer = scene.add.container(position.x, position.y);

      // Pole (visible structure)
      const poleGraphics = scene.add.graphics();
      const poleColorObj = Phaser.Display.Color.ValueToColor(0x333333);
      const poleColor = Phaser.Display.Color.GetColor(
        Math.round(poleColorObj.red * timeOfDay.ambientLight),
        Math.round(poleColorObj.green * timeOfDay.ambientLight),
        Math.round(poleColorObj.blue * timeOfDay.ambientLight)
      );
      poleGraphics.fillStyle(poleColor, 1);
      poleGraphics.fillRect(-4, 0, 8, poleHeight);
      streetContainer.add(poleGraphics);

      // Light fixture arm
      const armGraphics = scene.add.graphics();
      armGraphics.fillStyle(poleColor, 1);
      armGraphics.fillRect(0, -poleHeight, 20, 4);
      streetContainer.add(armGraphics);

      // Light bulb (visible at night)
      const bulb = scene.add.circle(20, -poleHeight, 8, lightColor);
      bulb.setAlpha(displayIntensity);
      streetContainer.add(bulb);

      // Illumination zone - cuts through darkness to reveal daytime colors
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const zoneCenterX = 20;
        const zoneCenterY = -poleHeight;

        // Create gradient illumination zone
        const illuminationLayers = 6;
        for (let i = 0; i < illuminationLayers; i++) {
          const layerRadius = lightRadius * (1 - i * 0.15);
          const layerAlpha = (0.4 - i * 0.06) * displayIntensity;

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.fillCircle(zoneCenterX, zoneCenterY, layerRadius);
        }

        // Use ERASE blend mode to cut through darkness overlay
        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5); // Above darkness overlay (depth 1)
        streetContainer.add(illuminationZone);

        // Subtle glow effect
        const subtleGlow = scene.add.circle(zoneCenterX, zoneCenterY, lightRadius * 0.3, lightColor);
        subtleGlow.setAlpha(0.1 * displayIntensity);
        subtleGlow.setBlendMode(Phaser.BlendModes.ADD);
        subtleGlow.setDepth(1.6);
        streetContainer.add(subtleGlow);

        // Flicker animation
        if (flicker) {
          scene.tweens.add({
            targets: illuminationZone,
            alpha: { from: displayIntensity, to: displayIntensity * 0.85 },
            duration: Phaser.Math.FloatBetween(100, 300),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeIn'
          });
        }
      }

      if (rotation) streetContainer.setRotation(rotation);
      if (hasCollision) streetContainer.setData('hasCollision', true);
      return streetContainer;

    case 'garden':
      // Garden light - shorter, decorative
      const gardenContainer = scene.add.container(position.x, position.y);

      // Short pole
      const gardenPole = scene.add.graphics();
      gardenPole.fillStyle(0x5d4037, 1);
      gardenPole.fillRect(-3, 0, 6, poleHeight * 0.5);
      gardenContainer.add(gardenPole);

      // Decorative top
      const gardenTop = scene.add.circle(0, -poleHeight * 0.5, 12, 0x8d6e63);
      gardenTop.setAlpha(timeOfDay.ambientLight);
      gardenContainer.add(gardenTop);

      // Light bulb
      const gardenBulb = scene.add.circle(0, -poleHeight * 0.5, 6, lightColor);
      gardenBulb.setAlpha(displayIntensity);
      gardenContainer.add(gardenBulb);

      // Illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const zoneCenterY = -poleHeight * 0.5;

        const illuminationLayers = 4;
        for (let i = 0; i < illuminationLayers; i++) {
          const layerRadius = lightRadius * 0.6 * (1 - i * 0.2);
          const layerAlpha = (0.35 - i * 0.08) * displayIntensity;

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.fillCircle(0, zoneCenterY, layerRadius);
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        gardenContainer.add(illuminationZone);

        if (animated) {
          scene.tweens.add({
            targets: illuminationZone,
            alpha: { from: displayIntensity, to: displayIntensity * 0.9 },
            duration: pulseSpeed || 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      }

      if (rotation) gardenContainer.setRotation(rotation);
      if (hasCollision) gardenContainer.setData('hasCollision', true);
      return gardenContainer;

    case 'compound':
      // Compound light - tall, bright, wide coverage
      const compoundContainer = scene.add.container(position.x, position.y);

      // Tall pole
      const compoundPole = scene.add.graphics();
      compoundPole.fillStyle(0x424242, 1);
      compoundPole.fillRect(-5, 0, 10, poleHeight * 1.5);
      compoundContainer.add(compoundPole);

      // Multiple light heads
      const headCount = 3;
      for (let i = 0; i < headCount; i++) {
        const headX = (i - 1) * 30;
        const headY = -poleHeight * 1.5;

        const compoundBulb = scene.add.circle(headX, headY, 10, lightColor);
        compoundBulb.setAlpha(displayIntensity);
        compoundContainer.add(compoundBulb);
      }

      // Wide illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const zoneCenterY = -poleHeight * 1.5;

        const illuminationLayers = 5;
        for (let i = 0; i < illuminationLayers; i++) {
          const layerRadius = lightRadius * 1.5 * (1 - i * 0.18);
          const layerAlpha = (0.35 - i * 0.06) * displayIntensity;

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.fillCircle(0, zoneCenterY, layerRadius);
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        compoundContainer.add(illuminationZone);

        if (animated) {
          scene.tweens.add({
            targets: illuminationZone,
            alpha: { from: displayIntensity, to: displayIntensity * 0.9 },
            duration: pulseSpeed || 2500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      }

      if (rotation) compoundContainer.setRotation(rotation);
      if (hasCollision) compoundContainer.setData('hasCollision', true);
      return compoundContainer;

    case 'stadium':
      // Stadium light - very tall, powerful, directional
      const stadiumContainer = scene.add.container(position.x, position.y);

      // Very tall pole
      const stadiumPole = scene.add.graphics();
      stadiumPole.fillStyle(0x37474f, 1);
      stadiumPole.fillRect(-8, 0, 16, poleHeight * 2);
      stadiumContainer.add(stadiumPole);

      // Large light array
      const arrayWidth = 60;
      const arrayHeight = 40;
      const arrayGraphics = scene.add.graphics();
      arrayGraphics.fillStyle(0x263238, 1);
      arrayGraphics.fillRect(-arrayWidth / 2, -poleHeight * 2 - arrayHeight, arrayWidth, arrayHeight);
      stadiumContainer.add(arrayGraphics);

      // Multiple bright lights
      const lightsX = 4;
      const lightsY = 3;
      for (let ix = 0; ix < lightsX; ix++) {
        for (let iy = 0; iy < lightsY; iy++) {
          const lx = -arrayWidth / 2 + 10 + ix * 15;
          const ly = -poleHeight * 2 - arrayHeight + 10 + iy * 12;

          const stadiumBulb = scene.add.circle(lx, ly, 6, 0xffffff);
          stadiumBulb.setAlpha(displayIntensity);
          stadiumContainer.add(stadiumBulb);
        }
      }

      // Powerful directional illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const zoneCenterY = -poleHeight * 2 - arrayHeight;
        const beamAngleRad = (beamAngle || 60) * (Math.PI / 180);
        const beamLength = lightRadius * 2;
        const beamWidth = beamLength * Math.tan(beamAngleRad / 2);

        const illuminationLayers = 5;
        for (let i = 0; i < illuminationLayers; i++) {
          const layerAlpha = (0.35 - i * 0.06) * displayIntensity;
          const layerWidth = beamWidth * (1 - i * 0.15);

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.beginPath();
          illuminationZone.moveTo(0, zoneCenterY);
          illuminationZone.lineTo(-layerWidth, zoneCenterY + beamLength);
          illuminationZone.lineTo(layerWidth, zoneCenterY + beamLength);
          illuminationZone.closePath();
          illuminationZone.fillPath();
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        stadiumContainer.add(illuminationZone);
      }

      if (rotation) stadiumContainer.setRotation(rotation);
      if (hasCollision) stadiumContainer.setData('hasCollision', true);
      return stadiumContainer;

    case 'floodlight':
      // Floodlight - ground-mounted, directional
      const floodContainer = scene.add.container(position.x, position.y);

      // Base
      const floodBase = scene.add.graphics();
      floodBase.fillStyle(0x455a64, 1);
      floodBase.fillRect(-15, -5, 30, 10);
      floodContainer.add(floodBase);

      // Adjustable head
      const floodHead = scene.add.graphics();
      floodHead.fillStyle(0x263238, 1);
      floodHead.fillRect(-20, -25, 40, 20);
      floodContainer.add(floodHead);

      // Bright light
      const floodBulb = scene.add.circle(0, -25, 12, lightColor);
      floodBulb.setAlpha(displayIntensity);
      floodContainer.add(floodBulb);

      // Directional illumination zone
      if (isActive) {
        const dirX = direction?.x || 0;
        const dirY = direction?.y || -1;
        const beamLen = lightRadius * 1.5;
        const beamW = beamLen * 0.6;

        const illuminationZone = scene.add.graphics();
        const illuminationLayers = 4;
        for (let i = 0; i < illuminationLayers; i++) {
          const layerAlpha = (0.35 - i * 0.08) * displayIntensity;
          const layerWidth = beamW * (1 - i * 0.2);

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.beginPath();
          illuminationZone.moveTo(0, -25);
          illuminationZone.lineTo(dirX * beamLen - layerWidth, dirY * beamLen - 25);
          illuminationZone.lineTo(dirX * beamLen + layerWidth, dirY * beamLen - 25);
          illuminationZone.closePath();
          illuminationZone.fillPath();
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        floodContainer.add(illuminationZone);

        if (animated) {
          scene.tweens.add({
            targets: illuminationZone,
            alpha: { from: displayIntensity, to: displayIntensity * 0.9 },
            duration: pulseSpeed || 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      }

      if (rotation) floodContainer.setRotation(rotation);
      if (hasCollision) floodContainer.setData('hasCollision', true);
      return floodContainer;

    case 'spotlight':
      // Spotlight - focused beam
      const spotContainer = scene.add.container(position.x, position.y);

      // Compact housing
      const spotHousing = scene.add.graphics();
      spotHousing.fillStyle(0x212121, 1);
      spotHousing.fillRect(-15, -10, 30, 20);
      spotContainer.add(spotHousing);

      // Focused bulb
      const spotBulb = scene.add.circle(0, -10, 8, lightColor);
      spotBulb.setAlpha(displayIntensity);
      spotContainer.add(spotBulb);

      // Narrow focused illumination zone
      if (isActive) {
        const dirX = direction?.x || 0;
        const dirY = direction?.y || -1;
        const beamLen = lightRadius * 2;
        const beamW = beamLen * 0.2;

        const illuminationZone = scene.add.graphics();
        const spotLayers = 3;
        for (let i = 0; i < spotLayers; i++) {
          const layerAlpha = (0.35 - i * 0.1) * displayIntensity;
          const layerWidth = beamW * (1 - i * 0.25);

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.beginPath();
          illuminationZone.moveTo(0, -10);
          illuminationZone.lineTo(dirX * beamLen - layerWidth, dirY * beamLen - 10);
          illuminationZone.lineTo(dirX * beamLen + layerWidth, dirY * beamLen - 10);
          illuminationZone.closePath();
          illuminationZone.fillPath();
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        spotContainer.add(illuminationZone);
      }

      if (rotation) spotContainer.setRotation(rotation);
      if (hasCollision) spotContainer.setData('hasCollision', true);
      return spotContainer;

    case 'wall':
      // Wall-mounted light
      const wallContainer = scene.add.container(position.x, position.y);

      // Wall bracket
      const wallBracket = scene.add.graphics();
      wallBracket.fillStyle(0x616161, 1);
      wallBracket.fillRect(-10, -8, 20, 16);
      wallContainer.add(wallBracket);

      // Downward light
      const wallBulb = scene.add.circle(0, 0, 6, lightColor);
      wallBulb.setAlpha(displayIntensity);
      wallContainer.add(wallBulb);

      // Downward illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const coneLayers = 3;
        for (let i = 0; i < coneLayers; i++) {
          const layerAlpha = (0.35 - i * 0.1) * displayIntensity;
          const layerWidth = lightRadius * 0.5 * (1 - i * 0.2);

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.beginPath();
          illuminationZone.moveTo(0, 0);
          illuminationZone.lineTo(-layerWidth, lightRadius + i * 10);
          illuminationZone.lineTo(layerWidth, lightRadius + i * 10);
          illuminationZone.closePath();
          illuminationZone.fillPath();
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        wallContainer.add(illuminationZone);
      }

      if (rotation) wallContainer.setRotation(rotation);
      if (hasCollision) wallContainer.setData('hasCollision', true);
      return wallContainer;

    case 'ceiling':
      // Ceiling-mounted light
      const ceilingContainer = scene.add.container(position.x, position.y);

      // Ceiling fixture
      const ceilingFixture = scene.add.graphics();
      ceilingFixture.fillStyle(0x9e9e9e, 1);
      ceilingFixture.fillCircle(0, 0, 15);
      ceilingContainer.add(ceilingFixture);

      // Diffused light
      const ceilingBulb = scene.add.circle(0, 0, 10, lightColor);
      ceilingBulb.setAlpha(displayIntensity);
      ceilingContainer.add(ceilingBulb);

      // Wide ambient illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const ceilingLayers = 4;
        for (let i = 0; i < ceilingLayers; i++) {
          const layerRadius = lightRadius * (1 - i * 0.2);
          const layerAlpha = (0.35 - i * 0.08) * displayIntensity;

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.fillCircle(0, 0, layerRadius);
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        ceilingContainer.add(illuminationZone);

        if (animated) {
          scene.tweens.add({
            targets: illuminationZone,
            alpha: { from: displayIntensity, to: displayIntensity * 0.9 },
            duration: pulseSpeed || 4000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      }

      if (rotation) ceilingContainer.setRotation(rotation);
      if (hasCollision) ceilingContainer.setData('hasCollision', true);
      return ceilingContainer;

    case 'pathway':
      // Pathway light - small, low to ground
      const pathContainer = scene.add.container(position.x, position.y);

      // Small stake
      const pathStake = scene.add.graphics();
      pathStake.fillStyle(0x5d4037, 1);
      pathStake.fillRect(-2, 0, 4, 20);
      pathContainer.add(pathStake);

      // Small light
      const pathBulb = scene.add.circle(0, -20, 5, lightColor);
      pathBulb.setAlpha(displayIntensity);
      pathContainer.add(pathBulb);

      // Small illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const zoneCenterY = -20;

        const pathLayers = 3;
        for (let i = 0; i < pathLayers; i++) {
          const layerRadius = lightRadius * 0.4 * (1 - i * 0.2);
          const layerAlpha = (0.35 - i * 0.1) * displayIntensity;

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.fillCircle(0, zoneCenterY, layerRadius);
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        pathContainer.add(illuminationZone);
      }

      if (rotation) pathContainer.setRotation(rotation);
      if (hasCollision) pathContainer.setData('hasCollision', true);
      return pathContainer;

    case 'decorative':
      // Decorative light - aesthetic only
      const decoContainer = scene.add.container(position.x, position.y);

      // Ornate fixture
      const decoFixture = scene.add.graphics();
      decoFixture.fillStyle(0xbcaaa4, 1);
      decoFixture.fillCircle(0, 0, 15);
      decoContainer.add(decoFixture);

      // Decorative pattern
      decoFixture.lineStyle(1, 0x8d6e63, 1);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        decoFixture.beginPath();
        decoFixture.moveTo(0, 0);
        decoFixture.lineTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
        decoFixture.strokePath();
      }

      // Warm light
      const decoBulb = scene.add.circle(0, 0, 8, lightColor);
      decoBulb.setAlpha(displayIntensity);
      decoContainer.add(decoBulb);

      // Decorative illumination zone
      if (isActive) {
        const illuminationZone = scene.add.graphics();
        const decoLayers = 3;
        for (let i = 0; i < decoLayers; i++) {
          const layerRadius = lightRadius * 0.5 * (1 - i * 0.2);
          const layerAlpha = (0.35 - i * 0.1) * displayIntensity;

          illuminationZone.fillStyle(0xffffff, layerAlpha);
          illuminationZone.fillCircle(0, 0, layerRadius);
        }

        illuminationZone.setBlendMode(Phaser.BlendModes.ERASE);
        illuminationZone.setDepth(1.5);
        decoContainer.add(illuminationZone);

        if (animated) {
          scene.tweens.add({
            targets: illuminationZone,
            alpha: { from: displayIntensity, to: displayIntensity * 0.9 },
            duration: pulseSpeed || 2500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
          });
        }
      }

      if (rotation) decoContainer.setRotation(rotation);
      if (hasCollision) decoContainer.setData('hasCollision', true);
      return decoContainer;

    default:
      return null;
  }
}

/**
 * Export type for barrel file
 */
export type { PlotConfig, Position, Shape, BuildingRoof, SoundConfig, DecorativeObject, LightFixture };
