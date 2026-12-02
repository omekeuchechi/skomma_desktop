import { PlotConfig } from '../plot_1/scripts/types/index';

/**
 * Plot 6 configuration
 */
export const plot_6Config: PlotConfig = {
  position: { x: -95300, y: -92000 },
  width: 1300,
  height: 1110,
  shapes: [],
  shapesPositions: [],
  buildingRoofs: [
    {
      image: 'small_building_roof_2',
      position: { x: 0, y: -300 },
      width: 500,
      height: 400,
      hasDoor: true,
      doorPosition: { x: 0, y: 140 },
      doorImage: '',
      sceneName: 'plot_6_building_1',
      cursorOffsetX: 0,
      cursorOffsetY: -80,
      building_name: 'Shop'
    },
    {
      image: 'small_building_roof_3',
      position: { x: 0, y: 300 },
      width: 500,
      height: 300,
      hasDoor: true,
      doorPosition: { x: 0, y: 140 },
      doorImage: '',
      sceneName: 'plot_6_building_1',
      cursorOffsetX: 0,
      cursorOffsetY: -80,
      building_name: 'Shop'
    }
  ],
  objCollision: [true],
  objSounds: []
};

/**
 * Asset paths for plot 6
 */
export const plot_6Assets = {
  small_building_roof_2: '/world_one/terrain/plot_1/assets/imgs/small_building_roof_2.jpeg',
  small_building_roof_3: '/world_one/terrain/plot_3/assets/imgs/npc_building_roof.jpg'
};

/**
 * Loads all plot 6 assets into the Phaser scene
 */
export function loadPlot6Assets(scene: Phaser.Scene): void {
  Object.entries(plot_6Assets).forEach(([key, path]) => {
    scene.load.image(key, path);
  });
}
