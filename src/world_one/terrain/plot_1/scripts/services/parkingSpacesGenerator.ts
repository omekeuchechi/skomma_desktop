import type { IndoorObject } from '../types/index';

export interface ParkingSpaceConfig {
  capacity: number;
  vehicleWidth?: number;
  vehicleLength?: number;
  aisleWidth?: number;
  padding?: number;
  startYOffset?: number; // Extra offset from top (for entrance/exit space)
}

/**
 * Generates parking space objects for a garage based on capacity
 * @param config - Configuration for parking space generation
 * @returns Array of IndoorObject parking spaces
 */
export function generateParkingSpaces(config: ParkingSpaceConfig): IndoorObject[] {
  const {
    capacity,
    vehicleWidth = 150,
    vehicleLength = 300,
    aisleWidth = 100,
    padding = 50,
    startYOffset = 100
  } = config;

  const parkingSpaces: IndoorObject[] = [];
  let vehicleCount = 0;

  // Calculate optimal grid layout
  const vehiclesPerRow = Math.ceil(Math.sqrt(capacity));
  const rows = Math.ceil(capacity / vehiclesPerRow);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < vehiclesPerRow; col++) {
      if (vehicleCount >= capacity) break;

      const spotX = padding + (col * (vehicleWidth + aisleWidth)) + vehicleWidth / 2;
      const spotY = padding + startYOffset + (row * (vehicleLength + aisleWidth)) + vehicleLength / 2;

      parkingSpaces.push({
        type: 'parking_space' as const,
        position: { x: spotX, y: spotY },
        width: vehicleWidth,
        height: vehicleLength,
        collision: false,
        parkingNumber: vehicleCount + 1
      });

      vehicleCount++;
    }
  }

  return parkingSpaces;
}

/**
 * Calculates garage dimensions based on parking space configuration
 * @param config - Configuration for parking space generation
 * @returns Object with width and height of the garage
 */
export function calculateGarageDimensions(config: ParkingSpaceConfig): { width: number; height: number } {
  const {
    capacity,
    vehicleWidth = 150,
    vehicleLength = 300,
    aisleWidth = 100,
    padding = 50,
    startYOffset = 100
  } = config;

  const vehiclesPerRow = Math.ceil(Math.sqrt(capacity));
  const rows = Math.ceil(capacity / vehiclesPerRow);

  const width = (vehiclesPerRow * vehicleWidth) + ((vehiclesPerRow - 1) * aisleWidth) + (padding * 2);
  const height = (rows * vehicleLength) + ((rows - 1) * aisleWidth) + (padding * 2) + startYOffset;

  return { width, height };
}
