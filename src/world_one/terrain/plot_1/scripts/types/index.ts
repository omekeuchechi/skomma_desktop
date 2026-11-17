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

export interface BuildingRoof {
  image: string;
  position: Position;
  width: number;
  height: number;
  hasDoor: boolean;
  doorPosition?: Position;
  doorImage?: string;
  sceneName?: string; // Scene to load when entering through door
  isShop?: boolean; // True if this building is a shop
  shopId?: string; // Shop ID if this is a shop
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
  groundShape?: 'rectangle' | 'circle' | 'triangle' | 'ellipse' | 'star' | 'diamond' | 'hexagon';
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
  type?: 'image' | 'furniture' | 'cupboard';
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
}

export interface BuildingSceneConfig {
  sceneName: string;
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
  type: 'sign' | 'chair' | 'fountain' | 'tree' | 'bench' | 'lamp' | 'waterfall' | 'statue' | 'custom';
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
}
