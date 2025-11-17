import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Bundle } from '../../../shared/models/bundle.model';

/**
 * Service for persisting and managing bundles in localStorage
 * Provides CRUD operations with reactive state management
 */
@Injectable({
  providedIn: 'root'
})
export class BundleStorageService {
  private static readonly STORAGE_KEY = 'qikBundles';
  
  // Reactive state management
  private bundlesSubject = new BehaviorSubject<Bundle[]>(this.loadFromStorage());
  
  /**
   * Observable stream of all bundles
   */
  public bundles$: Observable<Bundle[]> = this.bundlesSubject.asObservable();

  constructor() {
    // Initialize from localStorage
    this.bundlesSubject.next(this.loadFromStorage());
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
  save(bundle: Bundle): void {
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

    this.saveToStorage(bundles);
    this.bundlesSubject.next([...bundles]);
  }

  /**
   * Delete a bundle by ID
   * @param id Bundle ID to delete
   * @returns True if bundle was deleted, false if not found
   */
  delete(id: string): boolean {
    const bundles = this.bundlesSubject.value;
    const initialLength = bundles.length;
    const filteredBundles = bundles.filter(b => b.id !== id);
    
    if (filteredBundles.length === initialLength) {
      return false; // Bundle not found
    }

    this.saveToStorage(filteredBundles);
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
  clear(): void {
    this.saveToStorage([]);
    this.bundlesSubject.next([]);
  }

  /**
   * Load bundles from localStorage
   * @returns Array of bundles
   */
  private loadFromStorage(): Bundle[] {
    try {
      const stored = localStorage.getItem(BundleStorageService.STORAGE_KEY);
      if (!stored) {
        return [];
      }
      const bundles = JSON.parse(stored) as Bundle[];
      return Array.isArray(bundles) ? bundles : [];
    } catch (error) {
      console.error('Error loading bundles from localStorage:', error);
      return [];
    }
  }

  /**
   * Save bundles to localStorage
   * @param bundles Array of bundles to save
   */
  private saveToStorage(bundles: Bundle[]): void {
    try {
      localStorage.setItem(BundleStorageService.STORAGE_KEY, JSON.stringify(bundles));
    } catch (error) {
      console.error('Error saving bundles to localStorage:', error);
      throw new Error('Failed to save bundles to localStorage');
    }
  }
}
