/**
 * Types for Plot_1 System
 */

export interface Position {
  x: number;
  y: number;
}

export interface Shape {
  type: 'rectangle' | 'circle' | 'triangle' | 'ellipse' | 'star' | 'diamond' | 'hexagon' | 'custom';
  width?: number;
  height?: number;
  radius?: number;
  color: string;
  texture?: string;
  points?: number; // For star (number of points) or polygon
  innerRadius?: number; // For star (inner radius)
}

export type DoorType = 'simple' | 'bank' | 'skyscraper' | 'automatic' | 'revolving';

export interface DoorConfig {
  width?: number;
  height?: number;
  rotation?: number; // Rotation in radians
  type?: DoorType;
  animationSpeed?: number; // Speed of door animation (0-1)
}

export interface BuildingRoof {
  image?: string;
  position: Position;
  width: number;
  height: number;
  hasDoor: boolean;
  doorPosition?: Position;
  doorImage?: string;
  doorConfig?: DoorConfig; // Door size, rotation, type configuration
  sceneName?: string; // Scene to load when entering through door
  isShop?: boolean; // True if this building is a shop
  shopId?: string; // Shop ID if this is a shop
  building_name?: string; // Display name for the building
  cursorOffsetX?: number; // X offset for cursor pointer
  cursorOffsetY?: number; // Y offset for cursor pointer
  cursorRotation?: number; // Rotation for cursor and building name in radians
  rotation?: number; // Rotation in radians
  roofType?: 'duplex' | 'small' | 'shop' | 'office' | 'custom' | 'bungalow' | 'detached' | 'semi-detached' | 'terraced' | 'apartment' | 'maisonette' | 'penthouse' | 'mansion' | 'shopping-center' | 'hotel' | 'school' | 'hospital' | 'church' | 'mosque' | 'stadium' | 'factory' | 'warehouse' | 'refinery' | 'power-station' | 'tower' | 'skyscraper' | 'cyber-police'; // Roof style for procedural generation
  roofColor?: string; // Color for procedural roof
  vfx?: 'smoke' | 'steam' | 'sparks' | 'data-stream' | 'none'; // Visual effects for building
}

export interface SoundConfig {
  file: string;
  trigger: 'collision' | 'proximity' | 'click';
  target: string; // shape name or building name
  volume?: number;
  loop?: boolean;
}

export interface PlotConfig {
  position: Position;
  width: number;
  height: number;
  groundShape?: 'rectangle' | 'circle' | 'triangle' | 'ellipse' | 'star' | 'diamond' | 'hexagon' | 'custom';
  groundRadius?: number;
  groundColor?: string;
  shapes: Shape[];
  shapesPositions: Position[];
  buildingRoofs: BuildingRoof[];
  objCollision: boolean[];
  objSounds: SoundConfig[];
  decorativeObjects?: DecorativeObject[];
}

export interface Door {
  image: string;
  position: Position;
  width: number;
  height: number;
  targetScene: string; // Scene to load when entering
}

export interface IndoorObject {
  type?: 'image' | 'furniture' | 'cupboard' | 'parking_space';
  furnitureType?: 'table' | 'system_setup_table' | 'chair' | 'long_perfect_chair' | 'round_glass_table' | 'one_leg_table';
  image?: string;
  position: Position;
  width: number;
  height: number;
  collision?: boolean;
  collisionPadding?: number; // Extra padding around collision area in pixels
  color?: string; // For furniture type
  rotation?: number; // Rotation in radians
  isShop?: boolean; // For cupboard type - indicates this is a shop display
  shopId?: string; // For cupboard type - shop ID to display products
  parkingNumber?: number; // For parking space type - the parking spot number
}

export interface BuildingSceneConfig {
  sceneName: string;
  position?: Position; // Position of the building in the world
  width: number;
  height: number;
  floorTexture?: string;
  floorColor?: string;
  objects: IndoorObject[];
  background?: string;
  exitDoor?: {
    position: Position;
    width: number;
    height: number;
    rotation?: number; // Rotation in radians
  };
}

export interface DecorativeObject {
  type: 'sign' | 'chair' | 'fountain' | 'tree' | 'bench' | 'lamp' | 'waterfall' | 'statue' | 'custom' | 'garage';
  position: Position;
  width?: number;
  height?: number;
  radius?: number;
  size?: number; // For fountain overall scale
  color?: string;
  texture?: string;
  rotation?: number;
  hasCollision?: boolean;
  text?: string; // For signs
  font?: string;
  fontSize?: number;
  textColor?: string; // Text color for signs
  textMaxWidth?: number; // Max width for text wrapping
  // Fountain-specific properties
  waterHeight?: number; // How high the jets shoot
  flowRate?: number; // Amount of water (affects particle density)
  basinDepth?: number; // Visual depth of the basin
  mistIntensity?: number; // How much vapor effect (0-1)
  tierCount?: number; // Number of fountain levels (1-3)
  waterColor?: string; // Color of the water
  splashRadius?: number; // How far droplets spread
  ambientVolume?: number; // Base volume level
  maxDistance?: number; // How far sound can be heard
  // Garage-specific properties
  capacity?: number; // Number of vehicles the garage can hold (determines inner room size)
  sceneName?: string; // Indoor scene name for the garage
  doorWidth?: number; // Width of the garage door
  doorHeight?: number; // Height of the garage door
}
