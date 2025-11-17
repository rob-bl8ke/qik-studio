/**
 * Core data model for Qik Studio
 * Represents a complete document bundle with script, fragments, and output definitions
 */

/**
 * A reusable markdown fragment that can be referenced in documents
 */
export interface Fragment {
  /** Unique identifier (UUID) - used for references, not displayed to user */
  id: string;
  /** User-visible name */
  name: string;
  /** Optional description */
  description?: string;
  /** Base64-encoded markdown content */
  content: string;
  /** Optional tags for categorization */
  tags?: string[];
}

/**
 * Definition of an output document composed of fragments
 */
export interface DocumentDefinition {
  /** Unique identifier (UUID) - used internally, not displayed to user */
  id: string;
  /** User-visible document name */
  name: string;
  /** Optional description */
  description?: string;
  /** Logical output path/filename (e.g., "deploy/steps.md") */
  outputPath: string;
  /** Ordered list of fragment IDs to compose this document */
  fragmentIds: string[];
}

/**
 * Bundle metadata for tracking creation and modification
 */
export interface BundleMetadata {
  /** ISO date string of creation time */
  createdAt: string;
  /** ISO date string of last update */
  updatedAt: string;
}

/**
 * Complete document bundle - the core unit of work in Qik Studio
 * Contains everything needed to generate documents via QikAPI
 */
export interface Bundle {
  /** Unique identifier (UUID) */
  id: string;
  /** User-visible bundle name */
  name: string;
  /** Optional description */
  description?: string;
  /** Version number (starts at 1) */
  version: number;
  /** Base64-encoded Qik script */
  qikScript: string;
  /** Placeholder prefix (e.g., "@{") */
  placeholderPrefix: string;
  /** Placeholder suffix (e.g., "}") */
  placeholderSuffix: string;
  /** Collection of reusable fragments */
  fragments: Fragment[];
  /** Collection of document output definitions */
  documents: DocumentDefinition[];
  /** Bundle metadata */
  metadata: BundleMetadata;
}
