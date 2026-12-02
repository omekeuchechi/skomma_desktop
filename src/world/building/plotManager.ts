import Phaser from 'phaser';
import { loadPlot1Assets, plot_1Config } from '@world_one/terrain/plot_1/scripts/plots_scripts/plot_1.config';
import { createPlot } from '@world_one/terrain/plot_1/scripts/plots_scripts/plot';
import { createPlotDoors, getBuildingExitPosition } from '@world_one/terrain/plot_1/scripts/plots_scripts/doors';
import { checkDoorCollision } from '@world_one/terrain/plot_1/scripts/services/doorService';
import { allPlotConfigs } from '@world_one/terrain/plots/plots.config';
import { PlotConfig } from '@world_one/terrain/plot_1/scripts/types/index';
import { loadPlot2Assets } from '@world_one/terrain/plot_2/config';
import { loadPlot3Assets } from '@world_one/terrain/plot_3/config';
import { loadPlot4Assets } from '@world_one/terrain/plot_4/config';
import { loadPlot5Assets } from '@world_one/terrain/plot_5/config';
import { loadPlot6Assets } from '@world_one/terrain/plot_6/config';
import { loadPlot7Assets } from '@world_one/terrain/plot_7/config';
import { loadPlot8Assets } from '@world_one/terrain/plot_8/config';
import { loadPlot9Assets } from '@world_one/terrain/plot_9/config';
import { loadPlot10Assets } from '@world_one/terrain/plot_10/config';
import { loadPlot11Assets } from '@world_one/terrain/plot_11/config';

/**
 * All plot configurations including plot 1
 */
const allConfigsIncludingPlot1: PlotConfig[] = [
  plot_1Config,
  ...allPlotConfigs,
];

export interface PlotPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlotManagerCallbacks {
  onDoorEnter: (sceneName: string, isShop?: boolean, shopId?: string) => void;
  onLoadingStart: () => void;
  onPositionUpdate: (x: number, y: number) => void;
}

export class PlotManager {
  private scene: Phaser.Scene;
  private plots: Phaser.GameObjects.Container[] = [];
  private doors: Phaser.GameObjects.Container[] = [];
  private buildingRoofs: (Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle)[] = [];
  private decorativeObjects: Phaser.GameObjects.GameObject[] = [];
  private fountainObjects: Phaser.GameObjects.GameObject[] = [];
  private smokeObjects: Phaser.GameObjects.GameObject[] = [];
  private buildingCursors: Array<{ x: number; y: number; offsetX: number; offsetY: number; name: string }> = [];
  private activeDoor: Phaser.GameObjects.Container | null = null;
  private wasRoofCollision = false;
  private passport: Phaser.GameObjects.Container;
  private passportSize: number;
  private callbacks: PlotManagerCallbacks;
  private lastCollisionTime: number = 0;
  private collisionCooldown: number = 500; // 500ms cooldown between collision sounds
  private isSoundPlaying: boolean = false; // Track if sound is currently playing
  private isSmokeSoundPlaying: boolean = false; // Track if smoke sound is currently playing

  constructor(
    scene: Phaser.Scene,
    passport: Phaser.GameObjects.Container,
    passportSize: number,
    callbacks: PlotManagerCallbacks
  ) {
    this.scene = scene;
    this.passport = passport;
    this.passportSize = passportSize;
    this.callbacks = callbacks;
  }

  /**
   * Load plot assets in the preload phase
   */
  public static preloadAssets(scene: Phaser.Scene): void {
    loadPlot1Assets(scene);
    loadPlot2Assets(scene);
    loadPlot3Assets(scene);
    loadPlot4Assets(scene);
    loadPlot5Assets(scene);
    loadPlot6Assets(scene);
    loadPlot7Assets(scene);
    loadPlot8Assets(scene);
    loadPlot9Assets(scene);
    loadPlot10Assets(scene);
    loadPlot11Assets(scene);

    // Load plot_1 sounds
    scene.load.audio('opening_door', '/world_one/terrain/plot_1/assets/sounds/opening_door.mp3');
    scene.load.audio('wall_hit', '/world_one/terrain/plot_1/assets/sounds/wall_hit.mp3');
    // Load additional sounds
    scene.load.audio('wood_hit', '/world_one/sounds/wood-hit.mp3');
    scene.load.audio('waterfall', '/world_one/sounds/waterfall.mp3');
    scene.load.audio('fire_smoke', '/world_one/sounds/fire_smoke.mp3');
    scene.load.audio('fire_smoke', '/world_one/sounds/fire_smoke.mp3');
  }

  /**
   * Create plot and initialize buildings
   */
  public create(): void {
    // --- Plot 1 with buildings ---
    const plot1 = createPlot(this.scene, plot_1Config);
    plot1.setDepth(10);
    this.plots.push(plot1);

    // Store building roofs for collision detection from plot 1
    this.collectBuildingRoofs(plot1);

    // --- Doors from plot 1 ---
    this.doors = createPlotDoors(this.scene, plot_1Config);

    // --- Create additional plots (2-11) ---
    allPlotConfigs.forEach((config: PlotConfig) => {
      const plot = createPlot(this.scene, config);
      plot.setDepth(10);

      // Only add default ground if plot doesn't have a custom groundShape
      if (!config.groundShape) {
        const ground = this.scene.add.rectangle(
          config.position.x,
          config.position.y,
          config.width,
          config.height,
          0x707070 // Gray color for plot ground
        );
        ground.setOrigin(0.5, 0.5);
        ground.setDepth(0);
        plot.add(ground);
      }

      // Store building roofs for collision detection
      this.collectBuildingRoofs(plot);

      // Create doors for this plot
      const plotDoors = createPlotDoors(this.scene, config);
      this.doors.push(...plotDoors);

      this.plots.push(plot);
    });

    // Broadcast building cursor positions to React
    this.broadcastBuildingCursors();
  }

  /**
   * Collect building roofs from a plot for collision detection
   */
  private collectBuildingRoofs(plot: Phaser.GameObjects.Container): void {
    plot.list.forEach((child: Phaser.GameObjects.GameObject) => {
      if (child instanceof Phaser.GameObjects.Container) {
        // Collect cursor data from building container first
        const cursorOffsetX = child.getData('cursorOffsetX');
        const cursorOffsetY = child.getData('cursorOffsetY');
        const buildingName = child.getData('buildingName');
        if (cursorOffsetX !== undefined || cursorOffsetY !== undefined) {
          this.buildingCursors.push({
            x: child.x + (cursorOffsetX || 0),
            y: child.y + (cursorOffsetY || 0),
            offsetX: cursorOffsetX || 0,
            offsetY: cursorOffsetY || 0,
            name: buildingName || ''
          });
        }

        child.list.forEach((roofChild: Phaser.GameObjects.GameObject) => {
          // Collect building roofs and invisible collision rectangles
          if (
            roofChild instanceof Phaser.GameObjects.Image ||
            roofChild instanceof Phaser.GameObjects.Rectangle
          ) {
            // Check if this rectangle has collision data
            if (roofChild.getData && roofChild.getData('hasCollision') === true) {
              const objectType = roofChild.getData('objectType');
              if (objectType === 'fountain') {
                this.fountainObjects.push(roofChild);
                this.decorativeObjects.push(roofChild); // Also add to decorative objects for collision blocking
              } else {
                this.decorativeObjects.push(roofChild);
              }
            } else {
              this.buildingRoofs.push(roofChild);
            }
          }
        });

        // Collect smoke config from building container
        const smokeConfig = child.getData('smokeConfig');
        if (smokeConfig) {
          this.smokeObjects.push(child);
        }
      }
    });
  }

  /**
   * Check roof collision and prevent movement if colliding
   * @param newX - Target X position
   * @param newY - Target Y position
   * @returns true if movement should be blocked
   */
  public checkRoofCollision(newX: number, newY: number): boolean {
    let roofCollision = false;
    const tempBounds = new Phaser.Geom.Rectangle(
      newX - this.passportSize / 2,
      newY - this.passportSize / 2,
      this.passportSize,
      this.passportSize
    );

    // Check building roof collisions
    if (this.buildingRoofs.length > 0) {
      for (const roof of this.buildingRoofs) {
        if (
          Phaser.Geom.Intersects.RectangleToRectangle(tempBounds, roof.getBounds())
        ) {
          roofCollision = true;
          break;
        }
      }
    }

    // Check decorative object collisions
    if (!roofCollision && this.decorativeObjects.length > 0) {
      for (const obj of this.decorativeObjects) {
        try {
          if (
            Phaser.Geom.Intersects.RectangleToRectangle(tempBounds, (obj as any).getBounds())
          ) {
            roofCollision = true;
            break;
          }
        } catch (e) {
          // Skip objects that don't have valid bounds
          continue;
        }
      }
    }

    if (roofCollision) {
      if (!this.wasRoofCollision) {
        const now = this.scene.time.now;
        if (now - this.lastCollisionTime > this.collisionCooldown) {
          this.scene.sound.play('wood_hit', { volume: 0.5 });
          this.lastCollisionTime = now;
        }
      }
      this.wasRoofCollision = true;
    } else {
      this.wasRoofCollision = false;
    }

    return roofCollision;
  }

  /**
   * Update fountain proximity sound based on distance
   * Call this in the update loop
   */
  public updateFountainSound(passportX: number, passportY: number): void {
    if (this.fountainObjects.length === 0) {
      return;
    }

    let closestDistance = Infinity;
    let fountainConfig: any = null;

    // Find closest fountain (use center-to-center distance)
    for (const fountain of this.fountainObjects) {
      try {
        const fountainBounds = (fountain as any).getBounds();
        const fountainCenterX = fountainBounds.x + fountainBounds.width / 2;
        const fountainCenterY = fountainBounds.y + fountainBounds.height / 2;

        const distance = Math.sqrt(
          Math.pow(passportX - fountainCenterX, 2) +
          Math.pow(passportY - fountainCenterY, 2)
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          // Get fountain-specific config if available
          fountainConfig = (fountain as any).getData('fountainConfig');
        }
      } catch (e) {
        continue;
      }
    }

    // Use fountain-specific config or defaults
    const maxDistance = fountainConfig?.maxDistance || 1500;
    const baseVolume = fountainConfig?.ambientVolume || 0.5;

    // Play or adjust waterfall sound based on distance
    if (closestDistance < maxDistance) {
      // Calculate volume using natural hearing decay (exponential)
      // More realistic: sound drops quickly at first, then gradually
      const normalizedDistance = closestDistance / maxDistance;
      const volume = baseVolume * Math.pow(1 - normalizedDistance, 2);

      // Only start sound if not already playing
      if (!this.isSoundPlaying) {
        try {
          this.scene.sound.play('waterfall', { volume, loop: true });
          this.isSoundPlaying = true;
        } catch (e) {
          // Ignore AudioContext errors, just mark as not playing
          this.isSoundPlaying = false;
        }
      } else {
        // Sound is playing, just adjust volume
        try {
          const sound = this.scene.sound.get('waterfall');
          if (sound) {
            (sound as any).setVolume(volume);
          }
        } catch (e) {
          // Ignore errors, will try to restart next frame
        }
      }
    } else {
      // Mute instead of stopping to avoid AudioContext issues
      if (this.isSoundPlaying) {
        try {
          const sound = this.scene.sound.get('waterfall');
          if (sound) {
            (sound as any).setVolume(0);
          }
        } catch (e) {
          // Ignore errors
        }
        // Still mark as playing but muted
        // this.isSoundPlaying = true; // Keep this true so it can be unmuted
      }
    }
  }

  /**
   * Play smoke sound based on proximity to smoke-emitting buildings
   */
  public updateSmokeSound(passportX: number, passportY: number): void {
    if (this.smokeObjects.length === 0) {
      return;
    }

    let closestDistance = Infinity;
    let smokeConfig: any = null;

    // Find closest smoke-emitting building
    for (const smokeObj of this.smokeObjects) {
      try {
        const smokeBounds = (smokeObj as any).getBounds();
        const smokeCenterX = smokeBounds.x + smokeBounds.width / 2;
        const smokeCenterY = smokeBounds.y + smokeBounds.height / 2;

        const distance = Math.sqrt(
          Math.pow(passportX - smokeCenterX, 2) +
          Math.pow(passportY - smokeCenterY, 2)
        );

        if (distance < closestDistance) {
          closestDistance = distance;
          smokeConfig = (smokeObj as any).getData('smokeConfig');
        }
      } catch (e) {
        continue;
      }
    }

    // Use smoke-specific config or defaults
    const maxDistance = smokeConfig?.maxDistance || 1000;
    const baseVolume = smokeConfig?.ambientVolume || 0.4;
    const soundFile = smokeConfig?.soundFile || 'fire_smoke';

    // Play or adjust smoke sound based on distance
    if (closestDistance < maxDistance) {
      const normalizedDistance = closestDistance / maxDistance;
      const volume = baseVolume * Math.pow(1 - normalizedDistance, 2);

      if (!this.isSmokeSoundPlaying) {
        try {
          this.scene.sound.play(soundFile, { volume, loop: true });
          this.isSmokeSoundPlaying = true;
        } catch (e) {
          this.isSmokeSoundPlaying = false;
        }
      } else {
        try {
          const sound = this.scene.sound.get(soundFile);
          if (sound) {
            (sound as any).setVolume(volume);
          }
        } catch (e) {
          // Ignore errors
        }
      }
    } else {
      if (this.isSmokeSoundPlaying) {
        try {
          const sound = this.scene.sound.get(soundFile);
          if (sound) {
            (sound as any).setVolume(0);
          }
        } catch (e) {
          this.isSmokeSoundPlaying = false;
        }
      }
    }
  }

  /**
   * Check door collision and trigger door entry
   * Call this in the update loop
   */
  public checkDoorCollision(): void {
    const passportBounds = this.passport.getBounds();
    let overlappingDoor: Phaser.GameObjects.Container | null = null;
    for (const doorRef of this.doors) {
      if (
        Phaser.Geom.Intersects.RectangleToRectangle(
          passportBounds,
          doorRef.getBounds()
        )
      ) {
        overlappingDoor = doorRef;
        break;
      }
    }

    // Check if modal is already showing
    const showDoorModal = (window as { showDoorModal?: boolean }).showDoorModal;

    if (overlappingDoor && overlappingDoor !== this.activeDoor && !showDoorModal) {
      this.activeDoor = overlappingDoor;

      checkDoorCollision(this.passport, overlappingDoor, this.scene, (sceneName: string, _doorPosition?: { x: number; y: number }, isShop?: boolean, shopId?: string) => {
        // Check if this is a shop
        if (isShop && shopId) {
          // For shops, navigate to shop scene with dynamic shopId
          this.callbacks.onDoorEnter(`shop_${shopId}`, true, shopId);
          return;
        }

        // Find the plot config that contains this scene name
        const config = allConfigsIncludingPlot1.find((plotConfig) =>
          plotConfig.buildingRoofs.some((roof) => roof.sceneName === sceneName)
        );

        if (config) {
          const exitPosition = getBuildingExitPosition(config, sceneName);
          if (exitPosition) {
            this.callbacks.onPositionUpdate(exitPosition.x, exitPosition.y);
          }
        }

        this.callbacks.onDoorEnter(sceneName, false, undefined);
      });
    } else if (!overlappingDoor) {
      this.activeDoor = null;
    }
  }

  /**
   * Get all plot positions for mini-map
   */
  public getPlotPositions(): PlotPosition[] {
    return allConfigsIncludingPlot1.map((config) => ({
      x: config.position.x,
      y: config.position.y,
      width: config.width,
      height: config.height,
    }));
  }

  /**
   * Broadcast building cursor positions to React for DOM rendering
   */
  private broadcastBuildingCursors(): void {
    const buildingNames = this.buildingCursors.map(cursor => ({
      x: cursor.x,
      y: cursor.y,
      name: cursor.name
    }));
    window.dispatchEvent(
      new CustomEvent('buildingNamesUpdate', {
        detail: buildingNames,
      })
    );
  }

  /**
   * Clean up plot resources
   */
  public destroy(): void {
    this.plots.forEach((plot) => plot.destroy());
    this.plots = [];
    this.doors.forEach((door) => door.destroy());
    this.doors = [];
    this.buildingRoofs = [];
    this.activeDoor = null;
  }
}
