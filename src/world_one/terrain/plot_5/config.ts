import { PlotConfig } from '../plot_1/scripts/types/index';

/**
 * Plot 5 configuration
 */
export const plot_5Config: PlotConfig = {
  position: { x: -97000, y: -92000 },
  width: 1300,
  height: 1110,
  shapes: [],
  shapesPositions: [],
  buildingRoofs: [
    {
      image: 'duplex_roof2',
      position: { x: 0, y: 50 },
      width: 800,
      height: 600,
      hasDoor: true,
      doorPosition: { x: 0, y: 295 },
      doorImage: '',
      sceneName: 'plot_5_building_1',
      cursorOffsetX: 0,
      cursorOffsetY: -80,
      cursorRotation: 0,
      building_name: 'Apartment'
    }
  ],
  decorativeObjects: [
    {
      type: 'sign',
      position: { x: 0, y: 0 },
      width: 300,
      height: 200,
      color: '#8383e2',
      text: 'Apartment in cheap Price of ₦2000.00',
      fontSize: 18,
      textColor: '#ffffff',
      textMaxWidth: 280,
      rotation: 0, // 90 degrees in radians, 3.14 180 degrees, -1.57 -90 degrees
      hasCollision: true
    },
  ],
  objCollision: [true],
  objSounds: []
};

/**
 * Asset paths for plot 5
 */
export const plot_5Assets = {
  duplex_roof2: '/world_one/terrain/plot_1/assets/imgs/duplex_roof2.jpg',
};

/**
 * Loads all plot 5 assets into the Phaser scene
 */
export function loadPlot5Assets(scene: Phaser.Scene): void {
  Object.entries(plot_5Assets).forEach(([key, path]) => {
    scene.load.image(key, path);
  });
}
