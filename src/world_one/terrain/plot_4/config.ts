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
      position: { x: 450, y: -10 },
      width: 1800,
      height: 1700,
      hasDoor: true,
      doorPosition: { x: 0, y: 850 },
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
      position: { x: 1000, y: -500 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
    {
      type: 'tree',
      position: { x: -100, y: -500 },
      radius: 45,
      rotation: 0,
      hasCollision: true
    },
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
