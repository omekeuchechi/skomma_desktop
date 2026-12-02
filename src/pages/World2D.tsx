import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Phaser from 'phaser';
import { useNavigate } from 'react-router-dom';
import { useWorldPositionStore } from '@stores/worldPositionStore';
import { useAuthStore } from '@stores/authStore';
import { loadWorldSounds } from '@world/audio/audioLoader';
import { PlotManager } from '@world/building/plotManager';
import PassportWithMode from '@components/PassportWithMode';
import MiniMap from '@components/MiniMap';
import { shopAssignmentService } from '@/shop/services/shopAssignment';
import { ROUTES } from '@constants/index';

const PASSPORT_SIZE = 100;

export default function World2D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Narrow store subscriptions — component only re-renders when these change.
  const setOutdoorPosition = useWorldPositionStore((s) => s.setOutdoorPosition);
  const setCurrentScene = useWorldPositionStore((s) => s.setCurrentScene);
  const setDoorPosition = useWorldPositionStore((s) => s.setDoorPosition);
  const outdoorPosition = useWorldPositionStore((s) => s.outdoorPosition);
  const doorPosition = useWorldPositionStore((s) => s.doorPosition);
  const setIndoorSceneName = useWorldPositionStore((s) => s.setIndoorSceneName);
  const user = useAuthStore((s) => s.user);

  const [passportPosition, setPassportPosition] = useState({ x: 2000, y: 2000 });
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0 });
  const [plotPositions, setPlotPositions] = useState<Array<{ x: number; y: number; width: number; height: number }>>([]);
  const [roadPositions, setRoadPositions] = useState<Array<{ x: number; y: number; width: number; height: number }>>([]);
  const [buildingNames, setBuildingNames] = useState<Array<{ x: number; y: number; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<string | null>(null);
  const [showDoorModal, setShowDoorModal] = useState(false);
  const [pendingDoorEntry, setPendingDoorEntry] = useState<{ sceneName: string; isShop?: boolean; shopId?: string } | null>(null);
  const setIsLoadingRef = useRef(setIsLoading);
  const gameRef = useRef<Phaser.Game | null>(null);
  const gameInitializedRef = useRef(false);
  const initialPositionRef = useRef({ x: 2000, y: 2000 });
  const plotManagerRef = useRef<any>(null);

  // Keep setIsLoading ref fresh
  useEffect(() => {
    setIsLoadingRef.current = setIsLoading;
  }, [setIsLoading]);

  // Expose door modal state to Phaser scene
  useEffect(() => {
    (window as { showDoorModal?: boolean; setShowDoorModal?: (show: boolean) => void }).showDoorModal = showDoorModal;
    (window as { showDoorModal?: boolean; setShowDoorModal?: (show: boolean) => void }).setShowDoorModal = setShowDoorModal;
    (window as { pendingDoorEntry?: any; setPendingDoorEntry?: (entry: any) => void }).pendingDoorEntry = pendingDoorEntry;
    (window as { pendingDoorEntry?: any; setPendingDoorEntry?: (entry: any) => void }).setPendingDoorEntry = setPendingDoorEntry;
  }, [showDoorModal, pendingDoorEntry]);

  // Handle entering a building
  const handleEnterBuilding = () => {
    if (pendingDoorEntry) {
      setShowDoorModal(false);
      setIsLoading(true);
      setTimeout(() => {
        navigate(`/inner-building/${pendingDoorEntry.sceneName}`);
      }, 500);
    }
  };

  // Update spawn position based on the last scene
  useEffect(() => {
    // Set current scene to outdoor when World2D loads
    setCurrentScene('outdoor');
    setIndoorSceneName(null);

    // Use stored outdoor position if available (user was in outdoor last)
    // Otherwise use door position if coming from indoor
    if (outdoorPosition.x !== 0 || outdoorPosition.y !== 0) {
      initialPositionRef.current = outdoorPosition;
    } else if (doorPosition) {
      initialPositionRef.current = doorPosition;
    } else {
      // Default spawn position
      initialPositionRef.current = { x: 2000, y: 2000 };
    }
  }, [outdoorPosition, doorPosition, setCurrentScene, setIndoorSceneName]);

  // Load shop assignments when user is authenticated
  useEffect(() => {
    if (user) {
      shopAssignmentService.loadUserShopAssignments();
    } else {
      shopAssignmentService.clearAssignments();
    }
  }, [user]);

  // Listen for live position updates from Phaser to track passport position
  useEffect(() => {
    const handlePositionUpdate = (event: Event) => {
      const { detail } = event as CustomEvent<{ x: number; y: number; cameraX: number; cameraY: number }>;
      setPassportPosition({ x: detail.x, y: detail.y });
      setCameraPosition({ x: detail.cameraX, y: detail.cameraY });
    };

    const handlePlotPositionsUpdate = (event: Event) => {
      const { detail } = event as CustomEvent<Array<{ x: number; y: number; width: number; height: number }>>;
      setPlotPositions(detail);
    };

    const handleRoadPositionsUpdate = (event: Event) => {
      const { detail } = event as CustomEvent<Array<{ x: number; y: number; width: number; height: number }>>;
      setRoadPositions(detail);
    };

    const handleBuildingNamesUpdate = (event: Event) => {
      const { detail } = event as CustomEvent<Array<{ x: number; y: number; name: string }>>;
      setBuildingNames(detail);
    };

    window.addEventListener('passportPositionUpdate', handlePositionUpdate);
    window.addEventListener('plotPositionsUpdate', handlePlotPositionsUpdate);
    window.addEventListener('roadPositionsUpdate', handleRoadPositionsUpdate);
    window.addEventListener('buildingNamesUpdate', handleBuildingNamesUpdate);
    return () => {
      window.removeEventListener('passportPositionUpdate', handlePositionUpdate);
      window.removeEventListener('plotPositionsUpdate', handlePlotPositionsUpdate);
      window.removeEventListener('roadPositionsUpdate', handleRoadPositionsUpdate);
      window.removeEventListener('buildingNamesUpdate', handleBuildingNamesUpdate);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (gameInitializedRef.current) return;
    gameInitializedRef.current = true;



    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.CANVAS,
      parent: container,
      width: container.offsetWidth,
      height: container.offsetHeight,
      backgroundColor: '#218727', // Green background as fallback
      audio: { disableWebAudio: false },
      scene: {
        preload: function (this: Phaser.Scene) {
          loadWorldSounds(this);
          PlotManager.preloadAssets(this);
        },
        create: function (this: Phaser.Scene) {

          // --- World bounds & camera (no bounds - free movement) ---
          // this.cameras.main.setBounds is removed to allow free movement

          // --- Movement bounds (very large to allow free movement) ---
          const MIN_X = -100000;
          const MAX_X = 100000;
          const MIN_Y = -100000;
          const MAX_Y = 100000;

          // --- Ground (large ground for free movement) ---
          const greenGround = this.add.rectangle(
            5000,
            5000,
            200000,
            200000,
            0x218727
          );
          greenGround.setOrigin(0.5, 0.5);
          greenGround.setDepth(0);
          console.log('Green ground created at:', greenGround.x, greenGround.y);

          // --- Add grid lines to visualize movement ---
          const graphics = this.add.graphics();
          graphics.setDepth(1);
          graphics.lineStyle(2, 0x1a6b1f, 0.5);

          // Draw horizontal lines every 500 units
          for (let y = -100000; y <= 100000; y += 500) {
            graphics.beginPath();
            graphics.moveTo(-100000, y);
            graphics.lineTo(100000, y);
            graphics.strokePath();
          }

          // Draw vertical lines every 500 units just for texting
          for (let x = -100000; x <= 100000; x += 500) {
            graphics.beginPath();
            graphics.moveTo(x, -100000);
            graphics.lineTo(x, 100000);
            graphics.strokePath();
          }

          // --- Passport (player container) ---
          const passport = this.add.container(
            initialPositionRef.current.x,
            initialPositionRef.current.y
          );
          passport.setDepth(1000);

          const passportHitbox = this.add.rectangle(
            0,
            0,
            PASSPORT_SIZE,
            PASSPORT_SIZE,
            0x000000,
            0
          );
          passport.add(passportHitbox);

          // Camera setup - allow passport to move freely, camera follows with bounds
          this.cameras.main.setZoom(1);
          // Set camera bounds to the movement area
          this.cameras.main.setBounds(MIN_X, MIN_Y, MAX_X - MIN_X, MAX_Y - MIN_Y);
          // Camera follows passport but with lerp for smooth movement
          this.cameras.main.startFollow(passport, true, 0.1, 0.1); // 0.1 lerp = smooth follow with delay

          // --- Plot Manager ---
          const plotManager = new PlotManager(
            this,
            passport,
            PASSPORT_SIZE,
            {
              onDoorEnter: (sceneName: string, isShop?: boolean, shopId?: string) => {
                const setShowDoorModal = (window as { setShowDoorModal?: (show: boolean) => void }).setShowDoorModal;
                const setPendingDoorEntry = (window as { setPendingDoorEntry?: (entry: any) => void }).setPendingDoorEntry;
                if (setShowDoorModal && setPendingDoorEntry) {
                  setPendingDoorEntry({ sceneName, isShop, shopId });
                  setShowDoorModal(true);
                }
              },
              onLoadingStart: () => {
                setIsLoadingRef.current(true);
                setCurrentScene('indoor');
              },
              onPositionUpdate: (x: number, y: number) => {
                setDoorPosition({ x, y });
                setOutdoorPosition({ x, y });
              },
            }
          );
          plotManager.create();

          // Store plot manager reference for mini-map
          plotManagerRef.current = plotManager;

          // --- Road System (Fill the green ground with padding like box-model) ---
          const roadContainer = this.add.container(0, 0);
          roadContainer.setDepth(3);

          // Position road at center of world (0, 0) to match mini-map center
          // Size is smaller than movement bounds to show green ground at edges (padding)
          const roadGroundX = 0;
          const roadGroundY = 0;
          const roadGroundSize = 199800; // 200000 total bounds - 10000 padding (5000 each side)

          // Single solid rectangle covering the world - fully opaque
          const solidRoad = this.add.rectangle(roadGroundX, roadGroundY, roadGroundSize, roadGroundSize, 0x333333);
          solidRoad.setOrigin(0.5, 0.5);
          roadContainer.add(solidRoad);

          // Broadcast plot positions to React
          const plotPositions = plotManager.getPlotPositions();
          window.dispatchEvent(
            new CustomEvent('plotPositionsUpdate', {
              detail: plotPositions,
            })
          );

          // Broadcast road positions to React (single solid rectangle at center with padding)
          const roadGrid: Array<{ x: number; y: number; width: number; height: number }> = [
            { x: roadGroundX, y: roadGroundY, width: roadGroundSize, height: roadGroundSize }
          ];

          window.dispatchEvent(
            new CustomEvent('roadPositionsUpdate', {
              detail: roadGrid,
            })
          );

          // --- Movement config ---
          const speed = 20;
          const clickSpeed = 15;
          let targetX: number | null = null;
          let targetY: number | null = null;

          const cursors = this.input.keyboard!.createCursorKeys();
          const targetLine = this.add.graphics();
          targetLine.setDepth(999);

          // Click-to-move — worldX/worldY are camera-aware
          this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (pointer.leftButtonDown()) {
              targetX = Phaser.Math.Clamp(pointer.worldX, MIN_X, MAX_X);
              targetY = Phaser.Math.Clamp(pointer.worldY, MIN_Y, MAX_Y);
            }
          });

          this.events.on('update', () => {
            let dx = 0;
            let dy = 0;

            if (cursors.left!.isDown) dx -= speed;
            if (cursors.right!.isDown) dx += speed;
            if (cursors.up!.isDown) dy -= speed;
            if (cursors.down!.isDown) dy += speed;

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
                targetLine.clear();
              }
            }

            if (dx !== 0 || dy !== 0) {
              const newX = Phaser.Math.Clamp(passport.x + dx, MIN_X, MAX_X);
              const newY = Phaser.Math.Clamp(passport.y + dy, MIN_Y, MAX_Y);

              // --- Roof collision ---
              const roofCollision = plotManager.checkRoofCollision(newX, newY);
              if (!roofCollision) {
                passport.x = newX;
                passport.y = newY;
              }
            }

            // --- Persist & broadcast current position ---
            const currentX = passport.x;
            const currentY = passport.y;
            setOutdoorPosition({ x: currentX, y: currentY });

            // Broadcast position update to React component with camera position
            window.dispatchEvent(
              new CustomEvent('passportPositionUpdate', {
                detail: {
                  x: currentX,
                  y: currentY,
                  cameraX: this.cameras.main.scrollX,
                  cameraY: this.cameras.main.scrollY,
                },
              })
            );

            // --- Door collision ---
            plotManager.checkDoorCollision();

            // --- Fountain proximity sound ---
            plotManager.updateFountainSound(passport.x, passport.y);

            // --- Smoke proximity sound ---
            plotManager.updateSmokeSound(passport.x, passport.y);

            // --- Target line ---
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
        },
      },
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
      gameInitializedRef.current = false;
    };
    // `user` intentionally not in deps — read via useAuthStore.getState().
  }, [navigate, setOutdoorPosition, setCurrentScene, setDoorPosition, setIndoorSceneName]);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Phaser canvas fills the viewport */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/*
        Passport positioned at screen coordinates (world position - camera position).
        pointer-events-none lets clicks reach the canvas.
      */}
      <div
        className="pointer-events-none absolute z-50"
        style={{
          left: `${passportPosition.x - cameraPosition.x}px`,
          top: `${passportPosition.y - cameraPosition.y}px`,
          transform: 'translate(-50%, -50%)',
          width: PASSPORT_SIZE,
          height: PASSPORT_SIZE,
        }}
      >
        <PassportWithMode
          x={0}
          y={0}
          size={PASSPORT_SIZE}
          displayName={user?.displayName || user?.username}
        />
      </div>

      {/* Building Names - rendered as DOM elements above passport using Portal */}
      {createPortal(
        <>
          {buildingNames.map((building, index) => (
            <div
              key={index}
              className="fixed z-[99999] pointer-events-none bg-blue-600 text-white px-2 py-1 rounded text-xs font-bold"
              style={{
                left: `${building.x - cameraPosition.x}px`,
                top: `${building.y - cameraPosition.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {building.name}
            </div>
          ))}
        </>,
        document.body
      )}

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

      {/* Door Entry Modal */}
      {showDoorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[70]">
          <div className="bg-gray-800 rounded-xl p-8 max-w-sm w-full mx-4 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Enter Building?</h2>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleEnterBuilding}
                className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-semibold"
              >
                Enter Building
              </button>
              <button
                onClick={() => {
                  setShowDoorModal(false);
                  setPendingDoorEntry(null);
                }}
                className="w-full py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors font-semibold"
              >
                Stay Outside
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mini-Map */}
      <MiniMap
        playerPosition={passportPosition}
        plotPositions={plotPositions}
        roadPositions={roadPositions}
        worldBounds={{ minX: -100000, maxX: 100000, minY: -100000, maxY: 100000 }}
      />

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
