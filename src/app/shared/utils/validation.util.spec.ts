import {
  validateBundle,
  isFragmentReferenced,
  getReferencingDocuments,
  isFragmentNameUnique,
  isDocumentNameUnique,
  ValidationResult
} from './validation.util';
import { Bundle, Fragment, DocumentDefinition } from '../models/bundle.model';

describe('Validation Utilities', () => {
  let validBundle: Bundle;

  beforeEach(() => {
    validBundle = {
      id: 'bundle-1',
      name: 'Test Bundle',
      description: 'Test bundle description',
      version: 1,
      qikScript: 'QHZhcjEgPT4gIiI7', // Base64 encoded: @var1 => "";
      placeholderPrefix: '@{',
      placeholderSuffix: '}',
      fragments: [
        {
          id: 'frag-1',
          name: 'Fragment 1',
          content: 'VGVzdCBjb250ZW50' // Base64 encoded: Test content
        },
        {
          id: 'frag-2',
          name: 'Fragment 2',
          content: 'VGVzdCBjb250ZW50IDI=' // Base64 encoded: Test content 2
        }
      ],
      documents: [
        {
          id: 'doc-1',
          name: 'Document 1',
          outputPath: 'output.md',
          fragmentIds: ['frag-1', 'frag-2']
        }
      ],
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    };
  });

  describe('validateBundle', () => {
    it('should validate a correct bundle', () => {
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should fail validation when bundle has no fragments', () => {
      validBundle.fragments = [];
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Bundle must have at least one fragment');
    });

    it('should fail validation when bundle has no documents', () => {
      validBundle.documents = [];
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Bundle must have at least one document');
    });

    it('should fail validation when document has no fragments', () => {
      validBundle.documents[0].fragmentIds = [];
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Document "Document 1" must have at least one fragment');
    });

    it('should fail validation when script is empty', () => {
      validBundle.qikScript = '';
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Qik script cannot be empty');
    });

    it('should fail validation when script is only whitespace', () => {
      validBundle.qikScript = '   ';
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Qik script cannot be empty');
    });

    it('should fail validation when placeholder prefix is empty', () => {
      validBundle.placeholderPrefix = '';
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Placeholder prefix cannot be empty');
    });

    it('should fail validation when placeholder suffix is empty', () => {
      validBundle.placeholderSuffix = '';
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Placeholder suffix cannot be empty');
    });

    it('should collect multiple validation errors', () => {
      validBundle.fragments = [];
      validBundle.documents = [];
      validBundle.qikScript = '';
      const result = validateBundle(validBundle);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });

  describe('isFragmentReferenced', () => {
    it('should return true when fragment is referenced', () => {
      const result = isFragmentReferenced('frag-1', validBundle);
      expect(result).toBe(true);
    });

    it('should return false when fragment is not referenced', () => {
      const result = isFragmentReferenced('frag-999', validBundle);
      expect(result).toBe(false);
    });

    it('should return false when bundle has no documents', () => {
      validBundle.documents = [];
      const result = isFragmentReferenced('frag-1', validBundle);
      expect(result).toBe(false);
    });

    it('should handle multiple documents referencing the same fragment', () => {
      validBundle.documents.push({
        id: 'doc-2',
        name: 'Document 2',
        outputPath: 'output2.md',
        fragmentIds: ['frag-1']
      });
      const result = isFragmentReferenced('frag-1', validBundle);
      expect(result).toBe(true);
    });
  });

  describe('getReferencingDocuments', () => {
    it('should return document names that reference a fragment', () => {
      const result = getReferencingDocuments('frag-1', validBundle);
      expect(result).toEqual(['Document 1']);
    });

    it('should return empty array when fragment is not referenced', () => {
      const result = getReferencingDocuments('frag-999', validBundle);
      expect(result).toEqual([]);
    });

    it('should return multiple document names when referenced by multiple documents', () => {
      validBundle.documents.push({
        id: 'doc-2',
        name: 'Document 2',
        outputPath: 'output2.md',
        fragmentIds: ['frag-1']
      });
      const result = getReferencingDocuments('frag-1', validBundle);
      expect(result).toEqual(['Document 1', 'Document 2']);
    });

    it('should return empty array when bundle has no documents', () => {
      validBundle.documents = [];
      const result = getReferencingDocuments('frag-1', validBundle);
      expect(result).toEqual([]);
    });
  });

  describe('isFragmentNameUnique', () => {
    it('should return true for unique fragment name', () => {
      const result = isFragmentNameUnique('New Fragment', validBundle);
      expect(result).toBe(true);
    });

    it('should return false for duplicate fragment name', () => {
      const result = isFragmentNameUnique('Fragment 1', validBundle);
      expect(result).toBe(false);
    });

    it('should return true when excluding the current fragment ID', () => {
      const result = isFragmentNameUnique('Fragment 1', validBundle, 'frag-1');
      expect(result).toBe(true);
    });

    it('should return true when bundle has no fragments', () => {
      validBundle.fragments = [];
      const result = isFragmentNameUnique('Fragment 1', validBundle);
      expect(result).toBe(true);
    });
  });

  describe('isDocumentNameUnique', () => {
    it('should return true for unique document name', () => {
      const result = isDocumentNameUnique('New Document', validBundle);
      expect(result).toBe(true);
    });

    it('should return false for duplicate document name', () => {
      const result = isDocumentNameUnique('Document 1', validBundle);
      expect(result).toBe(false);
    });

    it('should return true when excluding the current document ID', () => {
      const result = isDocumentNameUnique('Document 1', validBundle, 'doc-1');
      expect(result).toBe(true);
    });

    it('should return true when bundle has no documents', () => {
      validBundle.documents = [];
      const result = isDocumentNameUnique('Document 1', validBundle);
      expect(result).toBe(true);
    });
  });
});
