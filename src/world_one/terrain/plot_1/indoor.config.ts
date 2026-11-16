import type { BuildingSceneConfig } from './scripts/types/index';

const INDOOR_WORLD_WIDTH = 2000;
const INDOOR_WORLD_HEIGHT = 2000;

export const plot1Building1Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_1',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#d4a574', // this can be a color or a texture (floorTexture: 'tiles')
  objects: [
    {
      type: 'furniture',
      color: '#00000f',
      position: { x: INDOOR_WORLD_WIDTH / 8, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 500,
      height: 120,
      rotation: 1.5708, // 90 degrees in radians
      collision: true,
      collisionPadding: 10
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: 270 },
      width: 1300,
      height: 200,
      collision: true,
      collisionPadding: 40,
      isShop: true,
      shopId: 'plot_1_building_1_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT - 100 },
      width:  1300,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708, // 90 degrees in radians
      shopId: 'plot_1_building_1_shop_2'
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 85, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708 // 90 degrees in radians
  }
};

export const plot1Building2Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_2',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#e8d4b8',
  objects: [
    {
      type: 'furniture',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 200,
      height: 120,
      collision: true,
      collisionPadding: 30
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
      shopId: 'plot_1_building_2_shop_1'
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
      shopId: 'plot_1_building_2_shop_2'
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 90, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708 // 90 degrees in radians
  }
};

export const plot1Building3Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_3',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#c9b896',
  objects: [
    {
      type: 'furniture',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 200,
      height: 120,
      collision: true,
      collisionPadding: 30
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
      shopId: 'plot_1_building_3_shop_1'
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
      shopId: 'plot_1_building_3_shop_2'
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 75, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708 // 90 degrees in radians
  }
};

export const plot1Building4Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_4',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#b8a782',
  objects: [
    {
      type: 'furniture',
      color: '#8B4513',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 200,
      height: 120,
      collision: true,
      collisionPadding: 30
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
      shopId: 'plot_1_building_4_shop_1'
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
      shopId: 'plot_1_building_4_shop_2'
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 75, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708 // 90 degrees in radians
  }
};
