import type { BuildingSceneConfig } from '../plot_1/scripts/types/index';
import { generateParkingSpaces, calculateGarageDimensions } from '../plot_1/scripts/services/parkingSpacesGenerator';

// Garage configuration
const garageCapacity = 20;
const garageDimensions = calculateGarageDimensions({ capacity: garageCapacity });

export const plot4GarageConfig: BuildingSceneConfig = {
  sceneName: 'plot_4_garage',
  width: garageDimensions.width,
  height: garageDimensions.height,
  floorColor: '#9e9e9e',
  objects: [
    // Generate parking spaces for 20 vehicles
    ...generateParkingSpaces({ capacity: garageCapacity }),
    // Static garage furniture
    {
      type: 'furniture',
      furnitureType: 'table',
      color: '#5d4037',
      position: { x: 100, y: 100 },
      width: 100,
      height: 60,
      collision: true
    },
    {
      type: 'cupboard',
      color: '#424242',
      position: { x: garageDimensions.width - 100, y: garageDimensions.height / 2 },
      width: 80,
      height: 300,
      collision: true,
      collisionPadding: 15,
      isShop: true,
      shopId: 'plot_4_garage_shop_1'
    }
  ],
  background: '#ffffff'
};
