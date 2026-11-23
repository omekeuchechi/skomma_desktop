import Phaser from 'phaser';
import { PlotConfig, Position, BuildingRoof, DoorConfig } from '../types/index';
import { createDoor } from '../services/doorService';
import { shopAssignmentService } from '@/shop/services/shopAssignment';

/**
 * Default door dimensions if not specified in building config
 */
export const DEFAULT_DOOR_WIDTH = 150;
export const DEFAULT_DOOR_HEIGHT = 20;

/**
 * Space kept between the building and the passport when exiting indoors
 */
export const EXIT_CLEARANCE = 100;

/**
 * Passport hitbox size (100x100), used to keep it clear of other buildings
 */
export const PASSPORT_SIZE = 100;

/**
 * Creates a door for every building in the plot, positioned absolutely in the world
 * @param scene - Phaser scene instance
 * @param config - Plot configuration object
 * @returns Array of door containers
 */
export function createPlotDoors(
  scene: Phaser.Scene,
  config: PlotConfig
): Phaser.GameObjects.Container[] {
  const { position, buildingRoofs } = config;
  const doors: Phaser.GameObjects.Container[] = [];

  buildingRoofs.forEach((building) => {
    if (!building.hasDoor || !building.doorPosition) return;

    const absoluteDoorX = position.x + building.position.x + building.doorPosition.x;
    const absoluteDoorY = position.y + building.position.y + building.doorPosition.y;

    // Get dynamic shopId if this is a shop building
    let dynamicShopId = building.shopId;
    if (building.isShop && building.sceneName) {
      const assignedShopId = shopAssignmentService.getShopIdForBuilding(building.sceneName);
      if (assignedShopId) {
        dynamicShopId = assignedShopId;
      }
    }

    // Use door config from building or defaults
    const doorConfig: DoorConfig = building.doorConfig || {};
    const doorWidth = doorConfig.width || DEFAULT_DOOR_WIDTH;
    const doorHeight = doorConfig.height || DEFAULT_DOOR_HEIGHT;
    const doorRotation = doorConfig.rotation || 0;
    const doorType = doorConfig.type || 'simple';
    const doorAnimationSpeed = doorConfig.animationSpeed || 1;

    const door = createDoor(scene, {
      position: { x: absoluteDoorX, y: absoluteDoorY },
      width: doorWidth,
      height: doorHeight,
      sceneName: building.sceneName as string,
      soundKey: 'opening_door',
      isShop: building.isShop,
      shopId: dynamicShopId,
      rotation: doorRotation,
      type: doorType,
      animationSpeed: doorAnimationSpeed
    });
    door.setDepth(20);
    doors.push(door);
  });

  return doors;
}

/**
 * Computes the absolute outdoor position where the passport should be placed
 * after exiting a building: directly in front of the building door,
 * with EXIT_CLEARANCE space between the building and the passport.
 * If a neighbouring building sits in front of the door, the position is
 * stepped further away until the passport is free and not stuck inside a roof.
 * @param config - Plot configuration object
 * @param sceneName - Indoor scene name of the building being exited
 * @param passportSize - Passport hitbox size, used to keep it clear of roofs
 * @returns Absolute position, or null if no matching building is found
 */
export function getBuildingExitPosition(
  config: PlotConfig,
  sceneName: string,
  passportSize: number = PASSPORT_SIZE
): Position | null {
  const { position, buildingRoofs } = config;
  const building = buildingRoofs.find((roof) => roof.sceneName === sceneName);

  if (!building || !building.doorPosition) return null;

  const exitPosition: Position = {
    x: position.x + building.position.x + building.doorPosition.x,
    y: position.y + building.position.y + building.doorPosition.y + EXIT_CLEARANCE
  };

  // Other buildings placed beside/in front of this one can cover the spot in
  // front of the door, keeping the passport stuck inside a roof
  const blockers = buildingRoofs.filter((roof) => roof !== building);
  const maxSteps = 12;

  for (let step = 0; step < maxSteps; step++) {
    if (!isBlocked(config, blockers, exitPosition, passportSize)) break;
    exitPosition.y += passportSize;
  }

  return exitPosition;
}

/**
 * Checks if a passport sized rect at the given position overlaps any blocker
 * (building roof or door) in the plot
 */
function isBlocked(
  config: PlotConfig,
  blockers: BuildingRoof[],
  position: Position,
  passportSize: number
): boolean {
  const half = passportSize / 2;
  const passportRect = {
    left: position.x - half,
    right: position.x + half,
    top: position.y - half,
    bottom: position.y + half
  };

  const overlaps = (rect: { left: number; right: number; top: number; bottom: number }) =>
    passportRect.left < rect.right &&
    passportRect.right > rect.left &&
    passportRect.top < rect.bottom &&
    passportRect.bottom > rect.top;

  return blockers.some((building) => {
    const roof = {
      left: config.position.x + building.position.x - building.width / 2,
      right: config.position.x + building.position.x + building.width / 2,
      top: config.position.y + building.position.y - building.height / 2,
      bottom: config.position.y + building.position.y + building.height / 2
    };

    if (overlaps(roof)) return true;

    // Doors trigger entering a scene, so they must be clear too
    if (building.doorPosition) {
      // Use door config if available, otherwise use defaults
      const doorConfig: DoorConfig = building.doorConfig || {};
      const doorWidth = doorConfig.width || DEFAULT_DOOR_WIDTH;
      const doorHeight = doorConfig.height || DEFAULT_DOOR_HEIGHT;

      const door = {
        left: config.position.x + building.position.x + building.doorPosition.x - doorWidth / 2,
        right: config.position.x + building.position.x + building.doorPosition.x + doorWidth / 2,
        top: config.position.y + building.position.y + building.doorPosition.y - doorHeight / 2,
        bottom: config.position.y + building.position.y + building.doorPosition.y + doorHeight / 2
      };

      if (overlaps(door)) return true;
    }

    return false;
  });
}
