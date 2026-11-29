import Phaser from 'phaser';
import { PlotConfig, Position, Shape, BuildingRoof, SoundConfig, DecorativeObject } from '../types/index';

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
  const { position, width, height, groundShape, groundRadius, groundColor, shapes, shapesPositions, buildingRoofs, objCollision, objSounds, decorativeObjects } = config;

  // Create plot container
  const plotContainer = scene.add.container(position.x, position.y);

  // Create plot ground
  if (groundShape && groundShape !== 'rectangle') {
    const baseColor = groundColor ? parseInt(groundColor.replace('#', '0x'), 16) : 0x707070;
    const color = baseColor;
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
    const color = baseColor;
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

  const colorValue = parseInt(color.replace('#', '0x'), 16);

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
  const { image, position, width, height, hasDoor, doorPosition, doorImage, sceneName, building_name, cursorOffsetX, cursorOffsetY, cursorRotation, rotation } = building;

  const buildingContainer = scene.add.container(position.x, position.y);

  // Add realistic building shadow (cast by light from top-left)
  // Shadow extends diagonally to bottom-right with proper proportions
  const shadowOffsetX = width * 0.03; // 3% offset to the right (subtle)
  const shadowOffsetY = height * 0.15;
  const shadowWidth = width * 0.95; // Slightly narrower than building
  const shadowHeight = height * 0.6;

  const shadowGraphics = scene.add.graphics();
  shadowGraphics.fillStyle(0x000000, 0.15);
  shadowGraphics.fillRect(
    shadowOffsetX,
    shadowOffsetY,
    shadowWidth,
    shadowHeight
  );
  shadowGraphics.setDepth(0);
  buildingContainer.add(shadowGraphics);

  // Load and add building roof image
  const roof = scene.add.image(0, 0, image);
  roof.setOrigin(0.5, 0.5);
  roof.displayWidth = width;
  roof.displayHeight = height;
  roof.setDepth(2000); // Above everything else including passport
  buildingContainer.add(roof);

  // Add shader effect (subtle gradient overlay)
  const shaderGraphics = scene.add.graphics();

  // Create gradient effect from top-left to bottom-right
  const gradientSteps = 10;
  for (let i = 0; i < gradientSteps; i++) {
    const alpha = 0.05 + (i / gradientSteps) * 0.05;
    const stepHeight = height / gradientSteps;
    const stepY = -height / 2 + (i * stepHeight);

    shaderGraphics.fillStyle(0x000000, alpha);
    shaderGraphics.fillRect(-width / 2, stepY, width, stepHeight + 1);
  }

  shaderGraphics.setDepth(2001);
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
  shineGraphics.setDepth(2002);
  buildingContainer.add(shineGraphics);

  // Add ambient glow for depth
  const glowGraphics = scene.add.graphics();
  glowGraphics.lineStyle(3, 0xffffff, 0.05);
  glowGraphics.strokeRect(-width / 2 - 2, -height / 2 - 2, width + 4, height + 4);
  glowGraphics.setDepth(2003);
  buildingContainer.add(glowGraphics);

  // Create separate container for cursor and building name to allow independent rotation
  const cursorContainer = scene.add.container(cursorOffsetX || 0, cursorOffsetY || 0);
  cursorContainer.setDepth(2004);
  buildingContainer.add(cursorContainer);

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
  cursorContainer.add(cursorGraphics);

  // Store cursor data and building name for DOM rendering
  buildingContainer.setData('cursorOffsetX', cursorOffsetX || 0);
  buildingContainer.setData('cursorOffsetY', cursorOffsetY || 0);
  buildingContainer.setData('buildingName', building_name);

  // Add cursor animation (subtle bounce)
  const baseY = 0;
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
    cursorContainer.add(nameText);
  }

  // Apply cursor rotation if specified
  if (cursorRotation) {
    cursorContainer.setRotation(cursorRotation);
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

  // Apply rotation if specified
  if (rotation) {
    buildingContainer.setRotation(rotation);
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
  const { type, position, width, height, radius, size, color, texture, rotation, hasCollision, text, font, fontSize, textColor, textMaxWidth } = obj;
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

        // Sign shadow
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, signHeight / 2 + 15, signWidth * 0.8, 5);
        shadowGraphics.setDepth(0);
        signContainer.add(shadowGraphics);

        const signGraphics = scene.add.graphics();
        // Sign board
        signGraphics.fillStyle(colorValue, 1);
        signGraphics.fillRect(-signWidth / 2, -signHeight / 2, signWidth, signHeight);
        signGraphics.lineStyle(2, 0x000000, 1);
        signGraphics.strokeRect(-signWidth / 2, -signHeight / 2, signWidth, signHeight);

        // Left leg
        signGraphics.fillStyle(0x333333, 1);
        signGraphics.fillRect(-signWidth / 2 + 10, signHeight / 2, legWidth, legHeight);

        // Right leg
        signGraphics.fillRect(signWidth / 2 - 10 - legWidth, signHeight / 2, legWidth, legHeight);

        signContainer.add(signGraphics);

        if (text) {
          const textObj = scene.add.text(0, 0, text, {
            fontSize: `${fontSize || 16}px`,
            fontFamily: font || 'Arial',
            color: textColor || '#000000',
            align: 'center',
            wordWrap: { width: textMaxWidth || signWidth - 20 }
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

        // Chair shadow
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, chairHeight / 2 + 8, chairWidth * 0.7, 4);
        shadowGraphics.setDepth(0);
        chairContainer.add(shadowGraphics);

        const chairGraphics = scene.add.graphics();
        chairGraphics.fillStyle(colorValue, 1);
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
          jet.setAlpha(0.6);
          fountainContainer.add(jet);

          scene.tweens.add({
            targets: jet,
            y: jetPos.y - jetHeight,
            scale: { from: 1, to: 0.5 },
            alpha: { from: 0.6, to: 0.3 },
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

        const bottomColor = 0x2e7d32;
        const middleColor = 0x388e3c;
        const topColor = 0x43a047;
        const highlightColor = 0x66bb6a;
        const detailColor = 0x4caf50;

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

        // Highlight on top
        const highlightLayer = scene.add.graphics();
        highlightLayer.fillStyle(highlightColor, 0.3);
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
          detailLayer.fillStyle(detailColor, 0.6);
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

        // Shadow effect under the tree
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, trunkHeight + 5, treeRadius * 1.2, treeRadius * 0.4);
        treeContainer.add(shadowGraphics);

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

        // Bench shadow
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, benchHeight / 2 + 12, benchWidth * 0.9, 6);
        shadowGraphics.setDepth(0);
        benchContainer.add(shadowGraphics);

        const benchGraphics = scene.add.graphics();
        benchGraphics.fillStyle(colorValue, 1);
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
        const lampContainer = scene.add.container(position.x, position.y);
        const lampGraphics = scene.add.graphics();
        const lampHeight = height || 60;
        const lampWidth = width || 10;

        // Lamp shadow
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, lampHeight + 10, lampWidth * 3, 8);
        shadowGraphics.setDepth(0);
        lampContainer.add(shadowGraphics);

        // Pole
        lampGraphics.fillStyle(0x333333, 1);
        lampGraphics.fillRect(-lampWidth / 2, 0, lampWidth, lampHeight);
        lampContainer.add(lampGraphics);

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

        // Waterfall shadow
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, waterfallHeight / 2 + 25, waterfallWidth * 1.5, 10);
        shadowGraphics.setDepth(0);
        waterfallContainer.add(shadowGraphics);

        const waterfallGraphics = scene.add.graphics();
        // Water flow
        waterfallGraphics.fillStyle(0x4fc3f7, 1);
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

        // Statue shadow
        const shadowGraphics = scene.add.graphics();
        shadowGraphics.fillStyle(0x000000, 0.15);
        shadowGraphics.fillEllipse(0, statueHeight / 2 + 20, statueWidth * 1.2, 8);
        shadowGraphics.setDepth(0);
        statueContainer.add(shadowGraphics);

        const statueGraphics = scene.add.graphics();
        // Base
        statueGraphics.fillStyle(0x757575, 1);
        statueGraphics.fillRect(-statueWidth / 2, statueHeight / 2 - 10, statueWidth, 10);
        // Body
        statueGraphics.fillStyle(colorValue, 1);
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
 * Export type for barrel file
 */
export type { PlotConfig, Position, Shape, BuildingRoof, SoundConfig, DecorativeObject };
