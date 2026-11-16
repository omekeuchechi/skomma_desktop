import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { useNavigate, useParams } from 'react-router-dom';
import { useWorldPositionStore } from '@stores/worldPositionStore';
import { useAuthStore } from '@stores/authStore';
import PassportWithMode from '@components/PassportWithMode';
import { loadWorldSounds, playSoundWithFallback } from '@world/audio/audioLoader';
import { getIndoorSceneConfig } from '@world_one/terrain/indoorSceneRegistry';
import type { BuildingSceneConfig } from '@world_one/terrain/plot_1/scripts/types/index';
import { shopAssignmentService } from '@/shop/services/shopAssignment';

export default function InnerBuilding() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { sceneName } = useParams<{ sceneName: string }>();
  const { setCurrentScene, doorPosition, setOutdoorPosition } = useWorldPositionStore();
  const { user } = useAuthStore();
  const [passportPosition, setPassportPosition] = useState({
    x: 5000,
    y: 5000
  });
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const setIsLoadingRef = useRef(setIsLoading);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    setIsLoadingRef.current = setIsLoading;
  }, [setIsLoading]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !sceneName) return;

    // Get indoor scene configuration
    const indoorConfig = getIndoorSceneConfig(sceneName);
    if (!indoorConfig) {
      console.error(`No indoor configuration found for scene: ${sceneName}`);
      return;
    }

    // Clean up previous game if exists
    if (gameRef.current) {
      gameRef.current.destroy(true);
      gameRef.current = null;
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.CANVAS,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#ffffff',
      autoFocus: true,
      audio: {
        disableWebAudio: true,
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: {
        preload: function(this: Phaser.Scene) {
          // Load audio assets
          loadWorldSounds(this);

          // Load collision sound
          this.load.audio('wood_hit', '/world_one/sounds/wood-hit.mp3');

          // Load indoor scene configuration
          const indoorConfig = getIndoorSceneConfig(sceneName);
          if (indoorConfig) {
            // Load floor texture if specified (not needed for floorColor)
            if (indoorConfig.floorTexture) {
              const floorPath = `/world_one/terrain/plot_1/assets/imgs/${indoorConfig.floorTexture}.jpeg`;
              try {
                this.load.image(indoorConfig.floorTexture, floorPath);
              } catch (e) {
                console.warn(`Failed to load floor texture: ${floorPath}`, e);
              }
            }

            // Load object images only for image type objects
            indoorConfig.objects.forEach((obj) => {
              const objType = obj.type || 'image';
              if (objType === 'image' && obj.image) {
                const objPath = `/world_one/terrain/plot_1/assets/imgs/${obj.image}.png`;
                try {
                  this.load.image(obj.image, objPath);
                } catch (e) {
                  console.warn(`Failed to load object image: ${objPath}`, e);
                }
              }
            });
          }
        },
        create: function(this: Phaser.Scene) {
          const indoorConfig = getIndoorSceneConfig(sceneName);

          if (!indoorConfig) {
            console.error(`No indoor configuration found for scene: ${sceneName}`);
            return;
          }

          const { width, height, background, floorTexture, floorColor, objects, exitDoor } = indoorConfig;

          // Store indoor config globally for access in update loop
          (window as { indoorConfig?: BuildingSceneConfig }).indoorConfig = indoorConfig;

          // Track collision objects for sound detection
          const collisionObjects: Phaser.GameObjects.GameObject[] = [];
          let wasColliding = false;
          let lastCollisionTime = 0;
          const collisionCooldown = 500; // 500ms cooldown between collision sounds
          let lastBounceTime = 0;
          const bounceCooldown = 200; // 200ms cooldown between bounces

          // Load and render products from backend for shop cupboards
          const loadShopProducts = async (scene: Phaser.Scene) => {
            const cupboards = (window as { cupboards?: Array<any> }).cupboards || [];
            const productsToLoad: Array<{key: string, url: string, cupboard: any, slot: any}> = [];

            // Collect all products to load
            for (const cupboard of cupboards) {
              if (cupboard.shopId) {
                try {
                  // Get products for this shop from backend
                  // @ts-ignore - getShopProducts may not be fully typed yet
                  const products = await shopAssignmentService.getShopProducts?.(cupboard.shopId);
                  if (products && products.length > 0) {
                    products.forEach((product: any, index: number) => {
                      if (index < cupboard.productAreas.length && product.imageUrl) {
                        const slot = cupboard.productAreas[index];
                        const productKey = `product_${cupboard.shopId}_${index}`;
                        productsToLoad.push({
                          key: productKey,
                          url: product.imageUrl,
                          cupboard: cupboard,
                          slot: slot
                        });
                        scene.load.image(productKey, product.imageUrl);
                      }
                    });
                  }
                } catch (error) {
                  console.error(`Failed to load products for shop ${cupboard.shopId}:`, error);
                }
              }
            }

            // Start loading all images
            if (productsToLoad.length > 0) {
              scene.load.start();
              scene.load.once('complete', () => {
                // Render all products after loading
                productsToLoad.forEach(({key, cupboard, slot}) => {
                  if (scene.textures.exists(key)) {
                    const productImage = scene.add.image(slot.x, slot.y, key);
                    productImage.setOrigin(0.5, 0.5);
                    const scale = Math.min(
                      slot.width / 100,
                      slot.height / 100,
                      0.8 // Max scale to leave some padding
                    );
                    productImage.setScale(scale);
                    productImage.setDepth(55);
                    cupboard.container.add(productImage);
                  }
                });
              });
            }
          };

          // Start loading products after scene is ready
          this.time.delayedCall(100, () => loadShopProducts(this));

          // Create background if specified
          if (background) {
            const bg = this.add.rectangle(width / 2, height / 2, width, height, parseInt(background.replace('#', '0x'), 16));
            bg.setOrigin(0.5, 0.5);
          }

          // Add floor texture or color
          if (floorTexture) {
            if (this.textures.exists(floorTexture)) {
              const floor = this.add.tileSprite(width / 2, height / 2, width, height, floorTexture);
              floor.setOrigin(0.5, 0.5);
            } else {
              console.warn(`Floor texture not found: ${floorTexture}`);
            }
          } else if (floorColor) {
            const floor = this.add.rectangle(width / 2, height / 2, width, height, parseInt(floorColor.replace('#', '0x'), 16));
            floor.setOrigin(0.5, 0.5);
          }

          // Add indoor objects
          objects.forEach((obj) => {
            const objType = obj.type || 'image';

            if (objType === 'image' && obj.image) {
              if (this.textures.exists(obj.image)) {
                const indoorObj = this.add.image(obj.position.x, obj.position.y, obj.image);
                indoorObj.setOrigin(0.5, 0.5);
                indoorObj.displayWidth = obj.width;
                indoorObj.displayHeight = obj.height;

                // Apply rotation if specified
                if (obj.rotation !== undefined) {
                  indoorObj.setRotation(obj.rotation);
                }

                // Store collision data
                if (obj.collision) {
                  indoorObj.setData('hasCollision', true);
                }
              } else {
                console.warn(`Object image not found: ${obj.image}`);
              }
            } else if (objType === 'furniture' && obj.color) {
              // Create realistic table
              const tableColor = parseInt(obj.color.replace('#', '0x'), 16);
              const tableWidth = obj.width;
              const tableHeight = obj.height;
              const tableX = obj.position.x;
              const tableY = obj.position.y;
              const rotation = obj.rotation || 0;

              // Calculate darker color for rim and legs (darker by 30%)
              const darkerColor = Phaser.Display.Color.ValueToColor(tableColor).darken(30).color;
              const lighterColor = Phaser.Display.Color.ValueToColor(tableColor).lighten(20).color;

              // Create container for table parts to handle rotation
              const tableContainer = this.add.container(tableX, tableY);
              tableContainer.setRotation(rotation);

              // Table top
              const tableTop = this.add.rectangle(
                0,
                0,
                tableWidth,
                tableHeight,
                tableColor
              );
              tableTop.setOrigin(0.5, 0.5);
              tableTop.setDepth(50);
              tableContainer.add(tableTop);

              // Add table grain/texture lines
              const tableGraphics = this.add.graphics();
              tableGraphics.lineStyle(1, lighterColor, 0.3);
              tableGraphics.setDepth(51);

              // Draw horizontal grain lines
              const grainSpacing = 15;
              for (let y = -tableHeight / 2 + 10; y < tableHeight / 2 - 10; y += grainSpacing) {
                tableGraphics.beginPath();
                tableGraphics.moveTo(-tableWidth / 2 + 10, y);
                tableGraphics.lineTo(tableWidth / 2 - 10, y);
                tableGraphics.strokePath();
              }

              // Draw vertical grain lines
              for (let x = -tableWidth / 2 + 10; x < tableWidth / 2 - 10; x += grainSpacing) {
                tableGraphics.beginPath();
                tableGraphics.moveTo(x, -tableHeight / 2 + 10);
                tableGraphics.lineTo(x, tableHeight / 2 - 10);
                tableGraphics.strokePath();
              }

              tableContainer.add(tableGraphics);

              // Table top edge/rim (darker color)
              const rimThickness = 8;
              const rim = this.add.rectangle(
                0,
                0,
                tableWidth + rimThickness,
                tableHeight + rimThickness,
                darkerColor
              );
              rim.setOrigin(0.5, 0.5);
              rim.setDepth(49);
              tableContainer.add(rim);

              // Table legs (4 legs)
              const legWidth = 10;
              const legHeight = 30;
              const legOffsetX = tableWidth / 2 - legWidth;
              const legOffsetY = tableHeight / 2;

              // Top-left leg
              const leg1 = this.add.rectangle(
                -legOffsetX,
                legOffsetY + legHeight / 2,
                legWidth,
                legHeight,
                darkerColor
              );
              leg1.setOrigin(0.5, 0.5);
              leg1.setDepth(48);
              tableContainer.add(leg1);

              // Top-right leg
              const leg2 = this.add.rectangle(
                legOffsetX,
                legOffsetY + legHeight / 2,
                legWidth,
                legHeight,
                darkerColor
              );
              leg2.setOrigin(0.5, 0.5);
              leg2.setDepth(48);
              tableContainer.add(leg2);

              // Bottom-left leg
              const leg3 = this.add.rectangle(
                -legOffsetX,
                -legOffsetY + legHeight / 2,
                legWidth,
                legHeight,
                darkerColor
              );
              leg3.setOrigin(0.5, 0.5);
              leg3.setDepth(48);
              tableContainer.add(leg3);

              // Bottom-right leg
              const leg4 = this.add.rectangle(
                legOffsetX,
                -legOffsetY + legHeight / 2,
                legWidth,
                legHeight,
                darkerColor
              );
              leg4.setOrigin(0.5, 0.5);
              leg4.setDepth(48);
              tableContainer.add(leg4);

              // Store collision data on table top
              if (obj.collision) {
                tableTop.setData('hasCollision', true);
                tableTop.setData('collisionBounds', {
                  x: tableX,
                  y: tableY,
                  width: tableWidth,
                  height: tableHeight
                });
                collisionObjects.push(tableTop);
              }
            } else if (objType === 'cupboard') {
              // Create realistic shelf/cupboard for displaying products
              const cupboardColor = obj.color || '#8B4513';
              const cupboardWidth = obj.width;
              const cupboardHeight = obj.height;
              const cupboardX = obj.position.x;
              const cupboardY = obj.position.y;
              const rotation = obj.rotation || 0;

              // Create container for cupboard parts to handle rotation
              const cupboardContainer = this.add.container(cupboardX, cupboardY);
              cupboardContainer.setRotation(rotation);

              // Create back panel
              const backPanel = this.add.rectangle(
                0,
                0,
                cupboardWidth,
                cupboardHeight,
                parseInt(cupboardColor.replace('#', '0x'), 16)
              );
              backPanel.setOrigin(0.5, 0.5);
              backPanel.setDepth(50);
              cupboardContainer.add(backPanel);

              // Create frame/border
              const frameColor = 0x5D3A1A;
              const frameThickness = 8;

              // Top frame
              const topFrame = this.add.rectangle(
                0,
                -cupboardHeight / 2 + frameThickness / 2,
                cupboardWidth,
                frameThickness,
                frameColor
              );
              topFrame.setOrigin(0.5, 0.5);
              topFrame.setDepth(51);
              cupboardContainer.add(topFrame);

              // Bottom frame
              const bottomFrame = this.add.rectangle(
                0,
                cupboardHeight / 2 - frameThickness / 2,
                cupboardWidth,
                frameThickness,
                frameColor
              );
              bottomFrame.setOrigin(0.5, 0.5);
              bottomFrame.setDepth(51);
              cupboardContainer.add(bottomFrame);

              // Left frame
              const leftFrame = this.add.rectangle(
                -cupboardWidth / 2 + frameThickness / 2,
                0,
                frameThickness,
                cupboardHeight,
                frameColor
              );
              leftFrame.setOrigin(0.5, 0.5);
              leftFrame.setDepth(51);
              cupboardContainer.add(leftFrame);

              // Right frame
              const rightFrame = this.add.rectangle(
                cupboardWidth / 2 - frameThickness / 2,
                0,
                frameThickness,
                cupboardHeight,
                frameColor
              );
              rightFrame.setOrigin(0.5, 0.5);
              rightFrame.setDepth(51);
              cupboardContainer.add(rightFrame);

              // Create multiple shelves (3 shelves)
              const shelfCount = 3;
              const shelfHeight = (cupboardHeight - frameThickness * 2) / shelfCount;
              const shelfThickness = 6;

              for (let i = 0; i < shelfCount; i++) {
                const shelfY = -cupboardHeight / 2 + frameThickness + (shelfHeight * i) + shelfHeight / 2;
                const shelf = this.add.rectangle(
                  0,
                  shelfY,
                  cupboardWidth - frameThickness * 2,
                  shelfThickness,
                  frameColor
                );
                shelf.setOrigin(0.5, 0.5);
                shelf.setDepth(52);
                cupboardContainer.add(shelf);

                // Add shelf depth (front edge)
                const shelfFront = this.add.rectangle(
                  0,
                  shelfY + shelfThickness / 2,
                  cupboardWidth - frameThickness * 2,
                  4,
                  0x3D2A1A
                );
                shelfFront.setOrigin(0.5, 0.5);
                shelfFront.setDepth(53);
                cupboardContainer.add(shelfFront);
              }

              // Create container for product display areas
              const productContainer = this.add.container(0, 0);
              productContainer.setDepth(54);
              cupboardContainer.add(productContainer);

              // Define product display areas for each shelf
              const productAreas = [];
              for (let i = 0; i < shelfCount; i++) {
                const shelfY = -cupboardHeight / 2 + frameThickness + (shelfHeight * i) + shelfHeight / 2;
                const shelfTop = shelfY - shelfThickness / 2;
                const shelfBottom = shelfY + shelfThickness / 2;

                // Create 4 product slots per shelf
                const slotWidth = (cupboardWidth - frameThickness * 2) / 4;
                for (let j = 0; j < 4; j++) {
                  const slotX = -cupboardWidth / 2 + frameThickness + (slotWidth * j) + slotWidth / 2;
                  const slotY = shelfTop - 20; // Position above the shelf

                  productAreas.push({
                    x: slotX,
                    y: slotY,
                    width: slotWidth - 10,
                    height: 60,
                    shelfIndex: i,
                    slotIndex: j
                  });
                }
              }

              // Store cupboard data for shop display
              const cupboardData = {
                isShop: obj.isShop || false,
                shopId: obj.shopId,
                hasCollision: obj.collision || false,
                productAreas: productAreas,
                position: { x: cupboardX, y: cupboardY },
                dimensions: { width: cupboardWidth, height: cupboardHeight }
              };

              // Store data on back panel for collision
              backPanel.setData('cupboardData', cupboardData);
              if (obj.collision) {
                backPanel.setData('hasCollision', true);
                backPanel.setData('collisionBounds', {
                  x: cupboardX,
                  y: cupboardY,
                  width: cupboardWidth,
                  height: cupboardHeight
                });
                collisionObjects.push(backPanel);
              }

              // Store reference to cupboard container for product rendering
              (window as { cupboards?: Array<any> }).cupboards = (window as { cupboards?: Array<any> }).cupboards || [];
              (window as { cupboards?: Array<any> }).cupboards.push({
                shopId: obj.shopId,
                container: productContainer,
                productAreas: productAreas
              });
            }
          });

          // Add passport for indoor scene
          const passportSize = 100;
          const startX = width / 2;
          const startY = height / 2;
          const passport = this.add.container(startX, startY);
          passport.setDepth(1000);

          // Store passport reference globally
          (window as { passport?: Phaser.GameObjects.Container }).passport = passport;

          // Create exit door if specified in config
          let exitDoorRect: Phaser.GameObjects.Rectangle;
          if (exitDoor) {
            exitDoorRect = this.add.rectangle(
              exitDoor.position.x,
              exitDoor.position.y,
              exitDoor.width,
              exitDoor.height,
              0x8B4513
            );
            exitDoorRect.setOrigin(0.5, 0.5);
            exitDoorRect.setStrokeStyle(2, 0x5D3A1A);
            exitDoorRect.setDepth(100);
          } else {
            // Fallback to default exit door position
            exitDoorRect = this.add.rectangle(
              width - 75,
              height / 2,
              150,
              20,
              0x8B4513
            );
            exitDoorRect.setOrigin(0.5, 0.5);
            exitDoorRect.setStrokeStyle(2, 0x5D3A1A);
            exitDoorRect.setDepth(100);
          }
          (window as { exitDoor?: Phaser.GameObjects.Rectangle }).exitDoor = exitDoorRect;

          // Movement settings
          const speed = 20;
          const clickSpeed = 15;
          const minX = passportSize / 2;
          const maxX = width - passportSize / 2;
          const minY = passportSize / 2;
          const maxY = height - passportSize / 2;

          // Camera setup for indoor scene
          this.cameras.main.setBounds(0, 0, width, height);
          this.cameras.main.setZoom(1);
          this.cameras.main.centerOn(passport.x, passport.y);
          this.cameras.main.startFollow(passport, true, 0.05, 0.05);

          let targetX: number | null = null;
          let targetY: number | null = null;

          // Keyboard controls
          const cursors = this.input.keyboard!.createCursorKeys();

          // Create target line for click-to-move
          const targetLine = this.add.graphics();
          targetLine.setDepth(999);

          // Click-to-move handler
          this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) {
              targetX = Phaser.Math.Clamp(pointer.worldX, minX, maxX);
              targetY = Phaser.Math.Clamp(pointer.worldY, minY, maxY);
            }
          });

          // Scroll wheel handler for passport movement
          this.input.on('wheel', (pointer: Phaser.Input.Pointer, gameObjects: Phaser.GameObjects.GameObject[], deltaX: number, deltaY: number, deltaZ: number) => {
            const scrollSpeed = 10;
            // Clear any existing click-to-move target
            targetX = null;
            targetY = null;
            // Apply scroll movement
            passport.x = Phaser.Math.Clamp(passport.x - deltaX * scrollSpeed, minX, maxX);
            passport.y = Phaser.Math.Clamp(passport.y - deltaY * scrollSpeed, minY, maxY);
          });

          // Update loop for movement
          this.events.on('update', () => {
            let dx = 0;
            let dy = 0;

            // Arrow key movement
            if (cursors.left!.isDown) dx -= speed;
            if (cursors.right!.isDown) dx += speed;
            if (cursors.up!.isDown) dy -= speed;
            if (cursors.down!.isDown) dy += speed;

            // Click-to-move
            if (targetX !== null && targetY !== null) {
              const diffX = targetX - passport.x;
              const diffY = targetY - passport.y;
              const distance = Math.sqrt(diffX * diffX + diffY * diffY);

              if (distance > clickSpeed) {
                dx = (diffX / distance) * clickSpeed;
                dy = (diffY / distance) * clickSpeed;
              } else {
                passport.x = targetX;
                passport.y = targetY;
                targetX = null;
                targetY = null;
                dx = 0;
                dy = 0;
              }
            }

            if (dx !== 0 || dy !== 0) {
              const newX = Phaser.Math.Clamp(passport.x + dx, minX, maxX);
              const newY = Phaser.Math.Clamp(passport.y + dy, minY, maxY);

              // Check object collision using actual config dimensions
              const config = (window as { indoorConfig?: BuildingSceneConfig }).indoorConfig;
              let canMove = true;
              let isColliding = false;
              let collisionObj = null;

              if (config && config.objects && config.objects.length > 0) {
                for (const obj of config.objects) {
                  if (obj.collision) {
                    // Use actual width and height from config
                    const objWidth = obj.width;
                    const objHeight = obj.height;
                    const objX = obj.position.x;
                    const objY = obj.position.y;
                    const padding = obj.collisionPadding || 30; // Default 30px padding

                    // Account for rotation in collision bounds
                    let collisionWidth = objWidth + padding * 2;
                    let collisionHeight = objHeight + padding * 2;

                    // If rotated 90 degrees, swap width and height
                    if (obj.rotation === 1.5708 || obj.rotation === -1.5708) {
                      collisionWidth = objHeight + padding * 2;
                      collisionHeight = objWidth + padding * 2;
                    }

                    const objLeft = objX - collisionWidth / 2;
                    const objRight = objX + collisionWidth / 2;
                    const objTop = objY - collisionHeight / 2;
                    const objBottom = objY + collisionHeight / 2;

                    // Create passport bounds
                    const passportLeft = newX - passportSize / 2;
                    const passportRight = newX + passportSize / 2;
                    const passportTop = newY - passportSize / 2;
                    const passportBottom = newY + passportSize / 2;

                    // Check intersection
                    if (passportRight > objLeft &&
                        passportLeft < objRight &&
                        passportBottom > objTop &&
                        passportTop < objBottom) {
                      canMove = false;
                      isColliding = true;
                      collisionObj = obj;
                      break;
                    }
                  }
                }
              }

              // Play collision sound on first collision
              if (isColliding && !wasColliding) {
                const now = this.time.now;
                if (now - lastCollisionTime > collisionCooldown) {
                  this.sound.play('wood_hit', { volume: 0.5 });
                  lastCollisionTime = now;
                }
              }
              wasColliding = isColliding;

              if (canMove) {
                passport.x = newX;
                passport.y = newY;
              } else if (isColliding && collisionObj) {
                const now = this.time.now;
                // Only bounce if cooldown has passed
                if (now - lastBounceTime > bounceCooldown) {
                  const objX = collisionObj.position.x;
                  const objY = collisionObj.position.y;
                  const padding = collisionObj.collisionPadding || 30;

                  // Calculate object dimensions accounting for rotation and padding
                  let objWidth = collisionObj.width + padding * 2;
                  let objHeight = collisionObj.height + padding * 2;
                  if (collisionObj.rotation === 1.5708 || collisionObj.rotation === -1.5708) {
                    objWidth = collisionObj.height + padding * 2;
                    objHeight = collisionObj.width + padding * 2;
                  }

                  // Calculate which side of the object we're closest to
                  const currentX = passport.x;
                  const currentY = passport.y;

                  // Calculate distances to each edge (including padding)
                  const distLeft = Math.abs(currentX - (objX - objWidth / 2 - passportSize / 2));
                  const distRight = Math.abs(currentX - (objX + objWidth / 2 + passportSize / 2));
                  const distTop = Math.abs(currentY - (objY - objHeight / 2 - passportSize / 2));
                  const distBottom = Math.abs(currentY - (objY + objHeight / 2 + passportSize / 2));

                  // Find minimum distance to determine closest edge
                  const minDist = Math.min(distLeft, distRight, distTop, distBottom);

                  // Push passport out from the closest edge
                  const pushDistance = 10; // Extra push to ensure it's fully outside collision area

                  if (minDist === distLeft) {
                    passport.x = objX - objWidth / 2 - passportSize / 2 - pushDistance;
                  } else if (minDist === distRight) {
                    passport.x = objX + objWidth / 2 + passportSize / 2 + pushDistance;
                  } else if (minDist === distTop) {
                    passport.y = objY - objHeight / 2 - passportSize / 2 - pushDistance;
                  } else {
                    passport.y = objY + objHeight / 2 + passportSize / 2 + pushDistance;
                  }

                  // Clamp to world bounds
                  passport.x = Phaser.Math.Clamp(passport.x, minX, maxX);
                  passport.y = Phaser.Math.Clamp(passport.y, minY, maxY);

                  // Update bounce time
                  lastBounceTime = now;
                }
              }

              // Update React state
              const positionUpdate = new CustomEvent('passportPositionUpdate', {
                detail: {
                  x: newX,
                  y: newY,
                  cameraX: this.cameras.main.scrollX,
                  cameraY: this.cameras.main.scrollY
                }
              });
              window.dispatchEvent(positionUpdate);

              // Check exit door collision
              const exitDoorRef = (window as { exitDoor?: Phaser.GameObjects.Rectangle }).exitDoor;
              if (exitDoorRef) {
                const doorBounds = exitDoorRef.getBounds();
                if (Phaser.Geom.Rectangle.Contains(doorBounds, passport.x, passport.y)) {
                  // Play door sound
                  playSoundWithFallback(this, 'opening_door', 0.5);

                  // Show loading overlay
                  const setIsLoadingRef = (window as { setIsLoadingRef?: { current: (loading: boolean) => void } }).setIsLoadingRef;
                  if (setIsLoadingRef) setIsLoadingRef.current(true);

                  setCurrentScene('outdoor');
                  // Return in front of the building (position saved on entry)
                  if (doorPosition) {
                    setOutdoorPosition({
                      x: doorPosition.x,
                      y: doorPosition.y
                    });
                  } else {
                    // Fallback to default if no door position saved
                    setOutdoorPosition({ x: 5000, y: 5000 });
                  }

                  setTimeout(() => {
                    navigate('/world');
                  }, 500);
                }
              }
            }

            // Draw target line
            if (targetX !== null && targetY !== null) {
              targetLine.clear();
              targetLine.lineStyle(2, 0xffff00, 0.5);
              targetLine.beginPath();
              targetLine.moveTo(passport.x, passport.y);
              targetLine.lineTo(targetX, targetY);
              targetLine.strokePath();
            } else {
              targetLine.clear();
            }
          });
        }
      }
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [sceneName, navigate, setCurrentScene, doorPosition, setOutdoorPosition, user]);

  // Listen for passport position updates
  useEffect(() => {
    const handlePositionUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{ x: number; y: number; cameraX: number; cameraY: number }>;
      setPassportPosition({ x: customEvent.detail.x, y: customEvent.detail.y });
      setCameraPosition({ x: customEvent.detail.cameraX, y: customEvent.detail.cameraY });
    };

    window.addEventListener('passportPositionUpdate', handlePositionUpdate);
    return () => {
      window.removeEventListener('passportPositionUpdate', handlePositionUpdate);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gray-900">
      <div ref={containerRef} className="block" />
      <div
        className="pointer-events-none absolute z-50"
        style={{
          left: `${passportPosition.x - cameraPosition.x}px`,
          top: `${passportPosition.y - cameraPosition.y}px`,
          transform: 'translate(-50%, -50%)',
          width: 100,
          height: 100,
        }}
      >
        <PassportWithMode
          x={0}
          y={0}
          size={100}
          displayName={user?.displayName || user?.username}
        />
      </div>
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="text-white text-2xl">Loading...</div>
        </div>
      )}
    </div>
  );
}
