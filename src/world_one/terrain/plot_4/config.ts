import { PlotConfig } from '../plot_1/scripts/types/index';

/**
 * Plot 4 configuration
 */
export const plot_4Config: PlotConfig = {
  position: { x: -97590, y: -94300 },
  width: 3200,
  height: 2200,
  shapes: [],
  shapesPositions: [],
  buildingRoofs: [
    {
      image: 'duplex_roof',
      position: { x: 950, y: -10 },
      width: 900,
      height: 800,
      hasDoor: true,
      doorPosition: { x: 0, y: 380 },
      doorImage: '',
      doorConfig: {
        width: 300,
        height: 50,
        rotation: 0,
        type: 'skyscraper',
        animationSpeed: 1
      },
      sceneName: 'plot_4_building_1',
      cursorOffsetX: 0,
      cursorOffsetY: -80,
      building_name: 'Residence'
    }
  ],
  objCollision: [true],
  objSounds: [],
  decorativeObjects: [
    {
      type: 'tree',
      position: { x: 1300, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 1219, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 1138, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 1057, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 976, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 895, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 814, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 733, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 652, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: 571, y: -470 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'garage',
      position: { x: -950, y: 0 },
      capacity: 20,
      rotation: 0
    }
  ],
  lightFixtures: [
    // Street lights along the main path
    {
      type: 'street',
      position: { x: -800, y: 500 },
      color: '#ffeb3b',
      intensity: 0.8,
      radius: 150,
      height: 80,
      animated: true,
      pulseSpeed: 2000
    },
    {
      type: 'street',
      position: { x: -400, y: 500 },
      color: '#ffeb3b',
      intensity: 0.8,
      radius: 150,
      height: 80,
      animated: true,
      pulseSpeed: 2000
    },
    {
      type: 'street',
      position: { x: 0, y: 500 },
      color: '#ffeb3b',
      intensity: 0.8,
      radius: 150,
      height: 80,
      animated: true,
      pulseSpeed: 2000
    },
    {
      type: 'street',
      position: { x: 400, y: 500 },
      color: '#ffeb3b',
      intensity: 0.8,
      radius: 150,
      height: 80,
      animated: true,
      pulseSpeed: 2000
    },
    {
      type: 'street',
      position: { x: 800, y: 500 },
      color: '#ffeb3b',
      intensity: 0.8,
      radius: 150,
      height: 80,
      animated: true,
      pulseSpeed: 2000
    },
    // Garden lights near the trees
    {
      type: 'garden',
      position: { x: 700, y: -200 },
      color: '#ff9800',
      intensity: 0.6,
      radius: 80,
      height: 30,
      animated: true,
      pulseSpeed: 3000
    },
    {
      type: 'garden',
      position: { x: 900, y: -200 },
      color: '#ff9800',
      intensity: 0.6,
      radius: 80,
      height: 30,
      animated: true,
      pulseSpeed: 3000
    },
    {
      type: 'garden',
      position: { x: 1100, y: -200 },
      color: '#ff9800',
      intensity: 0.6,
      radius: 80,
      height: 30,
      animated: true,
      pulseSpeed: 3000
    },
    // Compound light for the residence
    {
      type: 'compound',
      position: { x: 950, y: 200 },
      color: '#ffffff',
      intensity: 0.9,
      radius: 200,
      height: 70,
      animated: true,
      pulseSpeed: 2500
    },
    // Pathway lights leading to residence
    {
      type: 'pathway',
      position: { x: 600, y: 300 },
      color: '#fff176',
      intensity: 0.5,
      radius: 50,
      height: 20
    },
    {
      type: 'pathway',
      position: { x: 700, y: 300 },
      color: '#fff176',
      intensity: 0.5,
      radius: 50,
      height: 20
    },
    {
      type: 'pathway',
      position: { x: 800, y: 300 },
      color: '#fff176',
      intensity: 0.5,
      radius: 50,
      height: 20
    },
    {
      type: 'pathway',
      position: { x: 900, y: 300 },
      color: '#fff176',
      intensity: 0.5,
      radius: 50,
      height: 20
    },
    // Decorative lights near entrance
    {
      type: 'decorative',
      position: { x: 500, y: 400 },
      color: '#ffcc80',
      intensity: 0.7,
      radius: 60,
      animated: true,
      pulseSpeed: 2000
    },
    {
      type: 'decorative',
      position: { x: 1400, y: 400 },
      color: '#ffcc80',
      intensity: 0.7,
      radius: 60,
      animated: true,
      pulseSpeed: 2000
    },
    // Floodlight for garage area
    {
      type: 'floodlight',
      position: { x: -950, y: 400 },
      color: '#ffffff',
      intensity: 0.85,
      radius: 180,
      direction: { x: 0, y: -1 },
      animated: true,
      pulseSpeed: 3000
    }
  ]
};

/**
 * Asset paths for plot 4
 */
export const plot_4Assets = {
  duplex_roof: '/world_one/terrain/plot_1/assets/imgs/duplex_roof.jpg',
};

/**
 * Loads all plot 4 assets into the Phaser scene
 */
export function loadPlot4Assets(scene: Phaser.Scene): void {
  Object.entries(plot_4Assets).forEach(([key, path]) => {
    scene.load.image(key, path);
  });
}
