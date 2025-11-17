import { TestBed } from '@angular/core/testing';
import { BundleStorageService } from './bundle-storage.service';
import { Bundle } from '../../../shared/models/bundle.model';

describe('BundleStorageService', () => {
  let service: BundleStorageService;
  let localStorageSpy: jasmine.SpyObj<Storage>;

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

  beforeEach(() => {
    // Create a spy object for localStorage
    localStorageSpy = jasmine.createSpyObj('localStorage', ['getItem', 'setItem', 'removeItem', 'clear']);
    
    // Replace the global localStorage with our spy
    spyOnProperty(window, 'localStorage', 'get').and.returnValue(localStorageSpy);
    
    // Default: return empty storage
    localStorageSpy.getItem.and.returnValue(null);

    TestBed.configureTestingModule({
      providers: [BundleStorageService]
    });
    
    service = TestBed.inject(BundleStorageService);
  });

  afterEach(() => {
    // Clean up
    localStorageSpy.clear();
  });

  describe('initialization', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with empty array when localStorage is empty', () => {
      const bundles = service.getAll();
      expect(bundles).toEqual([]);
    });

    it('should load bundles from localStorage on initialization', () => {
      const storedBundles = [mockBundle];
      localStorageSpy.getItem.and.returnValue(JSON.stringify(storedBundles));
      
      // Create a new instance to trigger initialization
      const newService = new BundleStorageService();
      const bundles = newService.getAll();
      
      expect(bundles).toEqual(storedBundles);
      expect(localStorageSpy.getItem).toHaveBeenCalledWith('qikBundles');
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorageSpy.getItem.and.returnValue('invalid json{');
      
      const newService = new BundleStorageService();
      const bundles = newService.getAll();
      
      expect(bundles).toEqual([]);
    });

    it('should handle non-array data in localStorage', () => {
      localStorageSpy.getItem.and.returnValue(JSON.stringify({ notAnArray: true }));
      
      const newService = new BundleStorageService();
      const bundles = newService.getAll();
      
      expect(bundles).toEqual([]);
    });
  });

  describe('getAll', () => {
    it('should return all bundles', () => {
      service.save(mockBundle);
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
    beforeEach(() => {
      service.save(mockBundle);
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
    it('should save a new bundle', () => {
      service.save(mockBundle);
      
      const bundles = service.getAll();
      expect(bundles.length).toBe(1);
      expect(bundles[0].id).toBe(mockBundle.id);
      expect(localStorageSpy.setItem).toHaveBeenCalled();
    });

    it('should update an existing bundle', () => {
      service.save(mockBundle);
      
      const updatedBundle = { 
        ...mockBundle, 
        name: 'Updated Name' 
      };
      service.save(updatedBundle);
      
      const bundles = service.getAll();
      expect(bundles.length).toBe(1);
      expect(bundles[0].name).toBe('Updated Name');
    });

    it('should update the updatedAt timestamp on save', (done) => {
      const originalTime = mockBundle.metadata.updatedAt;
      
      // Wait a bit to ensure timestamp changes
      setTimeout(() => {
        service.save(mockBundle);
        const saved = service.getById(mockBundle.id);
        
        expect(saved?.metadata.updatedAt).not.toBe(originalTime);
        expect(new Date(saved!.metadata.updatedAt).getTime())
          .toBeGreaterThan(new Date(originalTime).getTime());
        done();
      }, 10);
    });

    it('should preserve createdAt timestamp when updating', () => {
      service.save(mockBundle);
      const originalCreatedAt = service.getById(mockBundle.id)?.metadata.createdAt;
      
      const updatedBundle = { ...mockBundle, name: 'Updated' };
      service.save(updatedBundle);
      
      const saved = service.getById(mockBundle.id);
      expect(saved?.metadata.createdAt).toBe(originalCreatedAt);
    });

    it('should set createdAt for new bundles if not provided', () => {
      const bundleWithoutCreatedAt = {
        ...mockBundle,
        metadata: {
          createdAt: '',
          updatedAt: ''
        }
      };
      
      service.save(bundleWithoutCreatedAt);
      const saved = service.getById(mockBundle.id);
      
      expect(saved?.metadata.createdAt).toBeTruthy();
      expect(saved?.metadata.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('should persist to localStorage', () => {
      service.save(mockBundle);
      
      expect(localStorageSpy.setItem).toHaveBeenCalledWith(
        'qikBundles',
        jasmine.any(String)
      );
    });

    it('should throw error if localStorage fails', () => {
      localStorageSpy.setItem.and.throwError('Storage quota exceeded');
      
      expect(() => service.save(mockBundle)).toThrowError('Failed to save bundles to localStorage');
    });
  });

  describe('delete', () => {
    beforeEach(() => {
      service.save(mockBundle);
    });

    it('should delete an existing bundle', () => {
      const result = service.delete('test-bundle-1');
      
      expect(result).toBe(true);
      expect(service.getAll().length).toBe(0);
      expect(service.getById('test-bundle-1')).toBeUndefined();
    });

    it('should return false when deleting non-existent bundle', () => {
      const result = service.delete('non-existent');
      
      expect(result).toBe(false);
      expect(service.getAll().length).toBe(1);
    });

    it('should persist deletion to localStorage', () => {
      service.delete('test-bundle-1');
      
      expect(localStorageSpy.setItem).toHaveBeenCalled();
    });

    it('should not affect other bundles', () => {
      const bundle2 = { ...mockBundle, id: 'test-bundle-2', name: 'Bundle 2' };
      service.save(bundle2);
      
      service.delete('test-bundle-1');
      
      expect(service.getAll().length).toBe(1);
      expect(service.getById('test-bundle-2')).toBeDefined();
    });
  });

  describe('exists', () => {
    beforeEach(() => {
      service.save(mockBundle);
    });

    it('should return true for existing bundle', () => {
      expect(service.exists('test-bundle-1')).toBe(true);
    });

    it('should return false for non-existent bundle', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });

  describe('clear', () => {
    beforeEach(() => {
      service.save(mockBundle);
      service.save({ ...mockBundle, id: 'bundle-2' });
    });

    it('should remove all bundles', () => {
      service.clear();
      
      expect(service.getAll()).toEqual([]);
    });

    it('should persist clear to localStorage', () => {
      service.clear();
      
      expect(localStorageSpy.setItem).toHaveBeenCalledWith('qikBundles', '[]');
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
      service.save(mockBundle);
      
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

    it('should emit when bundles are cleared', (done) => {
      service.save(mockBundle);
      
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
