/**
 * Maps plot IDs to their corresponding indoor scene names
 * This is used to associate shops (by plotId) with the correct building door (by sceneName)
 */

export const PLOT_SCENE_MAPPING: Record<string, string> = {
  // Plot 1 buildings
  'plot_1_building_1': 'plot_1_building_1',
  'plot_1_building_2': 'plot_1_building_2',
  'plot_1_building_3': 'plot_1_building_3',
  'plot_1_building_4': 'plot_1_building_4',

  // Plot 2 buildings
  'plot_2_building_1': 'plot_2_building_1',

  // Plot 3 buildings
  'plot_3_building_1': 'plot_3_building_1',
  'plot_3_building_2': 'plot_3_building_2',

  // Plot 4 buildings
  'plot_4_building_1': 'plot_4_building_1',

  // Plot 5 buildings
  'plot_5_building_1': 'plot_5_building_1',

  // Plot 6 buildings
  'plot_6_building_1': 'plot_6_building_1',

  // Plot 7 buildings
  'plot_7_building_1': 'plot_7_building_1',
  'plot_7_building_2': 'plot_7_building_2',

  // Plot 8 buildings
  'plot_8_building_1': 'plot_8_building_1',

  // Plot 9 buildings
  'plot_9_building_1': 'plot_9_building_1',
  'plot_9_building_2': 'plot_9_building_2',

  // Plot 10 buildings
  'plot_10_building_1': 'plot_10_building_1',

  // Plot 11 buildings
  'plot_11_building_1': 'plot_11_building_1',
  'plot_11_building_2': 'plot_11_building_2',
};

/**
 * Get scene name for a given plot ID
 */
export function getSceneNameForPlotId(plotId: string): string | undefined {
  return PLOT_SCENE_MAPPING[plotId];
}

/**
 * Get plot ID for a given scene name
 */
export function getPlotIdForSceneName(sceneName: string): string | undefined {
  return Object.entries(PLOT_SCENE_MAPPING).find(
    ([, scene]) => scene === sceneName
  )?.[0];
}
