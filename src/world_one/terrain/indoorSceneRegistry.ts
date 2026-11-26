import type { BuildingSceneConfig } from './plot_1/scripts/types/index';

// Import all indoor scene configurations
import { plot1Building1Config, plot1Building2Config, plot1Building3Config, plot1Building4Config } from './plot_1/indoor.config';
import { plot2Building1Config } from './plot_2/indoor.config';
import { plot3Building1Config, plot3Building2Config } from './plot_3/indoor.config';
import { plot4Building1Config } from './plot_4/indoor.config';
import { plot4GarageConfig } from './plot_4/garage.config';
import { plot5Building1Config } from './plot_5/indoor.config';
import { plot6Building1Config } from './plot_6/indoor.config';
import { plot7Building1Config, plot7Building2Config } from './plot_7/indoor.config';
import { plot8Building1Config } from './plot_8/indoor.config';
import { plot9Building1Config, plot9Building2Config } from './plot_9/indoor.config';
import { plot10Building1Config } from './plot_10/indoor.config';
import { plot11Building1Config, plot11Building2Config } from './plot_11/indoor.config';

/**
 * Registry of all indoor building scene configurations
 * Maps scene names to their BuildingSceneConfig
 */
export const INDOOR_SCENE_REGISTRY: Record<string, BuildingSceneConfig> = {
  // Plot 1 buildings
  'plot_1_building_1': plot1Building1Config,
  'plot_1_building_2': plot1Building2Config,
  'plot_1_building_3': plot1Building3Config,
  'plot_1_building_4': plot1Building4Config,

  // Plot 2 buildings
  'plot_2_building_1': plot2Building1Config,

  // Plot 3 buildings
  'plot_3_building_1': plot3Building1Config,
  'plot_3_building_2': plot3Building2Config,

  // Plot 4 buildings
  'plot_4_building_1': plot4Building1Config,
  'plot_4_garage': plot4GarageConfig,

  // Plot 5 buildings
  'plot_5_building_1': plot5Building1Config,

  // Plot 6 buildings
  'plot_6_building_1': plot6Building1Config,

  // Plot 7 buildings
  'plot_7_building_1': plot7Building1Config,
  'plot_7_building_2': plot7Building2Config,

  // Plot 8 buildings
  'plot_8_building_1': plot8Building1Config,

  // Plot 9 buildings
  'plot_9_building_1': plot9Building1Config,
  'plot_9_building_2': plot9Building2Config,

  // Plot 10 buildings
  'plot_10_building_1': plot10Building1Config,

  // Plot 11 buildings
  'plot_11_building_1': plot11Building1Config,
  'plot_11_building_2': plot11Building2Config,
};

/**
 * Get indoor scene configuration by scene name
 */
export function getIndoorSceneConfig(sceneName: string): BuildingSceneConfig | undefined {
  return INDOOR_SCENE_REGISTRY[sceneName];
}

/**
 * Get all available indoor scene names
 */
export function getAllIndoorSceneNames(): string[] {
  return Object.keys(INDOOR_SCENE_REGISTRY);
}
