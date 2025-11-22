import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import localforage from 'localforage';
import { Bundle } from '../../../shared/models/bundle.model';

/**
 * Lightweight metadata entry for efficient searching and listing
 */
interface BundleIndexEntry {
  id: string;
  name: string;
  version: number;
  updatedAt: string;
  createdAt: string;
  description?: string;
}

/**
 * Service for persisting and managing bundles in IndexedDB
 * Provides CRUD operations with reactive state management
 * Uses per-item storage with metadata index for efficient searches
 */
@Injectable({
  providedIn: 'root'
})
export class BundleStorageService {
  private static readonly STORAGE_KEY = 'qikBundles'; // Legacy key for migration
  private static readonly INDEX_KEY = 'qikBundleIndex'; // Index of bundle metadata
  
  // Reactive state management
  private bundlesSubject = new BehaviorSubject<Bundle[]>([]);
  
  /**
   * Observable stream of all bundles
   */
  public bundles$: Observable<Bundle[]> = this.bundlesSubject.asObservable();

  private initialized = false;

  constructor() {
    // Configure localForage to use IndexedDB with fallback
    localforage.config({
      driver: [localforage.INDEXEDDB, localforage.LOCALSTORAGE],
      name: 'QikStudio',
      storeName: 'bundles',
      description: 'Storage for Qik document bundles'
    });
    
    // Initialize asynchronously
    this.initialize();
  }

  /**
   * Initialize storage by loading bundles from IndexedDB
   */
  private async initialize(): Promise<void> {
    if (this.initialized) return;
    
    try {
      // Migrate from legacy single-key storage if needed
      await this.migrateIfNeeded();
      
      const bundles = await this.loadFromStorage();
      this.bundlesSubject.next(bundles);
      this.initialized = true;
    } catch (error) {
      console.error('Error initializing bundle storage:', error);
      this.bundlesSubject.next([]);
      this.initialized = true;
    }
  }

  /**
   * Get all bundles
   * @returns Array of all bundles
   */
  getAll(): Bundle[] {
    return this.bundlesSubject.value;
  }

  /**
   * Get a bundle by ID
   * @param id Bundle ID
   * @returns Bundle if found, undefined otherwise
   */
  getById(id: string): Bundle | undefined {
    return this.bundlesSubject.value.find(b => b.id === id);
  }

  /**
   * Save a bundle (create or update)
   * @param bundle Bundle to save
   */
  async save(bundle: Bundle): Promise<void> {
    const bundles = this.bundlesSubject.value;
    const existingIndex = bundles.findIndex(b => b.id === bundle.id);
    
    // Update metadata
    const now = new Date().toISOString();
    const bundleToSave: Bundle = {
      ...bundle,
      metadata: {
        ...bundle.metadata,
        updatedAt: now,
        // Preserve createdAt for updates, set for new bundles
        createdAt: existingIndex >= 0 
          ? bundles[existingIndex].metadata.createdAt 
          : bundle.metadata.createdAt || now
      }
    };

    if (existingIndex >= 0) {
      // Update existing bundle
      bundles[existingIndex] = bundleToSave;
    } else {
      // Add new bundle
      bundles.push(bundleToSave);
    }

    // Save individual bundle and update index
    await this.saveBundleToStorage(bundleToSave);
    await this.updateIndex(bundles);
    this.bundlesSubject.next([...bundles]);
  }

  /**
   * Delete a bundle by ID
   * @param id Bundle ID to delete
   * @returns True if bundle was deleted, false if not found
   */
  async delete(id: string): Promise<boolean> {
    const bundles = this.bundlesSubject.value;
    const initialLength = bundles.length;
    const filteredBundles = bundles.filter(b => b.id !== id);
    
    if (filteredBundles.length === initialLength) {
      return false; // Bundle not found
    }

    // Remove from storage and update index
    await this.removeBundleFromStorage(id);
    await this.updateIndex(filteredBundles);
    this.bundlesSubject.next(filteredBundles);
    return true;
  }

  /**
   * Check if a bundle ID exists
   * @param id Bundle ID to check
   * @returns True if bundle exists
   */
  exists(id: string): boolean {
    return this.bundlesSubject.value.some(b => b.id === id);
  }

  /**
   * Clear all bundles (use with caution)
   */
  async clear(): Promise<void> {
    await this.clearStorage();
    this.bundlesSubject.next([]);
  }

  /**
   * Load bundles from per-item storage using index
   * @returns Array of bundles
   */
  private async loadFromStorage(): Promise<Bundle[]> {
    try {
      const index = await localforage.getItem<BundleIndexEntry[]>(BundleStorageService.INDEX_KEY);
      if (!Array.isArray(index) || index.length === 0) return [];

      // Fetch all bundles in parallel by their IDs
      const bundles = await Promise.all(
        index.map(entry => localforage.getItem<Bundle>(entry.id))
      );
      
      // Filter out any null/undefined entries
      return bundles.filter((b): b is Bundle => !!b);
    } catch (error) {
      console.error('Error loading bundles from IndexedDB:', error);
      return [];
    }
  }

  /**
   * Save a single bundle to storage
   * @param bundle Bundle to save
   */
  private async saveBundleToStorage(bundle: Bundle): Promise<void> {
    try {
      await localforage.setItem(bundle.id, bundle);
    } catch (error) {
      console.error('Error saving bundle to IndexedDB:', error);
      throw new Error('Failed to save bundle to storage');
    }
  }

  /**
   * Remove a single bundle from storage
   * @param id Bundle ID to remove
   */
  private async removeBundleFromStorage(id: string): Promise<void> {
    try {
      await localforage.removeItem(id);
    } catch (error) {
      console.error('Error removing bundle from IndexedDB:', error);
      throw new Error('Failed to remove bundle from storage');
    }
  }

  /**
   * Update the index with current bundle metadata
   * @param bundles Array of bundles to index
   */
  private async updateIndex(bundles: Bundle[]): Promise<void> {
    try {
      const index: BundleIndexEntry[] = bundles.map(b => ({
        id: b.id,
        name: b.name,
        version: b.version,
        updatedAt: b.metadata.updatedAt,
        createdAt: b.metadata.createdAt,
        description: b.description
      }));
      await localforage.setItem(BundleStorageService.INDEX_KEY, index);
    } catch (error) {
      console.error('Error updating index in IndexedDB:', error);
      throw new Error('Failed to update storage index');
    }
  }

  /**
   * Clear all bundles and index from storage
   */
  private async clearStorage(): Promise<void> {
    try {
      const index = await localforage.getItem<BundleIndexEntry[]>(BundleStorageService.INDEX_KEY);
      
      // Remove each bundle item
      if (Array.isArray(index)) {
        await Promise.all(index.map(entry => localforage.removeItem(entry.id)));
      }
      
      // Remove index and legacy key
      await localforage.removeItem(BundleStorageService.INDEX_KEY);
      await localforage.removeItem(BundleStorageService.STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing bundles from IndexedDB:', error);
      throw new Error('Failed to clear bundles from storage');
    }
  }

  /**
   * Migrate from legacy single-key storage to per-item storage
   * Runs once on first initialization if legacy data exists
   */
  private async migrateIfNeeded(): Promise<void> {
    try {
      const legacyData = await localforage.getItem<Bundle[]>(BundleStorageService.STORAGE_KEY);
      
      if (!Array.isArray(legacyData) || legacyData.length === 0) {
        return; // No legacy data to migrate
      }

      console.info(`Migrating ${legacyData.length} bundles from single-key to per-item storage...`);
      
      // Save each bundle individually
      await Promise.all(legacyData.map(bundle => 
        localforage.setItem(bundle.id, bundle)
      ));
      
      // Create index
      const index: BundleIndexEntry[] = legacyData.map(b => ({
        id: b.id,
        name: b.name,
        version: b.version,
        updatedAt: b.metadata.updatedAt,
        createdAt: b.metadata.createdAt,
        description: b.description
      }));
      await localforage.setItem(BundleStorageService.INDEX_KEY, index);
      
      // Remove legacy key
      await localforage.removeItem(BundleStorageService.STORAGE_KEY);
      
      console.info('Migration complete: bundles now stored per-item with index.');
    } catch (error) {
      console.warn('Migration from legacy storage failed or was not necessary:', error);
    }
  }
}
