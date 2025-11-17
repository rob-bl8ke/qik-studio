/**
 * Bundle validation utilities
 * Used to validate bundles before generation
 */

import { Bundle } from '../models/bundle.model';

/**
 * Validation result with error messages
 */
export interface ValidationResult {
  /** Whether validation passed */
  isValid: boolean;
  /** Array of error messages (empty if valid) */
  errors: string[];
}

/**
 * Validates a bundle before generation
 * @param bundle Bundle to validate
 * @returns ValidationResult with isValid flag and error messages
 */
export function validateBundle(bundle: Bundle): ValidationResult {
  const errors: string[] = [];

  // Check bundle has at least one fragment
  if (!bundle.fragments || bundle.fragments.length === 0) {
    errors.push('Bundle must have at least one fragment');
  }

  // Check bundle has at least one document
  if (!bundle.documents || bundle.documents.length === 0) {
    errors.push('Bundle must have at least one document');
  }

  // Check each document has at least one fragment
  if (bundle.documents) {
    bundle.documents.forEach((doc, index) => {
      if (!doc.fragmentIds || doc.fragmentIds.length === 0) {
        errors.push(`Document "${doc.name}" must have at least one fragment`);
      }
    });
  }

  // Check script is not empty
  if (!bundle.qikScript || bundle.qikScript.trim().length === 0) {
    errors.push('Qik script cannot be empty');
  }

  // Check placeholder prefix/suffix are non-empty
  if (!bundle.placeholderPrefix || bundle.placeholderPrefix.length === 0) {
    errors.push('Placeholder prefix cannot be empty');
  }

  if (!bundle.placeholderSuffix || bundle.placeholderSuffix.length === 0) {
    errors.push('Placeholder suffix cannot be empty');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Checks if a fragment is referenced by any document in the bundle
 * @param fragmentId Fragment ID to check
 * @param bundle Bundle to search
 * @returns True if fragment is referenced, false otherwise
 */
export function isFragmentReferenced(fragmentId: string, bundle: Bundle): boolean {
  if (!bundle.documents) {
    return false;
  }

  return bundle.documents.some(doc => 
    doc.fragmentIds && doc.fragmentIds.includes(fragmentId)
  );
}

/**
 * Gets all documents that reference a specific fragment
 * @param fragmentId Fragment ID to search for
 * @param bundle Bundle to search
 * @returns Array of document names that reference the fragment
 */
export function getReferencingDocuments(fragmentId: string, bundle: Bundle): string[] {
  if (!bundle.documents) {
    return [];
  }

  return bundle.documents
    .filter(doc => doc.fragmentIds && doc.fragmentIds.includes(fragmentId))
    .map(doc => doc.name);
}

/**
 * Validates a fragment name is unique within the bundle
 * @param name Fragment name to validate
 * @param bundle Bundle to check against
 * @param excludeId Optional fragment ID to exclude (for edit scenarios)
 * @returns True if name is unique, false otherwise
 */
export function isFragmentNameUnique(
  name: string, 
  bundle: Bundle, 
  excludeId?: string
): boolean {
  if (!bundle.fragments) {
    return true;
  }

  return !bundle.fragments.some(f => 
    f.name === name && f.id !== excludeId
  );
}

/**
 * Validates a document name is unique within the bundle
 * @param name Document name to validate
 * @param bundle Bundle to check against
 * @param excludeId Optional document ID to exclude (for edit scenarios)
 * @returns True if name is unique, false otherwise
 */
export function isDocumentNameUnique(
  name: string, 
  bundle: Bundle, 
  excludeId?: string
): boolean {
  if (!bundle.documents) {
    return true;
  }

  return !bundle.documents.some(d => 
    d.name === name && d.id !== excludeId
  );
}
