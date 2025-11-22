import { TestBed } from '@angular/core/testing';
import localforage from 'localforage';
import { BundleStorageService } from './bundle-storage.service';
import { Bundle } from '../../../shared/models/bundle.model';

describe('BundleStorageService', () => {
  let service: BundleStorageService;

  const mockBundle: Bundle = {
    id: 'test-bundle-1',
    name: 'Test Bundle',
    description: 'Test description',
    version: 1,
    qikScript: 'QHZhcjEgPT4gIiI7',
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments: [{
      id: 'frag-1',
      name: 'Fragment 1',
      content: 'VGVzdA=='
    }],
    documents: [{
      id: 'doc-1',
      name: 'Document 1',
      outputPath: 'output.md',
      fragmentIds: ['frag-1']
    }],
    metadata: {
      createdAt: '2025-11-17T10:00:00.000Z',
      updatedAt: '2025-11-17T10:00:00.000Z'
    }
  };

  beforeEach(async () => {
    // Clear IndexedDB before each test
    await localforage.clear();

    TestBed.configureTestingModule({
      providers: [BundleStorageService]
    });
    
    service = TestBed.inject(BundleStorageService);
    
    // Wait for service to initialize
    await service['initialize']();
  });

  afterEach(async () => {
    // Clean up IndexedDB after each test
    await localforage.clear();
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with empty array when storage is empty', () => {
      const bundles = service.getAll();
      expect(bundles).toEqual([]);
    });

    it('should load bundles from storage on initialization', async () => {
      const storedBundles = [mockBundle];
      
      // Set up per-item storage with index
      await localforage.setItem(mockBundle.id, mockBundle);
      await localforage.setItem('qikBundleIndex', [{
        id: mockBundle.id,
        name: mockBundle.name,
        version: mockBundle.version,
        updatedAt: mockBundle.metadata.updatedAt,
        createdAt: mockBundle.metadata.createdAt,
        description: mockBundle.description
      }]);
      
      // Create a new instance to trigger initialization
      const newService = new BundleStorageService();
      await newService['initialize']();
      const bundles = newService.getAll();
      
      expect(bundles.length).toBe(1);
      expect(bundles[0]).toEqual(mockBundle);
    });

    it('should migrate legacy single-key storage to per-item storage', async () => {
      const storedBundles = [mockBundle];
      await localforage.setItem('qikBundles', storedBundles);
      
      // Create a new instance to trigger migration
      const newService = new BundleStorageService();
      await newService['initialize']();
      const bundles = newService.getAll();
      
      // Should have migrated the data
      expect(bundles).toEqual(storedBundles);
      
      // Legacy key should be removed
      const legacyData = await localforage.getItem('qikBundles');
      expect(legacyData).toBeNull();
      
      // Index should exist
      const index = await localforage.getItem('qikBundleIndex');
      expect(index).toBeTruthy();
      
      // Individual bundle should exist
      const bundle = await localforage.getItem(mockBundle.id);
      expect(bundle).toEqual(mockBundle);
    });

    it('should handle corrupted storage data gracefully', async () => {
      // Set corrupted index data
      await localforage.setItem('qikBundleIndex', 'invalid data' as any);
      
      const newService = new BundleStorageService();
      await newService['initialize']();
      const bundles = newService.getAll();
      
      expect(bundles).toEqual([]);
    });

    it('should handle non-array data in index', async () => {
      await localforage.setItem('qikBundleIndex', { notAnArray: true } as any);
      
      const newService = new BundleStorageService();
      await newService['initialize']();
      const bundles = newService.getAll();
      
      expect(bundles).toEqual([]);
    });
  });

  describe('getAll', () => {
    it('should return all bundles', async () => {
      await service.save(mockBundle);
      const bundles = service.getAll();
      expect(bundles.length).toBe(1);
      expect(bundles[0].id).toBe(mockBundle.id);
    });

    it('should return empty array when no bundles exist', () => {
      const bundles = service.getAll();
      expect(bundles).toEqual([]);
    });
  });

  describe('getById', () => {
    beforeEach(async () => {
      await service.save(mockBundle);
    });

    it('should return bundle when found', () => {
      const bundle = service.getById('test-bundle-1');
      expect(bundle).toBeDefined();
      expect(bundle?.id).toBe('test-bundle-1');
      expect(bundle?.name).toBe('Test Bundle');
    });

    it('should return undefined when bundle not found', () => {
      const bundle = service.getById('non-existent');
      expect(bundle).toBeUndefined();
    });
  });

  describe('save', () => {
    it('should save a new bundle', async () => {
      await service.save(mockBundle);
      
      const bundles = service.getAll();
      expect(bundles.length).toBe(1);
      expect(bundles[0].id).toBe(mockBundle.id);
      
      // Verify it was persisted to per-item storage
      const storedBundle = await localforage.getItem<Bundle>(mockBundle.id);
      expect(storedBundle).toBeTruthy();
      expect(storedBundle!.id).toBe(mockBundle.id);
      
      // Verify index was created
      const index = await localforage.getItem<any[]>('qikBundleIndex');
      expect(index).toBeTruthy();
      expect(index!.length).toBe(1);
      expect(index![0].id).toBe(mockBundle.id);
    });

    it('should update an existing bundle', async () => {
      await service.save(mockBundle);
      
      const updatedBundle = { 
        ...mockBundle, 
        name: 'Updated Name' 
      };
      await service.save(updatedBundle);
      
      const bundles = service.getAll();
      expect(bundles.length).toBe(1);
      expect(bundles[0].name).toBe('Updated Name');
    });

    it('should update the updatedAt timestamp on save', async () => {
      const originalTime = mockBundle.metadata.updatedAt;
      
      // Wait a bit to ensure timestamp changes
      await new Promise(resolve => setTimeout(resolve, 10));
      
      await service.save(mockBundle);
      const saved = service.getById(mockBundle.id);
      
      expect(saved?.metadata.updatedAt).not.toBe(originalTime);
      expect(new Date(saved!.metadata.updatedAt).getTime())
        .toBeGreaterThan(new Date(originalTime).getTime());
    });

    it('should preserve createdAt timestamp when updating', async () => {
      await service.save(mockBundle);
      const originalCreatedAt = service.getById(mockBundle.id)?.metadata.createdAt;
      
      const updatedBundle = { ...mockBundle, name: 'Updated' };
      await service.save(updatedBundle);
      
      const saved = service.getById(mockBundle.id);
      expect(saved?.metadata.createdAt).toBe(originalCreatedAt);
    });

    it('should set createdAt for new bundles if not provided', async () => {
      const bundleWithoutCreatedAt = {
        ...mockBundle,
        metadata: {
          createdAt: '',
          updatedAt: ''
        }
      };
      
      await service.save(bundleWithoutCreatedAt);
      const saved = service.getById(mockBundle.id);
      
      expect(saved?.metadata.createdAt).toBeTruthy();
      expect(saved?.metadata.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('should persist to storage', async () => {
      await service.save(mockBundle);
      
      // Verify bundle stored under its ID
      const storedBundle = await localforage.getItem<Bundle>(mockBundle.id);
      expect(storedBundle).toBeTruthy();
      expect(storedBundle!.id).toBe(mockBundle.id);
      
      // Verify index updated
      const index = await localforage.getItem<any[]>('qikBundleIndex');
      expect(index).toBeTruthy();
      expect(index!.length).toBe(1);
      expect(index![0].id).toBe(mockBundle.id);
      expect(index![0].name).toBe(mockBundle.name);
    });

    it('should handle storage errors gracefully', async () => {
      // Spy on localforage.setItem to simulate error
      spyOn(localforage, 'setItem').and.returnValue(Promise.reject(new Error('Storage quota exceeded')));
      
      await expectAsync(service.save(mockBundle)).toBeRejectedWithError('Failed to save bundle to storage');
    });
  });

  describe('delete', () => {
    beforeEach(async () => {
      await service.save(mockBundle);
    });

    it('should delete an existing bundle', async () => {
      const result = await service.delete('test-bundle-1');
      
      expect(result).toBe(true);
      expect(service.getAll().length).toBe(0);
      expect(service.getById('test-bundle-1')).toBeUndefined();
      
      // Verify removed from storage
      const storedBundle = await localforage.getItem(mockBundle.id);
      expect(storedBundle).toBeNull();
      
      // Verify index updated
      const index = await localforage.getItem<any[]>('qikBundleIndex');
      expect(index).toEqual([]);
    });

    it('should return false when deleting non-existent bundle', async () => {
      const result = await service.delete('non-existent');
      
      expect(result).toBe(false);
      expect(service.getAll().length).toBe(1);
    });

    it('should persist deletion to storage', async () => {
      await service.delete('test-bundle-1');
      
      // Verify bundle removed from per-item storage
      const storedBundle = await localforage.getItem(mockBundle.id);
      expect(storedBundle).toBeNull();
      
      // Verify index updated
      const index = await localforage.getItem<any[]>('qikBundleIndex');
      expect(index).toEqual([]);
    });

    it('should not affect other bundles', async () => {
      const bundle2 = { ...mockBundle, id: 'test-bundle-2', name: 'Bundle 2' };
      await service.save(bundle2);
      
      await service.delete('test-bundle-1');
      
      expect(service.getAll().length).toBe(1);
      expect(service.getById('test-bundle-2')).toBeDefined();
    });
  });

  describe('exists', () => {
    beforeEach(async () => {
      await service.save(mockBundle);
    });

    it('should return true for existing bundle', () => {
      expect(service.exists('test-bundle-1')).toBe(true);
    });

    it('should return false for non-existent bundle', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });

  describe('clear', () => {
    beforeEach(async () => {
      await service.save(mockBundle);
      await service.save({ ...mockBundle, id: 'bundle-2' });
    });

    it('should remove all bundles', async () => {
      await service.clear();
      
      expect(service.getAll()).toEqual([]);
    });

    it('should persist clear to storage', async () => {
      await service.clear();
      
      // Verify all bundles removed
      const bundle1 = await localforage.getItem(mockBundle.id);
      expect(bundle1).toBeNull();
      
      const bundle2 = await localforage.getItem('bundle-2');
      expect(bundle2).toBeNull();
      
      // Verify index cleared
      const index = await localforage.getItem('qikBundleIndex');
      expect(index).toBeNull();
      
      // Verify legacy key cleared
      const legacy = await localforage.getItem('qikBundles');
      expect(legacy).toBeNull();
    });
  });

  describe('bundles$ observable', () => {
    it('should emit initial state', (done) => {
      service.bundles$.subscribe(bundles => {
        expect(bundles).toEqual([]);
        done();
      });
    });

    it('should emit when bundle is saved', (done) => {
      let emissionCount = 0;
      
      service.bundles$.subscribe(bundles => {
        emissionCount++;
        if (emissionCount === 2) {
          expect(bundles.length).toBe(1);
          expect(bundles[0].id).toBe(mockBundle.id);
          done();
        }
      });
      
      service.save(mockBundle);
    });

    it('should emit when bundle is deleted', (done) => {
      service.save(mockBundle).then(() => {
        setTimeout(() => {
          let emissionCount = 0;
          
          service.bundles$.subscribe(bundles => {
            emissionCount++;
            // First emission: current state with bundle
            // Second emission: after delete
            if (emissionCount === 2) {
              expect(bundles.length).toBe(0);
              done();
            }
          });
          
          service.delete(mockBundle.id);
        }, 50);
      });
    });

    it('should emit when bundles are cleared', (done) => {
      service.save(mockBundle).then(() => {
        setTimeout(() => {
          let emissionCount = 0;
          
          service.bundles$.subscribe(bundles => {
            emissionCount++;
            // First emission: current state with bundle
            // Second emission: after clear
            if (emissionCount === 2) {
              expect(bundles).toEqual([]);
              done();
            }
          });
          
          service.clear();
        }, 50);
      });
    });
  });
});
