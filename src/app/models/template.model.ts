/**
 * Represents a Qik template with its metadata and script content
 */
export interface Template {
  /** Unique identifier for the template */
  id: string;
  
  /** Display name of the template (required) */
  name: string;
  
  /** Optional description of the template's purpose */
  description?: string;
  
  /** Array of tags for categorization and filtering */
  tags: string[];
  
  /** The Qik script content */
  script: string;
  
  /** Timestamp when the template was created */
  createdAt: Date;
  
  /** Timestamp when the template was last modified */
  modifiedAt: Date;
  
  /** Timestamp when the template was last executed */
  lastUsedAt?: Date;
}

/**
 * Represents a single generated document output
 */
export interface GeneratedDocument {
  /** Name/identifier of the document */
  name: string;
  
  /** Generated markdown content */
  content: string;
}

/**
 * Represents a stored execution of a template with its inputs and outputs
 */
export interface TemplateExecution {
  /** Unique identifier for this execution */
  id: string;
  
  /** ID of the template that was executed */
  templateId: string;
  
  /** Name of the template (for display) */
  templateName: string;
  
  /** Timestamp of execution */
  timestamp: Date;
  
  /** Input values used (variable name -> value) */
  inputs: Record<string, string>;
  
  /** Generated documents from this execution */
  outputs: GeneratedDocument[];
}
