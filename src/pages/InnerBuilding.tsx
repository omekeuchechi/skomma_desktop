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
  const [showChairModal, setShowChairModal] = useState(false);
  const [pendingChairPosition, setPendingChairPosition] = useState<{ x: number; y: number } | null>(null);
  const [isSeated, setIsSeated] = useState(false);
  const setIsLoadingRef = useRef(setIsLoading);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    setIsLoadingRef.current = setIsLoading;
  }, [setIsLoading]);

  // Expose door modal state to Phaser scene
  useEffect(() => {
    (window as { showDoorModal?: boolean; setShowDoorModal?: (show: boolean) => void }).showDoorModal = showDoorModal;
    (window as { showDoorModal?: boolean; setShowDoorModal?: (show: boolean) => void }).setShowDoorModal = setShowDoorModal;
    (window as { showChairModal?: boolean; setShowChairModal?: (show: boolean) => void }).showChairModal = showChairModal;
    (window as { showChairModal?: boolean; setShowChairModal?: (show: boolean) => void }).setShowChairModal = setShowChairModal;
    (window as { pendingChairPosition?: any; setPendingChairPosition?: (pos: any) => void }).pendingChairPosition = pendingChairPosition;
    (window as { pendingChairPosition?: any; setPendingChairPosition?: (pos: any) => void }).setPendingChairPosition = setPendingChairPosition;
    (window as { isSeated?: boolean; setIsSeated?: (seated: boolean) => void }).isSeated = isSeated;
    (window as { isSeated?: boolean; setIsSeated?: (seated: boolean) => void }).setIsSeated = setIsSeated;
    (window as { handleStayInBuilding?: () => void }).handleStayInBuilding = handleStayInBuilding;
  }, [showDoorModal, showChairModal, pendingChairPosition, isSeated]);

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

  // Handle seating on chair
  const handleSeat = () => {
    setShowChairModal(false);
    setIsSeated(true);
    if (pendingChairPosition) {
      setIndoorPosition(pendingChairPosition);
    }
  };

  const handleMoveOn = () => {
    setShowChairModal(false);
    setPendingChairPosition(null);
  };

  const handleStandUp = () => {
    setIsSeated(false);
  };

  const handleStayInBuilding = () => {
    setShowDoorModal(false);

    // Move passport away from the door after modal closes
    setTimeout(() => {
      const passport = (window as { passport?: Phaser.GameObjects.Container }).passport;
      const exitDoor = (window as { exitDoor?: Phaser.GameObjects.Container }).exitDoor;

      if (passport && exitDoor) {
        const doorX = exitDoor.x;
        const doorY = exitDoor.y;
        const passportX = passport.x;
        const passportY = passport.y;

        // Calculate direction from door to passport
        const dx = passportX - doorX;
        const dy = passportY - doorY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Normalize and move away
        if (distance > 0) {
          const targetX = doorX + (dx / distance) * 150;
          const targetY = doorY + (dy / distance) * 150;

          // Animate passport movement
          const scene = passport.scene as Phaser.Scene;
          scene.tweens.add({
            targets: passport,
            x: targetX,
            y: targetY,
            duration: 300,
            ease: 'Power2.easeOut'
          });
        }
      }
    }, 100);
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

          // Create particle texture for door VFX
          const graphics = this.add.graphics();
          graphics.fillStyle(0xFFFFE0, 1);
          graphics.fillCircle(8, 8, 8);
          graphics.generateTexture('doorParticle', 16, 16);
          graphics.destroy();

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
              const furnitureType = obj.furnitureType || 'table';
              const furnitureColor = parseInt(obj.color.replace('#', '0x'), 16);
              const furnitureWidth = obj.width;
              const furnitureHeight = obj.height;
              const furnitureX = obj.position.x;
              const furnitureY = obj.position.y;
              const rotation = obj.rotation || 0;

              // Calculate color variations
              const darkerColor = Phaser.Display.Color.ValueToColor(furnitureColor).darken(30).color;
              const lighterColor = Phaser.Display.Color.ValueToColor(furnitureColor).lighten(20).color;

              // Create container for furniture parts to handle rotation
              const furnitureContainer = this.add.container(furnitureX, furnitureY);
              furnitureContainer.setRotation(rotation);

              let collisionRect: Phaser.GameObjects.Rectangle | null = null;

              switch (furnitureType) {
                case 'table':
                  // Standard rectangular table with 4 legs
                  const tableTop = this.add.rectangle(0, 0, furnitureWidth, furnitureHeight, furnitureColor);
                  tableTop.setOrigin(0.5, 0.5);
                  tableTop.setDepth(50);
                  furnitureContainer.add(tableTop);

                  // Wood grain
                  const tableGrain = this.add.graphics();
                  tableGrain.lineStyle(1, lighterColor, 0.3);
                  tableGrain.setDepth(51);
                  const grainSpacing = 15;
                  for (let y = -furnitureHeight / 2 + 10; y < furnitureHeight / 2 - 10; y += grainSpacing) {
                    tableGrain.beginPath();
                    tableGrain.moveTo(-furnitureWidth / 2 + 10, y);
                    tableGrain.lineTo(furnitureWidth / 2 - 10, y);
                    tableGrain.strokePath();
                  }
                  for (let x = -furnitureWidth / 2 + 10; x < furnitureWidth / 2 - 10; x += grainSpacing) {
                    tableGrain.beginPath();
                    tableGrain.moveTo(x, -furnitureHeight / 2 + 10);
                    tableGrain.lineTo(x, furnitureHeight / 2 - 10);
                    tableGrain.strokePath();
                  }
                  furnitureContainer.add(tableGrain);

                  // Rim
                  const rimThickness = 8;
                  const rim = this.add.rectangle(0, 0, furnitureWidth + rimThickness, furnitureHeight + rimThickness, darkerColor);
                  rim.setOrigin(0.5, 0.5);
                  rim.setDepth(49);
                  furnitureContainer.add(rim);

                  // 4 legs
                  const legWidth = 10;
                  const legHeight = 30;
                  const legOffsetX = furnitureWidth / 2 - legWidth;
                  const legOffsetY = furnitureHeight / 2;
                  const legPositions = [
                    { x: -legOffsetX, y: legOffsetY + legHeight / 2 },
                    { x: legOffsetX, y: legOffsetY + legHeight / 2 },
                    { x: -legOffsetX, y: -legOffsetY + legHeight / 2 },
                    { x: legOffsetX, y: -legOffsetY + legHeight / 2 }
                  ];
                  legPositions.forEach(pos => {
                    const leg = this.add.rectangle(pos.x, pos.y, legWidth, legHeight, darkerColor);
                    leg.setOrigin(0.5, 0.5);
                    leg.setDepth(48);
                    furnitureContainer.add(leg);
                  });

                  collisionRect = tableTop;
                  break;

                case 'system_setup_table':
                  // Computer desk with monitor, keyboard, and chair
                  // For top-down view: desk is a rectangle, monitor at "top" (negative Y),
                  // keyboard/mouse in center, chair at "bottom" (positive Y)
                  const deskTop = this.add.rectangle(0, 0, furnitureWidth, furnitureHeight, furnitureColor);
                  deskTop.setOrigin(0.5, 0.5);
                  deskTop.setDepth(50);
                  furnitureContainer.add(deskTop);

                  // Desk grain
                  const deskGrain = this.add.graphics();
                  deskGrain.lineStyle(1, lighterColor, 0.25);
                  deskGrain.setDepth(51);
                  for (let y = -furnitureHeight / 2 + 10; y < furnitureHeight / 2 - 10; y += 20) {
                    deskGrain.beginPath();
                    deskGrain.moveTo(-furnitureWidth / 2 + 10, y);
                    deskGrain.lineTo(furnitureWidth / 2 - 10, y);
                    deskGrain.strokePath();
                  }
                  furnitureContainer.add(deskGrain);

                  // Desk edge trim
                  const deskTrim = this.add.rectangle(0, 0, furnitureWidth + 6, furnitureHeight + 6, darkerColor);
                  deskTrim.setOrigin(0.5, 0.5);
                  deskTrim.setDepth(49);
                  furnitureContainer.add(deskTrim);

                  // Monitor (screen) - positioned at top of desk in top-down view
                  const monitorWidth = 100;
                  const monitorHeight = 60;
                  const monitorX = 0;
                  const monitorY = -furnitureHeight / 2 + monitorHeight / 2 + 10;

                  // Monitor stand (visible as small rectangle in top-down)
                  const monitorStand = this.add.rectangle(monitorX, monitorY + monitorHeight / 2 + 5, 15, 10, 0x333333);
                  monitorStand.setOrigin(0.5, 0.5);
                  monitorStand.setDepth(52);
                  furnitureContainer.add(monitorStand);

                  // Monitor screen (dark rectangle in top-down view)
                  const monitorScreen = this.add.rectangle(monitorX, monitorY, monitorWidth, monitorHeight, 0x1a1a1a);
                  monitorScreen.setOrigin(0.5, 0.5);
                  monitorScreen.setDepth(53);
                  furnitureContainer.add(monitorScreen);

                  // Monitor bezel
                  const monitorBezel = this.add.rectangle(monitorX, monitorY, monitorWidth + 6, monitorHeight + 6, 0x222222);
                  monitorBezel.setOrigin(0.5, 0.5);
                  monitorBezel.setDepth(52);
                  furnitureContainer.add(monitorBezel);

                  // Screen glow VFX (animated light)
                  const screenGlow = this.add.rectangle(monitorX, monitorY, monitorWidth - 8, monitorHeight - 8, 0x4a90e2);
                  screenGlow.setOrigin(0.5, 0.5);
                  screenGlow.setAlpha(0.3);
                  screenGlow.setDepth(54);
                  furnitureContainer.add(screenGlow);

                  // Animate screen glow (breathing effect)
                  this.tweens.add({
                    targets: screenGlow,
                    alpha: 0.5,
                    duration: 2000,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                  });

                  // Screen light reflection
                  const screenReflection = this.add.rectangle(monitorX - 15, monitorY - 10, 25, 15, 0xFFFFFF);
                  screenReflection.setOrigin(0.5, 0.5);
                  screenReflection.setAlpha(0.1);
                  screenReflection.setDepth(55);
                  furnitureContainer.add(screenReflection);

                  // Ambient light rays from screen (radiating outward)
                  const lightRays = this.add.graphics();
                  lightRays.setDepth(56);
                  lightRays.lineStyle(2, 0x4a90e2, 0.15);
                  for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    const rayLength = 50;
                    lightRays.beginPath();
                    lightRays.moveTo(monitorX, monitorY);
                    lightRays.lineTo(
                      monitorX + Math.cos(angle) * rayLength,
                      monitorY + Math.sin(angle) * rayLength
                    );
                    lightRays.strokePath();
                  }
                  furnitureContainer.add(lightRays);

                  // Animate light rays
                  this.tweens.add({
                    targets: lightRays,
                    alpha: 0.25,
                    duration: 1500,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                  });

                  // Keyboard - centered on desk
                  const keyboardWidth = 80;
                  const keyboardHeight = 25;
                  const keyboard = this.add.rectangle(0, 10, keyboardWidth, keyboardHeight, 0x2a2a2a);
                  keyboard.setOrigin(0.5, 0.5);
                  keyboard.setDepth(53);
                  furnitureContainer.add(keyboard);

                  // Keyboard keys (simplified)
                  const keyRows = 3;
                  const keysPerRow = 8;
                  const keySize = 7;
                  const keySpacing = 2;
                  for (let row = 0; row < keyRows; row++) {
                    for (let col = 0; col < keysPerRow; col++) {
                      const keyX = -keyboardWidth / 2 + 8 + col * (keySize + keySpacing);
                      const keyY = -keyboardHeight / 2 + 4 + row * (keySize + keySpacing);
                      const key = this.add.rectangle(keyX, keyY, keySize, keySize, 0x3a3a3a);
                      key.setOrigin(0.5, 0.5);
                      key.setDepth(54);
                      furnitureContainer.add(key);
                    }
                  }

                  // Mouse - to the right of keyboard
                  const mouse = this.add.ellipse(keyboardWidth / 2 + 25, 10, 10, 14, 0x2a2a2a);
                  mouse.setOrigin(0.5, 0.5);
                  mouse.setDepth(53);
                  furnitureContainer.add(mouse);

                  // Mouse pad
                  const mousePad = this.add.ellipse(keyboardWidth / 2 + 25, 10, 20, 25, 0x1a1a1a);
                  mousePad.setOrigin(0.5, 0.5);
                  mousePad.setDepth(52);
                  furnitureContainer.add(mousePad);

                  // Chair (positioned below desk in top-down view)
                  const chairOffsetY = furnitureHeight / 2 + 30;
                  const officeSeatWidth = 45;
                  const officeSeatHeight = 12;
                  const officeBackrestHeight = 35;

                  // Chair seat (circle in top-down view)
                  const chairSeat = this.add.circle(0, chairOffsetY, officeSeatWidth / 2, 0x4a4a4a);
                  chairSeat.setOrigin(0.5, 0.5);
                  chairSeat.setDepth(57);
                  furnitureContainer.add(chairSeat);

                  // Chair backrest (rectangle behind seat)
                  const chairBackrest = this.add.rectangle(0, chairOffsetY - officeBackrestHeight / 2, officeSeatWidth, officeBackrestHeight, 0x4a4a4a);
                  chairBackrest.setOrigin(0.5, 0.5);
                  chairBackrest.setDepth(57);
                  furnitureContainer.add(chairBackrest);

                  // Chair backrest mesh
                  const chairMesh = this.add.graphics();
                  chairMesh.lineStyle(1, 0x3a3a3a, 0.5);
                  chairMesh.setDepth(58);
                  for (let y = chairOffsetY - officeBackrestHeight; y < chairOffsetY; y += 6) {
                    chairMesh.beginPath();
                    chairMesh.moveTo(-officeSeatWidth / 2 + 5, y);
                    chairMesh.lineTo(officeSeatWidth / 2 - 5, y);
                    chairMesh.strokePath();
                  }
                  furnitureContainer.add(chairMesh);

                  // Chair armrests (circles on sides in top-down)
                  const officeArmrestRadius = 6;
                  const officeLeftArmrest = this.add.circle(-officeSeatWidth / 2 - officeArmrestRadius, chairOffsetY - 5, officeArmrestRadius, 0x3a3a3a);
                  officeLeftArmrest.setOrigin(0.5, 0.5);
                  officeLeftArmrest.setDepth(57);
                  furnitureContainer.add(officeLeftArmrest);

                  const officeRightArmrest = this.add.circle(officeSeatWidth / 2 + officeArmrestRadius, chairOffsetY - 5, officeArmrestRadius, 0x3a3a3a);
                  officeRightArmrest.setOrigin(0.5, 0.5);
                  officeRightArmrest.setDepth(57);
                  furnitureContainer.add(officeRightArmrest);

                  // Chair central stand pole (small circle)
                  const chairStand = this.add.circle(0, chairOffsetY + officeSeatHeight / 2 + 10, 5, 0x333333);
                  chairStand.setOrigin(0.5, 0.5);
                  chairStand.setDepth(56);
                  furnitureContainer.add(chairStand);

                  // Chair base (5-point star, visible as small circle in top-down)
                  const chairBaseRadius = 15;
                  const chairBase = this.add.circle(0, chairOffsetY + officeSeatHeight / 2 + 18, chairBaseRadius, 0x333333);
                  chairBase.setOrigin(0.5, 0.5);
                  chairBase.setDepth(55);
                  furnitureContainer.add(chairBase);

                  // Chair base wheels (visible as small circles)
                  const wheelCount = 5;
                  const wheelRadius = 3;
                  for (let i = 0; i < wheelCount; i++) {
                    const angle = (i / wheelCount) * Math.PI * 2;
                    const wheelX = Math.cos(angle) * chairBaseRadius;
                    const wheelY = Math.sin(angle) * chairBaseRadius;
                    const wheel = this.add.circle(wheelX, wheelY, wheelRadius, 0x222222);
                    wheel.setOrigin(0.5, 0.5);
                    wheel.setDepth(54);
                    furnitureContainer.add(wheel);
                  }

                  // Desk legs (4 corners)
                  const deskLegWidth = 10;
                  const deskLegHeight = 25;
                  const deskLegOffsetX = furnitureWidth / 2 - deskLegWidth - 10;
                  const deskLegOffsetY = furnitureHeight / 2 - deskLegHeight - 10;

                  const frontLegLeft = this.add.rectangle(-deskLegOffsetX, deskLegOffsetY, deskLegWidth, deskLegHeight, darkerColor);
                  frontLegLeft.setOrigin(0.5, 0.5);
                  frontLegLeft.setDepth(48);
                  furnitureContainer.add(frontLegLeft);

                  const frontLegRight = this.add.rectangle(deskLegOffsetX, deskLegOffsetY, deskLegWidth, deskLegHeight, darkerColor);
                  frontLegRight.setOrigin(0.5, 0.5);
                  frontLegRight.setDepth(48);
                  furnitureContainer.add(frontLegRight);

                  const backLegLeft = this.add.rectangle(-deskLegOffsetX, -deskLegOffsetY, deskLegWidth, deskLegHeight, darkerColor);
                  backLegLeft.setOrigin(0.5, 0.5);
                  backLegLeft.setDepth(48);
                  furnitureContainer.add(backLegLeft);

                  const backLegRight = this.add.rectangle(deskLegOffsetX, -deskLegOffsetY, deskLegWidth, deskLegHeight, darkerColor);
                  backLegRight.setOrigin(0.5, 0.5);
                  backLegRight.setDepth(48);
                  furnitureContainer.add(backLegRight);

                  collisionRect = deskTop;
                  break;

                case 'chair':
                  // Basic chair with backrest
                  const seatWidth = furnitureWidth;
                  const seatHeight = furnitureHeight * 0.4;
                  const backrestHeight = furnitureHeight * 0.6;

                  // Seat
                  const seat = this.add.rectangle(0, seatHeight / 2, seatWidth, seatHeight, furnitureColor);
                  seat.setOrigin(0.5, 0.5);
                  seat.setDepth(50);
                  furnitureContainer.add(seat);

                  // Mark chair as interactable
                  seat.setData('isChair', true);
                  seat.setData('chairPosition', { x: furnitureX, y: furnitureY });

                  // Backrest
                  const backrest = this.add.rectangle(0, -backrestHeight / 2, seatWidth, backrestHeight, furnitureColor);
                  backrest.setOrigin(0.5, 0.5);
                  backrest.setDepth(51);
                  furnitureContainer.add(backrest);

                  // Backrest slats
                  const slatCount = 4;
                  const slatSpacing = seatWidth / (slatCount + 1);
                  for (let i = 1; i <= slatCount; i++) {
                    const slat = this.add.rectangle(-seatWidth / 2 + slatSpacing * i, -backrestHeight / 2, 3, backrestHeight - 10, darkerColor);
                    slat.setOrigin(0.5, 0.5);
                    slat.setDepth(52);
                    furnitureContainer.add(slat);
                  }

                  // Chair legs (4)
                  const chairLegWidth = 6;
                  const chairLegHeight = 25;
                  const chairLegOffsetX = seatWidth / 2 - chairLegWidth - 5;
                  const chairLegOffsetY = seatHeight / 2;
                  const chairLegPositions = [
                    { x: -chairLegOffsetX, y: chairLegOffsetY + chairLegHeight / 2 },
                    { x: chairLegOffsetX, y: chairLegOffsetY + chairLegHeight / 2 },
                    { x: -chairLegOffsetX, y: -chairLegOffsetY + chairLegHeight / 2 },
                    { x: chairLegOffsetX, y: -chairLegOffsetY + chairLegHeight / 2 }
                  ];
                  chairLegPositions.forEach(pos => {
                    const leg = this.add.rectangle(pos.x, pos.y, chairLegWidth, chairLegHeight, darkerColor);
                    leg.setOrigin(0.5, 0.5);
                    leg.setDepth(48);
                    furnitureContainer.add(leg);
                  });

                  collisionRect = seat;
                  break;

                case 'long_perfect_chair':
                  // Elegant long chair/sofa
                  const sofaBaseWidth = furnitureWidth;
                  const sofaBaseHeight = furnitureHeight * 0.35;
                  const sofaBackHeight = furnitureHeight * 0.65;

                  // Base/cushion
                  const sofaBase = this.add.rectangle(0, sofaBaseHeight / 2, sofaBaseWidth, sofaBaseHeight, furnitureColor);
                  sofaBase.setOrigin(0.5, 0.5);
                  sofaBase.setDepth(50);
                  furnitureContainer.add(sofaBase);

                  // Cushion lines
                  const cushionLines = this.add.graphics();
                  cushionLines.lineStyle(2, darkerColor, 0.4);
                  cushionLines.setDepth(51);
                  const cushionCount = 3;
                  const cushionWidth = sofaBaseWidth / cushionCount;
                  for (let i = 1; i < cushionCount; i++) {
                    cushionLines.beginPath();
                    cushionLines.moveTo(-sofaBaseWidth / 2 + cushionWidth * i, -sofaBaseHeight / 2 + 5);
                    cushionLines.lineTo(-sofaBaseWidth / 2 + cushionWidth * i, sofaBaseHeight / 2 - 5);
                    cushionLines.strokePath();
                  }
                  furnitureContainer.add(cushionLines);

                  // Backrest
                  const sofaBack = this.add.rectangle(0, -sofaBackHeight / 2, sofaBaseWidth, sofaBackHeight, furnitureColor);
                  sofaBack.setOrigin(0.5, 0.5);
                  sofaBack.setDepth(51);
                  furnitureContainer.add(sofaBack);

                  // Backrest tufting
                  const tufting = this.add.graphics();
                  tufting.lineStyle(1, darkerColor, 0.3);
                  tufting.setDepth(52);
                  for (let x = -sofaBaseWidth / 2 + 30; x < sofaBaseWidth / 2 - 30; x += 40) {
                    for (let y = -sofaBackHeight / 2 + 20; y < 0; y += 30) {
                      tufting.beginPath();
                      tufting.arc(x, y, 3, 0, Math.PI * 2);
                      tufting.strokePath();
                    }
                  }
                  furnitureContainer.add(tufting);

                  // Armrests
                  const sofaArmrestWidth = 15;
                  const sofaArmrestHeight = sofaBackHeight * 0.8;
                  const sofaLeftArmrest = this.add.rectangle(-sofaBaseWidth / 2 - sofaArmrestWidth / 2, 0, sofaArmrestWidth, sofaArmrestHeight, furnitureColor);
                  sofaLeftArmrest.setOrigin(0.5, 0.5);
                  sofaLeftArmrest.setDepth(52);
                  furnitureContainer.add(sofaLeftArmrest);

                  const sofaRightArmrest = this.add.rectangle(sofaBaseWidth / 2 + sofaArmrestWidth / 2, 0, sofaArmrestWidth, sofaArmrestHeight, furnitureColor);
                  sofaRightArmrest.setOrigin(0.5, 0.5);
                  sofaRightArmrest.setDepth(52);
                  furnitureContainer.add(sofaRightArmrest);

                  // Front legs (2 visible)
                  const sofaLegWidth = 8;
                  const sofaLegHeight = 20;
                  const sofaLegOffsetX = sofaBaseWidth / 2 - sofaLegWidth - 15;
                  const sofaLegLeft = this.add.rectangle(-sofaLegOffsetX, sofaBaseHeight / 2 + sofaLegHeight / 2, sofaLegWidth, sofaLegHeight, darkerColor);
                  sofaLegLeft.setOrigin(0.5, 0.5);
                  sofaLegLeft.setDepth(48);
                  furnitureContainer.add(sofaLegLeft);

                  const sofaLegRight = this.add.rectangle(sofaLegOffsetX, sofaBaseHeight / 2 + sofaLegHeight / 2, sofaLegWidth, sofaLegHeight, darkerColor);
                  sofaLegRight.setOrigin(0.5, 0.5);
                  sofaLegRight.setDepth(48);
                  furnitureContainer.add(sofaLegRight);

                  collisionRect = sofaBase;
                  break;

                case 'round_glass_table':
                  // Round glass table with central stand
                  const tableRadius = furnitureWidth / 2;
                  const glassColor = 0xADD8E6; // Light blue for glass
                  const standColor = 0x4A4A4A; // Dark gray for metal stand

                  // Glass table top (circle)
                  const glassTop = this.add.circle(0, 0, tableRadius, glassColor);
                  glassTop.setOrigin(0.5, 0.5);
                  glassTop.setAlpha(0.6);
                  glassTop.setDepth(50);
                  furnitureContainer.add(glassTop);

                  // Glass reflection
                  const glassReflection = this.add.circle(-tableRadius * 0.3, -tableRadius * 0.3, tableRadius * 0.2, 0xFFFFFF);
                  glassReflection.setOrigin(0.5, 0.5);
                  glassReflection.setAlpha(0.3);
                  glassReflection.setDepth(51);
                  furnitureContainer.add(glassReflection);

                  // Glass edge rim
                  const glassRim = this.add.circle(0, 0, tableRadius, standColor);
                  glassRim.setOrigin(0.5, 0.5);
                  glassRim.setStrokeStyle(3, standColor);
                  glassRim.setDepth(51);
                  furnitureContainer.add(glassRim);

                  // Central stand pole
                  const standWidth = 8;
                  const standHeight = furnitureHeight * 0.4;
                  const standPole = this.add.rectangle(0, standHeight / 2, standWidth, standHeight, standColor);
                  standPole.setOrigin(0.5, 0.5);
                  standPole.setDepth(48);
                  furnitureContainer.add(standPole);

                  // Base plate
                  const baseRadius = tableRadius * 0.4;
                  const basePlate = this.add.circle(0, standHeight, baseRadius, standColor);
                  basePlate.setOrigin(0.5, 0.5);
                  basePlate.setDepth(47);
                  furnitureContainer.add(basePlate);

                  // Shadow under base
                  const baseShadow = this.add.circle(0, standHeight + 5, baseRadius + 5, 0x000000, 0.2);
                  baseShadow.setOrigin(0.5, 0.5);
                  baseShadow.setDepth(46);
                  furnitureContainer.add(baseShadow);

                  collisionRect = glassTop as any;
                  break;

                case 'one_leg_table':
                  // Modern table with single central leg
                  const oneLegTop = this.add.rectangle(0, 0, furnitureWidth, furnitureHeight, furnitureColor);
                  oneLegTop.setOrigin(0.5, 0.5);
                  oneLegTop.setDepth(50);
                  furnitureContainer.add(oneLegTop);

                  // Wood grain
                  const oneLegGrain = this.add.graphics();
                  oneLegGrain.lineStyle(1, lighterColor, 0.3);
                  oneLegGrain.setDepth(51);
                  for (let y = -furnitureHeight / 2 + 10; y < furnitureHeight / 2 - 10; y += 18) {
                    oneLegGrain.beginPath();
                    oneLegGrain.moveTo(-furnitureWidth / 2 + 10, y);
                    oneLegGrain.lineTo(furnitureWidth / 2 - 10, y);
                    oneLegGrain.strokePath();
                  }
                  furnitureContainer.add(oneLegGrain);

                  // Edge bevel
                  const bevelThickness = 6;
                  const bevel = this.add.rectangle(0, 0, furnitureWidth + bevelThickness, furnitureHeight + bevelThickness, darkerColor);
                  bevel.setOrigin(0.5, 0.5);
                  bevel.setDepth(49);
                  furnitureContainer.add(bevel);

                  // Single central leg (tapered)
                  const centralLegWidth = 15;
                  const centralLegHeight = furnitureHeight * 0.5;
                  const centralLeg = this.add.rectangle(0, centralLegHeight / 2, centralLegWidth, centralLegHeight, darkerColor);
                  centralLeg.setOrigin(0.5, 0.5);
                  centralLeg.setDepth(48);
                  furnitureContainer.add(centralLeg);

                  // Base foot
                  const footWidth = centralLegWidth * 2;
                  const footHeight = 8;
                  const foot = this.add.rectangle(0, centralLegHeight + footHeight / 2, footWidth, footHeight, darkerColor);
                  foot.setOrigin(0.5, 0.5);
                  foot.setDepth(47);
                  furnitureContainer.add(foot);

                  collisionRect = oneLegTop;
                  break;
              }

              // Store collision data
              if (obj.collision && collisionRect) {
                collisionRect.setData('hasCollision', true);
                collisionRect.setData('collisionBounds', {
                  x: furnitureX,
                  y: furnitureY,
                  width: furnitureWidth,
                  height: furnitureHeight
                });
                collisionObjects.push(collisionRect);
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
            } else if (objType === 'parking_space') {
              // Create parking space marking
              const parkingWidth = obj.width;
              const parkingHeight = obj.height;
              const parkingX = obj.position.x;
              const parkingY = obj.position.y;
              const parkingNumber = obj.parkingNumber || 0;

              const parkingContainer = this.add.container(parkingX, parkingY);

              // Parking space rectangle outline
              const parkingOutline = this.add.graphics();
              parkingOutline.lineStyle(3, 0xffeb3b, 0.8);
              parkingOutline.strokeRect(-parkingWidth / 2, -parkingHeight / 2, parkingWidth, parkingHeight);
              parkingContainer.add(parkingOutline);

              // Parking number text
              const numberText = this.add.text(
                0,
                -parkingHeight / 2 + 20,
                parkingNumber.toString(),
                {
                  fontSize: '18px',
                  fontFamily: 'Arial',
                  color: '#ffeb3b',
                  fontStyle: 'bold'
                }
              );
              numberText.setOrigin(0.5, 0.5);
              parkingContainer.add(numberText);

              // Parking space indicator (P icon)
              const pText = this.add.text(
                0,
                parkingHeight / 2 - 20,
                'P',
                {
                  fontSize: '24px',
                  fontFamily: 'Arial',
                  color: '#ffeb3b',
                  fontStyle: 'bold'
                }
              );
              pText.setOrigin(0.5, 0.5);
              parkingContainer.add(pText);

              // Set depth so it appears on floor
              parkingContainer.setDepth(10);

              // Store collision data if needed
              if (obj.collision) {
                const parkingRect = this.add.rectangle(0, 0, parkingWidth, parkingHeight, 0x000000, 0);
                parkingRect.setOrigin(0.5, 0.5);
                parkingRect.setData('hasCollision', true);
                parkingRect.setData('collisionBounds', {
                  x: parkingX,
                  y: parkingY,
                  width: parkingWidth,
                  height: parkingHeight
                });
                parkingContainer.add(parkingRect);
                collisionObjects.push(parkingRect);
              }
            }
          });

          // Add passport for indoor scene
          const passportScreenSize = 84; // Screen is smaller due to border-radius
          // Use stored indoor position if available, otherwise spawn in front of the exit door
          let startX, startY;
          if (indoorPosition.x !== 0 || indoorPosition.y !== 0) {
            startX = indoorPosition.x;
            startY = indoorPosition.y;
          } else if (exitDoor) {
            // Spawn in front of the door, accounting for rotation
            const doorRotation = exitDoor.rotation || 0;
            const spawnDistance = exitDoor.width / 2 + passportScreenSize / 2 + 100;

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
          let doorPanel: Phaser.GameObjects.Rectangle | null = null;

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
            doorPanel = this.add.rectangle(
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

            // Store door components for animation
            (window as { doorComponents?: any }).doorComponents = {
              doorPanel,
              exitDoorRect
            };
          } else {
            // Fallback to default exit door position
            exitDoorRect = this.add.container(width - 75, height / 2);

            const doorWidth = 150;
            const doorHeight = 20;
            const doorColor = 0x8B4513;

            doorPanel = this.add.rectangle(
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

            // Store door components for animation
            (window as { doorComponents?: any }).doorComponents = {
              doorPanel,
              exitDoorRect
            };
          }

          // Door opening animation function
          const playDoorOpenAnimation = () => {
            const components = (window as { doorComponents?: any }).doorComponents;
            if (!components || !components.exitDoorRect) return;

            const { exitDoorRect } = components;

            // Play door sound
            playSoundWithFallback(this, 'opening_door', 0.5);

            // Simple door swing animation
            this.tweens.add({
              targets: exitDoorRect,
              scaleX: 0.2,
              duration: 400,
              ease: 'Sine.easeInOut',
              onComplete: () => {
                // Door stays open briefly then closes
                this.time.delayedCall(800, () => {
                  this.tweens.add({
                    targets: exitDoorRect,
                    scaleX: 1,
                    duration: 400,
                    ease: 'Sine.easeInOut'
                  });
                });
              }
            });
          };

          // Store animation function globally for use in update loop
          (window as { playDoorOpenAnimation?: () => void }).playDoorOpenAnimation = playDoorOpenAnimation;

          (window as { exitDoor?: Phaser.GameObjects.Container }).exitDoor = exitDoorRect;

          // Movement settings
          const speed = 20;
          const clickSpeed = 15;
          const minX = passportScreenSize / 2;
          const maxX = width - passportScreenSize / 2;
          const minY = passportScreenSize / 2;
          
          // Adjust maxY to allow reaching exit door if it's near the bottom
          let maxY = height - passportScreenSize / 2;
          if (exitDoor && exitDoor.position.y > height - 100) {
            // Allow movement to reach the door area
            maxY = height + 50; // Allow going slightly beyond the bounds to reach the door
          }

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

            let finalX = passport.x;
            let finalY = passport.y;

            if (dx !== 0 || dy !== 0) {
              // Implement multiple steps for fast movement to prevent tunneling
              const maxStepSize = 20; // Maximum movement per step
              const totalDx = dx;
              const totalDy = dy;
              const totalDistance = Math.sqrt(totalDx * totalDx + totalDy * totalDy);
              const steps = Math.ceil(totalDistance / maxStepSize);
              const stepDx = totalDx / steps;
              const stepDy = totalDy / steps;

              let canMove = true;

              for (let step = 0; step < steps && canMove; step++) {
                const newX = Phaser.Math.Clamp(finalX + stepDx, minX, maxX);
                const newY = Phaser.Math.Clamp(finalY + stepDy, minY, maxY);

                // Check object collision using actual config dimensions
                const config = (window as { indoorConfig?: BuildingSceneConfig }).indoorConfig;
                let isChairCollision = false;
                let chairPosition = null;

                if (config && config.objects && config.objects.length > 0) {
                  for (const obj of config.objects) {
                    // Check if this is a chair
                    const isChair = obj.furnitureType === 'chair';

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

                      // Create passport bounds (using screen size for accurate collision)
                      const passportLeft = newX - passportScreenSize / 2;
                      const passportRight = newX + passportScreenSize / 2;
                      const passportTop = newY - passportScreenSize / 2;
                      const passportBottom = newY + passportScreenSize / 2;

                      // Check intersection
                      if (passportRight > objLeft &&
                          passportLeft < objRight &&
                          passportBottom > objTop &&
                          passportTop < objBottom) {
                        if (isChair) {
                          isChairCollision = true;
                          chairPosition = { x: objX, y: objY };
                        } else {
                          canMove = false;
                          break;
                        }
                      }
                    }
                  }
                }

                // Handle chair collision - show modal
                if (isChairCollision && chairPosition) {
                  const showChairModal = (window as { showChairModal?: boolean }).showChairModal;
                  const setChairModal = (window as { setShowChairModal?: (show: boolean) => void }).setShowChairModal;
                  const setPendingChair = (window as { setPendingChairPosition?: (pos: any) => void }).setPendingChairPosition;

                  if (!showChairModal && setChairModal && setPendingChair) {
                    setChairModal(true);
                    setPendingChair(chairPosition);
                    // Stop movement
                    targetX = null;
                    targetY = null;
                    canMove = false;
                  }
                }

                if (canMove) {
                  finalX = newX;
                  finalY = newY;
                }
              }

              // Play collision sound on first collision
              if (!canMove && !wasColliding) {
                const now = this.time.now;
                if (now - lastCollisionTime > collisionCooldown) {
                  this.sound.play('wood_hit', { volume: 0.5 });
                  lastCollisionTime = now;
                }
              }
              wasColliding = !canMove;

              if (canMove) {
                passport.x = finalX;
                passport.y = finalY;
                // Update indoor position in store
                setIndoorPosition({ x: finalX, y: finalY });
              }

              // Update React state
              const positionUpdate = new CustomEvent('passportPositionUpdate', {
                detail: {
                  x: finalX,
                  y: finalY,
                  cameraX: this.cameras.main.scrollX,
                  cameraY: this.cameras.main.scrollY
                }
              });
              window.dispatchEvent(positionUpdate);

              // Check exit door collision (only if exit door exists)
              const exitDoorRef = (window as { exitDoor?: Phaser.GameObjects.Container }).exitDoor;
              if (exitDoorRef && exitDoor) {
                const setShowDoorModal = (window as { setShowDoorModal?: (show: boolean) => void }).setShowDoorModal;
                const playDoorOpenAnimation = (window as { playDoorOpenAnimation?: () => void }).playDoorOpenAnimation;
                
                const doorBounds = exitDoorRef.getBounds();
                // Expand bounds significantly for easier collision detection
                const expandedBounds = Phaser.Geom.Rectangle.Clone(doorBounds);
                expandedBounds.x -= 50;
                expandedBounds.y -= 50;
                expandedBounds.width += 100;
                expandedBounds.height += 100;

                if (Phaser.Geom.Rectangle.Contains(expandedBounds, passport.x, passport.y)) {
                  // Only show modal if not already showing
                  const showDoorModal = (window as { showDoorModal?: boolean }).showDoorModal;
                  if (!showDoorModal && setShowDoorModal) {
                    // Play door opening animation
                    if (playDoorOpenAnimation) {
                      playDoorOpenAnimation();
                    }

                    // Show modal after 2 seconds (door animation time)
                    setTimeout(() => {
                      setShowDoorModal(true);
                    }, 2000);

                    // Move passport back slightly to prevent continuous collision
                    passport.x = passport.x - totalDx * 0.5;
                    passport.y = passport.y - totalDy * 0.5;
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
                onClick={handleStayInBuilding}
                className="w-full py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-semibold"
              >
                Stay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chair Interaction Modal */}
      {showChairModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[70]">
          <div className="bg-gray-800 rounded-xl p-8 max-w-sm w-full mx-4 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Chair</h2>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleSeat}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-semibold"
              >
                Seat
              </button>
              <button
                onClick={handleMoveOn}
                className="w-full py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-semibold"
              >
                Move On
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stand Up Button (when seated) */}
      {isSeated && (
        <button
          onClick={handleStandUp}
          className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow-lg z-50 font-semibold"
        >
          Stand Up
        </button>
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
