import { shopApi, rentalApi } from './shopApi';
import { Shop, ShopRental } from '../types';
import { getSceneNameForPlotId } from './plotSceneMapping';

/**
 * Manages dynamic shop assignment to buildings
 */
export class ShopAssignmentService {
  private buildingShopMap: Map<string, string> = new Map(); // sceneName -> shopId
  private shopDataMap: Map<string, Shop> = new Map(); // shopId -> Shop data
  private rentalDataMap: Map<string, ShopRental> = new Map(); // shopId -> Rental data

  /**
   * Fetch user's rented shops and map them to building scene names
   */
  async loadUserShopAssignments(): Promise<void> {
    try {
      const rentalsResponse = await rentalApi.getRentals();
      if (rentalsResponse.success && rentalsResponse.data) {
        const rentals = rentalsResponse.data;

        // Clear existing mappings
        this.buildingShopMap.clear();
        this.shopDataMap.clear();
        this.rentalDataMap.clear();

        // For each rental, fetch the shop details
        for (const rental of rentals) {
          if (rental.status === 'ACTIVE' && rental.shopId) {
            this.rentalDataMap.set(rental.shopId, rental);

            // Fetch shop details
            const shopResponse = await shopApi.getShopById(rental.shopId);
            if (shopResponse.success && shopResponse.data) {
              const shop = shopResponse.data;
              this.shopDataMap.set(rental.shopId, shop);

              // Map the shop to its building scene name using plotId
              // The shop has a location.plotId from the backend
              if (shop.location && shop.location.plotId) {
                const sceneName = getSceneNameForPlotId(shop.location.plotId);
                if (sceneName) {
                  this.buildingShopMap.set(sceneName, rental.shopId);
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to load shop assignments:', error);
    }
  }

  /**
   * Get the shopId for a given building scene name
   */
  getShopIdForBuilding(sceneName: string): string | null {
    return this.buildingShopMap.get(sceneName) || null;
  }

  /**
   * Get shop data for a given shopId
   */
  getShopData(shopId: string): Shop | null {
    return this.shopDataMap.get(shopId) || null;
  }

  /**
   * Get rental data for a given shopId
   */
  getRentalData(shopId: string): ShopRental | null {
    return this.rentalDataMap.get(shopId) || null;
  }

  /**
   * Check if a building is currently a shop (has an active rental)
   */
  isBuildingShop(sceneName: string): boolean {
    return this.buildingShopMap.has(sceneName);
  }

  /**
   * Get all active shop assignments
   */
  getAllAssignments(): Map<string, string> {
    return new Map(this.buildingShopMap);
  }

  /**
   * Clear all assignments (useful for logout)
   */
  clearAssignments(): void {
    this.buildingShopMap.clear();
    this.shopDataMap.clear();
    this.rentalDataMap.clear();
  }
}

// Singleton instance
export const shopAssignmentService = new ShopAssignmentService();
