import { TestBed } from '@angular/core/testing';
import { BundleFactoryService } from './bundle-factory.service';
import { decode } from '../../../shared/utils/base64.util';

describe('BundleFactoryService', () => {
  let service: BundleFactoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BundleFactoryService]
    });
    service = TestBed.inject(BundleFactoryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('createNew', () => {
    it('should create a bundle with required name', () => {
      const bundle = service.createNew('My Bundle');
      
      expect(bundle.name).toBe('My Bundle');
      expect(bundle.description).toBeUndefined();
    });

    it('should create a bundle with name and description', () => {
      const bundle = service.createNew('My Bundle', 'My description');
      
      expect(bundle.name).toBe('My Bundle');
      expect(bundle.description).toBe('My description');
    });

    it('should generate a valid UUID for bundle ID', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should generate unique IDs for multiple bundles', () => {
      const bundle1 = service.createNew('Bundle 1');
      const bundle2 = service.createNew('Bundle 2');
      
      expect(bundle1.id).not.toBe(bundle2.id);
    });

    it('should set version to 1', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.version).toBe(1);
    });

    it('should set default placeholder prefix to "@{"', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.placeholderPrefix).toBe('@{');
    });

    it('should set default placeholder suffix to "}"', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.placeholderSuffix).toBe('}');
    });

    it('should create Base64-encoded Qik script with default content', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.qikScript).toBeTruthy();
      const decodedScript = decode(bundle.qikScript);
      expect(decodedScript).toBe('@var1 => "";');
    });

    it('should create one example fragment', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.fragments.length).toBe(1);
      expect(bundle.fragments[0].name).toBe('Example Fragment');
    });

    it('should create fragment with Base64-encoded content', () => {
      const bundle = service.createNew('Test');
      const fragment = bundle.fragments[0];
      
      expect(fragment.content).toBeTruthy();
      const decodedContent = decode(fragment.content);
      expect(decodedContent).toContain('This is an example fragment');
      expect(decodedContent).toContain('@{var1}');
    });

    it('should create fragment with valid UUID', () => {
      const bundle = service.createNew('Test');
      const fragment = bundle.fragments[0];
      
      expect(fragment.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should create fragment with description and tags', () => {
      const bundle = service.createNew('Test');
      const fragment = bundle.fragments[0];
      
      expect(fragment.description).toBe('A sample fragment to get you started');
      expect(fragment.tags).toEqual(['example']);
    });

    it('should create one default document definition', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.documents.length).toBe(1);
      expect(bundle.documents[0].name).toBe('New Document');
    });

    it('should create document with valid UUID', () => {
      const bundle = service.createNew('Test');
      const document = bundle.documents[0];
      
      expect(document.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it('should create document with default outputPath', () => {
      const bundle = service.createNew('Test');
      const document = bundle.documents[0];
      
      expect(document.outputPath).toBe('output.md');
    });

    it('should create document with empty fragmentIds array', () => {
      const bundle = service.createNew('Test');
      const document = bundle.documents[0];
      
      expect(document.fragmentIds).toEqual([]);
    });

    it('should create document with description', () => {
      const bundle = service.createNew('Test');
      const document = bundle.documents[0];
      
      expect(document.description).toBe('A new document ready for editing');
    });

    it('should set createdAt timestamp', () => {
      const before = new Date();
      const bundle = service.createNew('Test');
      const after = new Date();
      
      expect(bundle.metadata.createdAt).toBeTruthy();
      const createdAt = new Date(bundle.metadata.createdAt);
      expect(createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });

    it('should set updatedAt timestamp equal to createdAt', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.metadata.updatedAt).toBe(bundle.metadata.createdAt);
    });

    it('should create timestamps in ISO format', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.metadata.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(bundle.metadata.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should generate unique IDs for all entities in the bundle', () => {
      const bundle = service.createNew('Test');
      
      const ids = [
        bundle.id,
        bundle.fragments[0].id,
        bundle.documents[0].id
      ];
      
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should create a valid bundle that passes basic validation', () => {
      const bundle = service.createNew('Test');
      
      expect(bundle.id).toBeTruthy();
      expect(bundle.name).toBeTruthy();
      expect(bundle.version).toBeGreaterThan(0);
      expect(bundle.qikScript).toBeTruthy();
      expect(bundle.placeholderPrefix).toBeTruthy();
      expect(bundle.placeholderSuffix).toBeTruthy();
      expect(bundle.fragments.length).toBeGreaterThan(0);
      expect(bundle.documents.length).toBeGreaterThan(0);
      expect(bundle.metadata.createdAt).toBeTruthy();
      expect(bundle.metadata.updatedAt).toBeTruthy();
    });
  });
});
