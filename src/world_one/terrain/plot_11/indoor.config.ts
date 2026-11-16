import type { BuildingSceneConfig } from '../plot_1/scripts/types/index';

const INDOOR_WORLD_WIDTH = 2000;
const INDOOR_WORLD_HEIGHT = 2000;

export const plot11Building1Config: BuildingSceneConfig = {
  sceneName: 'plot_11_building_1',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#0b090c',
  objects: [
    {
      type: 'furniture',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 200,
      height: 120,
      collision: true
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: 100 },
      width: 800,
      height: 150,
      collision: true,
      collisionPadding: 30,
      isShop: true,
      shopId: 'plot_11_building_1_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT - 100 },
      width: 800,
      height: 150,
      collision: true,
      collisionPadding: 30,
      isShop: true,
      shopId: 'plot_11_building_1_shop_2'
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 75, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20
  }
};

export const plot11Building2Config: BuildingSceneConfig = {
  sceneName: 'plot_11_building_2',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#050405',
  objects: [
    {
      type: 'furniture',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 200,
      height: 120,
      collision: true
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: 100 },
      width: 800,
      height: 150,
      collision: true,
      collisionPadding: 30,
      isShop: true,
      shopId: 'plot_11_building_2_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT - 100 },
      width: 800,
      height: 150,
      collision: true,
      collisionPadding: 30,
      isShop: true,
      shopId: 'plot_11_building_2_shop_2'
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 75, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20
  }
};
