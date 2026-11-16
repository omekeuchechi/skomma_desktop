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
import { ROUTES } from '@constants/index';

export default function InnerBuilding() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { sceneName } = useParams<{ sceneName: string }>();
  const { setCurrentScene, doorPosition, setOutdoorPosition, setIndoorPosition, indoorPosition, setIndoorSceneName } = useWorldPositionStore();
  const { user } = useAuthStore();
  const [passportPosition, setPassportPosition] = useState({
    x: 5000,
    y: 5000
  });
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<string | null>(null);
  const [showDoorModal, setShowDoorModal] = useState(false);
  const setIsLoadingRef = useRef(setIsLoading);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    setIsLoadingRef.current = setIsLoading;
  }, [setIsLoading]);

  // Expose door modal state to Phaser scene
  useEffect(() => {
    (window as { showDoorModal?: boolean; setShowDoorModal?: (show: boolean) => void }).showDoorModal = showDoorModal;
    (window as { showDoorModal?: boolean; setShowDoorModal?: (show: boolean) => void }).setShowDoorModal = setShowDoorModal;
  }, [showDoorModal]);

  // Handle leaving the building
  const handleLeaveBuilding = () => {
    setShowDoorModal(false);
    setIsLoading(true);
    setCurrentScene('outdoor');
    setIndoorPosition({ x: 0, y: 0 });
    if (doorPosition) {
      setOutdoorPosition({
        x: doorPosition.x,
        y: doorPosition.y
      });
    } else {
      setOutdoorPosition({ x: 5000, y: 5000 });
    }
    setTimeout(() => {
      navigate('/world');
    }, 500);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !sceneName) return;

    // Get indoor scene configuration
    const indoorConfig = getIndoorSceneConfig(sceneName);
    if (!indoorConfig) {
      console.error(`No indoor configuration found for scene: ${sceneName}`);
      return;
    }

    // Update store with current indoor scene
    setIndoorSceneName(sceneName);
    setCurrentScene('indoor');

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

              // Calculate color variations for realistic wood effect
              const baseColor = parseInt(cupboardColor.replace('#', '0x'), 16);
              const darkerColor = Phaser.Display.Color.ValueToColor(baseColor).darken(30).color;
              const lighterColor = Phaser.Display.Color.ValueToColor(baseColor).lighten(15).color;
              const shadowColor = Phaser.Display.Color.ValueToColor(baseColor).darken(50).color;

              // Create container for cupboard parts to handle rotation
              const cupboardContainer = this.add.container(cupboardX, cupboardY);
              cupboardContainer.setRotation(rotation);

              // Create back panel with wood grain texture
              const backPanel = this.add.rectangle(
                0,
                0,
                cupboardWidth,
                cupboardHeight,
                baseColor
              );
              backPanel.setOrigin(0.5, 0.5);
              backPanel.setDepth(50);
              cupboardContainer.add(backPanel);

              // Add wood grain texture to back panel
              const woodGrain = this.add.graphics();
              woodGrain.lineStyle(1, lighterColor, 0.2);
              woodGrain.setDepth(51);
              const grainSpacing = 12;
              for (let y = -cupboardHeight / 2 + 10; y < cupboardHeight / 2 - 10; y += grainSpacing) {
                woodGrain.beginPath();
                woodGrain.moveTo(-cupboardWidth / 2 + 10, y);
                woodGrain.lineTo(cupboardWidth / 2 - 10, y);
                woodGrain.strokePath();
              }
              cupboardContainer.add(woodGrain);

              // Create shadow for depth effect
              const shadow = this.add.rectangle(
                4,
                4,
                cupboardWidth,
                cupboardHeight,
                shadowColor,
                0.3
              );
              shadow.setOrigin(0.5, 0.5);
              shadow.setDepth(49);
              cupboardContainer.add(shadow);

              // Create frame/border with more detail
              const frameColor = darkerColor;
              const frameThickness = 12;
              const innerFrameColor = Phaser.Display.Color.ValueToColor(baseColor).darken(15).color;

              // Outer frame (thicker)
              const outerFrameColor = Phaser.Display.Color.ValueToColor(baseColor).darken(40).color;

              // Top outer frame
              const topOuterFrame = this.add.rectangle(
                0,
                -cupboardHeight / 2 + frameThickness / 2,
                cupboardWidth + 4,
                frameThickness,
                outerFrameColor
              );
              topOuterFrame.setOrigin(0.5, 0.5);
              topOuterFrame.setDepth(51);
              cupboardContainer.add(topOuterFrame);

              // Bottom outer frame
              const bottomOuterFrame = this.add.rectangle(
                0,
                cupboardHeight / 2 - frameThickness / 2,
                cupboardWidth + 4,
                frameThickness,
                outerFrameColor
              );
              bottomOuterFrame.setOrigin(0.5, 0.5);
              bottomOuterFrame.setDepth(51);
              cupboardContainer.add(bottomOuterFrame);

              // Left outer frame
              const leftOuterFrame = this.add.rectangle(
                -cupboardWidth / 2 - frameThickness / 2,
                0,
                frameThickness,
                cupboardHeight + 4,
                outerFrameColor
              );
              leftOuterFrame.setOrigin(0.5, 0.5);
              leftOuterFrame.setDepth(51);
              cupboardContainer.add(leftOuterFrame);

              // Right outer frame
              const rightOuterFrame = this.add.rectangle(
                cupboardWidth / 2 + frameThickness / 2,
                0,
                frameThickness,
                cupboardHeight + 4,
                outerFrameColor
              );
              rightOuterFrame.setOrigin(0.5, 0.5);
              rightOuterFrame.setDepth(51);
              cupboardContainer.add(rightOuterFrame);

              // Inner frame (thinner, lighter)
              const innerFrameThickness = 6;

              // Top inner frame
              const topInnerFrame = this.add.rectangle(
                0,
                -cupboardHeight / 2 + frameThickness + innerFrameThickness / 2,
                cupboardWidth - frameThickness * 2,
                innerFrameThickness,
                innerFrameColor
              );
              topInnerFrame.setOrigin(0.5, 0.5);
              topInnerFrame.setDepth(52);
              cupboardContainer.add(topInnerFrame);

              // Bottom inner frame
              const bottomInnerFrame = this.add.rectangle(
                0,
                cupboardHeight / 2 - frameThickness - innerFrameThickness / 2,
                cupboardWidth - frameThickness * 2,
                innerFrameThickness,
                innerFrameColor
              );
              bottomInnerFrame.setOrigin(0.5, 0.5);
              bottomInnerFrame.setDepth(52);
              cupboardContainer.add(bottomInnerFrame);

              // Left inner frame
              const leftInnerFrame = this.add.rectangle(
                -cupboardWidth / 2 + frameThickness + innerFrameThickness / 2,
                0,
                innerFrameThickness,
                cupboardHeight - frameThickness * 2,
                innerFrameColor
              );
              leftInnerFrame.setOrigin(0.5, 0.5);
              leftInnerFrame.setDepth(52);
              cupboardContainer.add(leftInnerFrame);

              // Right inner frame
              const rightInnerFrame = this.add.rectangle(
                cupboardWidth / 2 - frameThickness - innerFrameThickness / 2,
                0,
                innerFrameThickness,
                cupboardHeight - frameThickness * 2,
                innerFrameColor
              );
              rightInnerFrame.setOrigin(0.5, 0.5);
              rightInnerFrame.setDepth(52);
              cupboardContainer.add(rightInnerFrame);

              // Create multiple shelves (3 shelves) with more detail
              const shelfCount = 3;
              const shelfHeight = (cupboardHeight - frameThickness * 2 - innerFrameThickness * 2) / shelfCount;
              const shelfThickness = 8;

              for (let i = 0; i < shelfCount; i++) {
                const shelfY = -cupboardHeight / 2 + frameThickness + innerFrameThickness + (shelfHeight * i) + shelfHeight / 2;

                // Main shelf
                const shelf = this.add.rectangle(
                  0,
                  shelfY,
                  cupboardWidth - frameThickness * 2 - innerFrameThickness * 2,
                  shelfThickness,
                  frameColor
                );
                shelf.setOrigin(0.5, 0.5);
                shelf.setDepth(53);
                cupboardContainer.add(shelf);

                // Shelf front edge (3D effect)
                const shelfFront = this.add.rectangle(
                  0,
                  shelfY + shelfThickness / 2,
                  cupboardWidth - frameThickness * 2 - innerFrameThickness * 2,
                  6,
                  outerFrameColor
                );
                shelfFront.setOrigin(0.5, 0.5);
                shelfFront.setDepth(54);
                cupboardContainer.add(shelfFront);

                // Shelf supports (vertical lines on sides)
                const supportWidth = 4;
                const supportHeight = shelfHeight - shelfThickness;

                // Left support
                const leftSupport = this.add.rectangle(
                  -cupboardWidth / 2 + frameThickness + innerFrameThickness + supportWidth / 2 + 10,
                  shelfY,
                  supportWidth,
                  supportHeight,
                  innerFrameColor
                );
                leftSupport.setOrigin(0.5, 0.5);
                leftSupport.setDepth(53);
                cupboardContainer.add(leftSupport);

                // Right support
                const rightSupport = this.add.rectangle(
                  cupboardWidth / 2 - frameThickness - innerFrameThickness - supportWidth / 2 - 10,
                  shelfY,
                  supportWidth,
                  supportHeight,
                  innerFrameColor
                );
                rightSupport.setOrigin(0.5, 0.5);
                rightSupport.setDepth(53);
                cupboardContainer.add(rightSupport);
              }

              // Add corner molding (decorative corners)
              const cornerSize = 20;
              const cornerColor = lighterColor;

              // Top-left corner
              const topLeftCorner = this.add.rectangle(
                -cupboardWidth / 2 + cornerSize / 2,
                -cupboardHeight / 2 + cornerSize / 2,
                cornerSize,
                cornerSize,
                cornerColor
              );
              topLeftCorner.setOrigin(0.5, 0.5);
              topLeftCorner.setDepth(55);
              cupboardContainer.add(topLeftCorner);

              // Top-right corner
              const topRightCorner = this.add.rectangle(
                cupboardWidth / 2 - cornerSize / 2,
                -cupboardHeight / 2 + cornerSize / 2,
                cornerSize,
                cornerSize,
                cornerColor
              );
              topRightCorner.setOrigin(0.5, 0.5);
              topRightCorner.setDepth(55);
              cupboardContainer.add(topRightCorner);

              // Bottom-left corner
              const bottomLeftCorner = this.add.rectangle(
                -cupboardWidth / 2 + cornerSize / 2,
                cupboardHeight / 2 - cornerSize / 2,
                cornerSize,
                cornerSize,
                cornerColor
              );
              bottomLeftCorner.setOrigin(0.5, 0.5);
              bottomLeftCorner.setDepth(55);
              cupboardContainer.add(bottomLeftCorner);

              // Bottom-right corner
              const bottomRightCorner = this.add.rectangle(
                cupboardWidth / 2 - cornerSize / 2,
                cupboardHeight / 2 - cornerSize / 2,
                cornerSize,
                cornerSize,
                cornerColor
              );
              bottomRightCorner.setOrigin(0.5, 0.5);
              bottomRightCorner.setDepth(55);
              cupboardContainer.add(bottomRightCorner);

              // Create container for product display areas
              const productContainer = this.add.container(0, 0);
              productContainer.setDepth(54);
              cupboardContainer.add(productContainer);

              // Define product display areas for each shelf
              const productAreas = [];
              for (let i = 0; i < shelfCount; i++) {
                const shelfY = -cupboardHeight / 2 + frameThickness + (shelfHeight * i) + shelfHeight / 2;
                const shelfTop = shelfY - shelfThickness / 2;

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
              const cupboards = (window as { cupboards?: Array<any> }).cupboards || [];
              (window as { cupboards?: Array<any> }).cupboards = cupboards;
              cupboards.push({
                shopId: obj.shopId,
                container: productContainer,
                productAreas: productAreas
              });
            }
          });

          // Add passport for indoor scene
          const passportSize = 100;
          // Use stored indoor position if available, otherwise spawn 30px in front of the exit door
          let startX, startY;
          if (indoorPosition.x !== 0 || indoorPosition.y !== 0) {
            startX = indoorPosition.x;
            startY = indoorPosition.y;
          } else if (exitDoor) {
            // Spawn 30px in front of the door, accounting for rotation
            const doorRotation = exitDoor.rotation || 0;
            const spawnDistance = exitDoor.width / 2 + passportSize / 2 + 30;

            // Calculate spawn position based on door rotation
            if (doorRotation === 0) {
              // Door facing right (default) - spawn to the left
              startX = exitDoor.position.x - spawnDistance;
              startY = exitDoor.position.y;
            } else if (doorRotation === 1.5708) {
              // Door rotated 90 degrees (facing down) - spawn above
              startX = exitDoor.position.x;
              startY = exitDoor.position.y - spawnDistance;
            } else if (doorRotation === -1.5708) {
              // Door rotated -90 degrees (facing up) - spawn below
              startX = exitDoor.position.x;
              startY = exitDoor.position.y + spawnDistance;
            } else {
              // Generic rotation calculation
              startX = exitDoor.position.x - Math.cos(doorRotation) * spawnDistance;
              startY = exitDoor.position.y - Math.sin(doorRotation) * spawnDistance;
            }
          } else {
            // Fallback to center of room
            startX = width / 2;
            startY = height / 2;
          }
          const passport = this.add.container(startX, startY);
          passport.setDepth(1000);

          // Store passport reference globally
          (window as { passport?: Phaser.GameObjects.Container }).passport = passport;

          // Create exit door if specified in config
          let exitDoorRect: Phaser.GameObjects.Container;
          if (exitDoor) {
            // Create realistic door with frame and details
            const doorWidth = exitDoor.width;
            const doorHeight = exitDoor.height;
            const doorX = exitDoor.position.x;
            const doorY = exitDoor.position.y;
            const doorRotation = exitDoor.rotation || 0;

            exitDoorRect = this.add.container(doorX, doorY);
            exitDoorRect.setRotation(doorRotation);

            // Door colors
            const doorColor = 0x5D4037;
            const doorFrameColor = 0x3E2723;
            const doorLightColor = 0x8D6E63;
            const handleColor = 0xFFD700;

            // Door frame (outer)
            const frameThickness = 10;
            const doorFrame = this.add.rectangle(
              0,
              0,
              doorWidth + frameThickness * 2,
              doorHeight + frameThickness * 2,
              doorFrameColor
            );
            doorFrame.setOrigin(0.5, 0.5);
            doorFrame.setDepth(98);
            exitDoorRect.add(doorFrame);

            // Main door panel
            const doorPanel = this.add.rectangle(
              0,
              0,
              doorWidth,
              doorHeight,
              doorColor
            );
            doorPanel.setOrigin(0.5, 0.5);
            doorPanel.setDepth(99);
            exitDoorRect.add(doorPanel);

            // Add wood grain texture to door
            const doorGrain = this.add.graphics();
            doorGrain.lineStyle(1, doorLightColor, 0.15);
            doorGrain.setDepth(100);
            const grainSpacing = 8;
            for (let y = -doorHeight / 2 + 10; y < doorHeight / 2 - 10; y += grainSpacing) {
              doorGrain.beginPath();
              doorGrain.moveTo(-doorWidth / 2 + 10, y);
              doorGrain.lineTo(doorWidth / 2 - 10, y);
              doorGrain.strokePath();
            }
            exitDoorRect.add(doorGrain);

            // Door inner frame (panels)
            const innerFrameThickness = 4;
            const panelMargin = 15;

            // Top panel frame
            const topPanelFrame = this.add.rectangle(
              0,
              -doorHeight / 4,
              doorWidth - panelMargin * 2,
              innerFrameThickness,
              doorLightColor
            );
            topPanelFrame.setOrigin(0.5, 0.5);
            topPanelFrame.setDepth(100);
            exitDoorRect.add(topPanelFrame);

            // Bottom panel frame
            const bottomPanelFrame = this.add.rectangle(
              0,
              doorHeight / 4,
              doorWidth - panelMargin * 2,
              innerFrameThickness,
              doorLightColor
            );
            bottomPanelFrame.setOrigin(0.5, 0.5);
            bottomPanelFrame.setDepth(100);
            exitDoorRect.add(bottomPanelFrame);

            // Vertical panel divider
            const verticalDivider = this.add.rectangle(
              0,
              0,
              innerFrameThickness,
              doorHeight - panelMargin * 2,
              doorLightColor
            );
            verticalDivider.setOrigin(0.5, 0.5);
            verticalDivider.setDepth(100);
            exitDoorRect.add(verticalDivider);

            // Door handle
            const handleSize = 8;
            const handleX = doorWidth / 2 - 20;
            const handle = this.add.rectangle(
              handleX,
              0,
              handleSize,
              handleSize * 2,
              handleColor
            );
            handle.setOrigin(0.5, 0.5);
            handle.setDepth(101);
            exitDoorRect.add(handle);

            // Handle glow effect
            const handleGlow = this.add.rectangle(
              handleX,
              0,
              handleSize + 4,
              handleSize * 2 + 4,
              handleColor,
              0.3
            );
            handleGlow.setOrigin(0.5, 0.5);
            handleGlow.setDepth(100);
            exitDoorRect.add(handleGlow);

            // Add subtle animation to handle glow
            this.tweens.add({
              targets: handleGlow,
              alpha: 0.5,
              duration: 1500,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut'
            });

            // Add door shadow for depth
            const doorShadow = this.add.rectangle(
              3,
              3,
              doorWidth + frameThickness * 2,
              doorHeight + frameThickness * 2,
              0x000000,
              0.2
            );
            doorShadow.setOrigin(0.5, 0.5);
            doorShadow.setDepth(97);
            exitDoorRect.add(doorShadow);

            exitDoorRect.setDepth(100);

            // Add subtle door movement animation (slight breathing effect)
            this.tweens.add({
              targets: exitDoorRect,
              scaleX: 1.02,
              duration: 2000,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut'
            });
          } else {
            // Fallback to default exit door position
            exitDoorRect = this.add.container(width - 75, height / 2);

            const doorWidth = 150;
            const doorHeight = 20;
            const doorColor = 0x8B4513;

            const doorPanel = this.add.rectangle(
              0,
              0,
              doorWidth,
              doorHeight,
              doorColor
            );
            doorPanel.setOrigin(0.5, 0.5);
            doorPanel.setStrokeStyle(2, 0x5D3A1A);
            doorPanel.setDepth(100);
            exitDoorRect.add(doorPanel);

            exitDoorRect.setDepth(100);
          }
          (window as { exitDoor?: Phaser.GameObjects.Container }).exitDoor = exitDoorRect;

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

          // Broadcast initial position to React after camera is set up
          window.dispatchEvent(
            new CustomEvent('passportPositionUpdate', {
              detail: {
                x: passport.x,
                y: passport.y,
                cameraX: this.cameras.main.scrollX,
                cameraY: this.cameras.main.scrollY,
              },
            })
          );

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
                // Update indoor position in store
                setIndoorPosition({ x: newX, y: newY });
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
              const exitDoorRef = (window as { exitDoor?: Phaser.GameObjects.Container }).exitDoor;
              const setShowDoorModal = (window as { setShowDoorModal?: (show: boolean) => void }).setShowDoorModal;
              if (exitDoorRef) {
                const doorBounds = exitDoorRef.getBounds();
                if (Phaser.Geom.Rectangle.Contains(doorBounds, passport.x, passport.y)) {
                  // Only show modal if not already showing
                  const showDoorModal = (window as { showDoorModal?: boolean }).showDoorModal;
                  if (!showDoorModal && setShowDoorModal) {
                    // Play door sound
                    playSoundWithFallback(this, 'opening_door', 0.5);
                    // Show modal
                    setShowDoorModal(true);
                    // Move passport back slightly to prevent continuous collision
                    passport.x = newX - dx;
                    passport.y = newY - dy;
                  }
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
  }, [sceneName, navigate, setCurrentScene, doorPosition, setOutdoorPosition, setIndoorPosition, setIndoorSceneName, user]);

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
      // Reset indoor position when leaving the building
      setIndoorPosition({ x: 0, y: 0 });
    };
  }, [setIndoorPosition]);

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

      {/* Menu Button */}
      <button
        onClick={() => setIsMenuOpen(true)}
        className="absolute top-4 right-4 z-50 bg-gray-800 hover:bg-gray-700 text-white p-3 rounded-lg shadow-lg transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Menu</h2>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => setActiveOverlay('help')}
                className="flex items-center gap-4 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-blue-400"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <span className="text-white text-lg">Help</span>
              </button>

              <button
                onClick={() => setActiveOverlay('settings')}
                className="flex items-center gap-4 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-green-400"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                <span className="text-white text-lg">Settings</span>
              </button>

              <button
                onClick={() => setActiveOverlay('reportBug')}
                className="flex items-center gap-4 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-red-400"
                >
                  <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                </svg>
                <span className="text-white text-lg">Report Bug</span>
              </button>

              <button
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-4 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-yellow-400"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span className="text-white text-lg">Back</span>
              </button>

              <button
                onClick={() => navigate(ROUTES.home)}
                className="flex items-center gap-4 p-4 bg-red-700 hover:bg-red-600 rounded-lg transition-colors text-left"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span className="text-white text-lg">Exit 2D World</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-overlays */}
      {activeOverlay === 'help' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
          <div className="bg-gray-800 rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Help</h2>
              <button
                onClick={() => setActiveOverlay(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="text-gray-300 space-y-4">
              <p>Use arrow keys or click to move your passport.</p>
              <p>Click on doors to enter buildings.</p>
              <p>Use the scroll wheel to navigate.</p>
            </div>
          </div>
        </div>
      )}

      {activeOverlay === 'settings' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
          <div className="bg-gray-800 rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Settings</h2>
              <button
                onClick={() => setActiveOverlay(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="text-gray-300">
              <p>Settings coming soon...</p>
            </div>
          </div>
        </div>
      )}

      {activeOverlay === 'reportBug' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
          <div className="bg-gray-800 rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Report Bug</h2>
              <button
                onClick={() => setActiveOverlay(null)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="text-gray-300">
              <p>Bug reporting coming soon...</p>
            </div>
          </div>
        </div>
      )}

      {/* Door Exit Modal */}
      {showDoorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[70]">
          <div className="bg-gray-800 rounded-xl p-8 max-w-sm w-full mx-4 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Leave Building?</h2>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleLeaveBuilding}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-semibold"
              >
                Leave Building
              </button>
              <button
                onClick={() => setShowDoorModal(false)}
                className="w-full py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-semibold"
              >
                Stay
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="text-white text-2xl flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            <div>Loading...</div>
          </div>
        </div>
      )}
    </div>
  );
}
