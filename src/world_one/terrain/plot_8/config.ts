import { PlotConfig } from '../plot_1/scripts/types/index';

/**
 * Plot 8 configuration
 */
export const plot_8Config: PlotConfig = {
  position: { x: -94000, y: -93000 },
  width: 1000,
  height: 1000,
  shapes: [],
  groundShape: 'custom', // this have the following 'rectangle' | 'circle' | 'triangle' | 'ellipse' | 'star' | 'diamond' | 'hexagon' | 'custom'
  groundRadius: 100,
  groundColor: '#20ad2c',
  shapesPositions: [],
  buildingRoofs: [
    {
      position: { x: 0, y: 0 },
      width: 600,
      height: 450,
      hasDoor: true,
      doorPosition: { x: 0, y: 225 },
      doorImage: '',
      sceneName: 'plot_8_building_1',
      cursorOffsetX: 0,
      cursorOffsetY: -120,
      cursorRotation: 0,
      rotation: 0,
      roofType: 'refinery',
      roofColor: '#78909C',
      vfx: 'smoke',
      building_name: 'Cyber Crime Office'
    }
  ],
  objCollision: [true],
  objSounds: [
    {
      file: 'door_open.mp3',
      trigger: 'collision',
      target: 'Cyber Crime Office',
      volume: 0.5
    }
  ]
};

/**
 * Asset paths for plot 8
 */
export const plot_8Assets = {
  duplex_roof2: '/world_one/terrain/plot_1/assets/imgs/duplex_roof2.jpg',
};

/**
 * Loads all plot 8 assets into the Phaser scene
 */
export function loadPlot8Assets(scene: Phaser.Scene): void {
  Object.entries(plot_8Assets).forEach(([key, path]) => {
    scene.load.image(key, path);
  });
}
