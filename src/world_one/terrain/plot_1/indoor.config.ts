import type { BuildingSceneConfig } from './scripts/types/index';

const INDOOR_WORLD_WIDTH = 2000;
const INDOOR_WORLD_HEIGHT = 2000;

export const plot1Building1Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_1',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#d4a574',
  objects: [
    // Back wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 400, y: 200 },
      width: 700,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_1_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 1200, y: 200 },
      width: 700,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_1_shop_2'
    },
    // Side wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1000 },
      width: 700,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_1_shop_3'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1600 },
      width: 700,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_1_shop_4'
    },
    // Center display table
    {
      type: 'furniture',
      furnitureType: 'table',
      color: '#A0522D',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 300,
      height: 150,
      rotation: 0,
      collision: true,
      collisionPadding: 10
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 10, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708
  }
};

export const plot1Building2Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_2',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#e8d4b8',
  objects: [
    // Back wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 500, y: 200 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_2_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 1500, y: 200 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_2_shop_2'
    },
    // Side wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1000 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_2_shop_3'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1600 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_2_shop_4'
    },
    // Center display table
    {
      type: 'furniture',
      furnitureType: 'table',
      color: '#A0522D',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 300,
      height: 150,
      rotation: 0,
      collision: true,
      collisionPadding: 10
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 90, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708
  }
};

export const plot1Building3Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_3',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#c9b896',
  objects: [
    // Back wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 500, y: 200 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_3_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 1500, y: 200 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_3_shop_2'
    },
    // Side wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1000 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_3_shop_3'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1600 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_3_shop_4'
    },
    // Center display table
    {
      type: 'furniture',
      furnitureType: 'table',
      color: '#A0522D',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 300,
      height: 150,
      rotation: 0,
      collision: true,
      collisionPadding: 10
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 75, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708
  }
};

export const plot1Building4Config: BuildingSceneConfig = {
  sceneName: 'plot_1_building_4',
  width: INDOOR_WORLD_WIDTH,
  height: INDOOR_WORLD_HEIGHT,
  floorColor: '#b8a782',
  objects: [
    // Back wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 500, y: 200 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_4_shop_1'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 1500, y: 200 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 0,
      shopId: 'plot_1_building_4_shop_2'
    },
    // Side wall shop cupboards
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1000 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_4_shop_3'
    },
    {
      type: 'cupboard',
      color: '#8B4513',
      position: { x: 150, y: 1600 },
      width: 800,
      height: 250,
      collision: true,
      collisionPadding: 10,
      isShop: true,
      rotation: 1.5708,
      shopId: 'plot_1_building_4_shop_4'
    },
    // Center display table
    {
      type: 'furniture',
      furnitureType: 'table',
      color: '#A0522D',
      position: { x: INDOOR_WORLD_WIDTH / 2, y: INDOOR_WORLD_HEIGHT / 2 },
      width: 300,
      height: 150,
      rotation: 0,
      collision: true,
      collisionPadding: 10
    }
  ],
  background: '#ffffff',
  exitDoor: {
    position: { x: INDOOR_WORLD_WIDTH - 75, y: INDOOR_WORLD_HEIGHT / 2 },
    width: 150,
    height: 20,
    rotation: 1.5708
  }
};
