import { PlotConfig } from '../types/index';

/**
 * Plot 1 configuration
 */
export const plot_1Config: PlotConfig = {
  position: { x: -98500, y: -98720 },
  width: 1500,
  height: 1500,
  shapes: [],
  shapesPositions: [],
  buildingRoofs: [
    {
      image: 'duplex_roof',
      position: { x: 350, y: 350 },
      width: 500,
      height: 400,
      hasDoor: true,
      doorPosition: { x: 0, y: 200 },
      doorImage: '',
      building_name: 'Duplex Building',
      sceneName: 'plot_1_building_1',
      cursorOffsetX: 0,
      cursorOffsetY: -80
    },
    {
      image: 'duplex_roof2',
      position: { x: -350, y: 350 },
      width: 500,
      height: 400,
      hasDoor: true,
      doorPosition: { x: 0, y: 200 },
      doorImage: '',
      building_name: 'Duplex House',
      sceneName: 'plot_1_building_2',
      cursorOffsetX: 0,
      cursorOffsetY: -80
    },
    {
      image: 'small_building_roof_1',
      position: { x: 350, y: -350 },
      width: 400,
      height: 300,
      hasDoor: true,
      doorPosition: { x: 0, y: 150 },
      doorImage: '',
      building_name: 'Small House',
      sceneName: 'plot_1_building_3',
      cursorOffsetX: 0,
      cursorOffsetY: -80
    },
    {
      image: 'small_building_roof_2',
      position: { x: -350, y: -350 },
      width: 400,
      height: 300,
      hasDoor: true,
      doorPosition: { x: 0, y: 150 },
      doorImage: '',
      building_name: 'Cottage',
      sceneName: 'plot_1_building_4',
      cursorOffsetX: 0,
      cursorOffsetY: -80
    }
  ],
  objCollision: [true, true, true, true],
  objSounds: []
};

/**
 * Asset paths for plot 1
 */
export const plot_1Assets = {
  duplex_roof: '/world_one/terrain/plot_1/assets/imgs/duplex_roof.jpg',
  duplex_roof2: '/world_one/terrain/plot_1/assets/imgs/duplex_roof2.jpg',
  small_building_roof_1: '/world_one/terrain/plot_1/assets/imgs/small_building_roof_1.jpeg',
  small_building_roof_2: '/world_one/terrain/plot_1/assets/imgs/small_building_roof_2.jpeg',
};

/**
 * Loads all plot 1 assets into the Phaser scene
 */
export function loadPlot1Assets(scene: Phaser.Scene): void {
  Object.entries(plot_1Assets).forEach(([key, path]) => {
    scene.load.image(key, path);
  });
}
