import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async get<T>(key: string): Promise<T | undefined> {
    return await this.cacheManager.get<T>(key);
  }

  async set(key: string, value: any, ttl?: number): Promise<void> {
    await this.cacheManager.set(key, value, ttl);
  }

  async del(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  // Métodos específicos para el sistema
  async cacheVehicleData(vehicleId: string, data: any): Promise<void> {
    const key = `vehicle:${vehicleId}`;
    await this.set(key, data, 300); // 5 minutos
  }

  async getCachedVehicle(vehicleId: string): Promise<any> {
    const key = `vehicle:${vehicleId}`;
    return await this.get(key);
  }

  async cacheSearchResults(searchKey: string, results: any): Promise<void> {
    const key = `search:${searchKey}`;
    await this.set(key, results, 60); // 1 minuto
  }

  async getCachedSearchResults(searchKey: string): Promise<any> {
    const key = `search:${searchKey}`;
    return await this.get(key);
  }

  async invalidateVehicleCache(vehicleId: string): Promise<void> {
    const key = `vehicle:${vehicleId}`;
    await this.del(key);
  }

  async invalidateDealerCache(dealerId: string): Promise<void> {
    // Invalidar todos los vehículos del dealer
    // En producción, usarías Redis con pattern matching
    const pattern = `dealer:${dealerId}:*`;
    console.log(`Invalidating cache pattern: ${pattern}`);
  }

  async cacheUserSession(userId: string, sessionData: any): Promise<void> {
    const key = `session:${userId}`;
    await this.set(key, sessionData, 3600); // 1 hora
  }

  async getUserSession(userId: string): Promise<any> {
    const key = `session:${userId}`;
    return await this.get(key);
  }

  async cacheDashboardStats(stats: any, ttl: number = 300): Promise<void> {
    await this.set('dashboard:stats', stats, ttl);
  }

  async getCachedDashboardStats(): Promise<any> {
    return await this.get('dashboard:stats');
  }
}
