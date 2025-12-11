/**
 * QikAPI request and response models
 * Based on the QikAPI OpenAPI specification
 */

/**
 * UI widget metadata extracted from a Qik script
 */
export interface QikWidget {
  /** Variable name (e.g., "@name") */
  variableName: string;
  /** Widget type (e.g., "text", "number", "email") */
  type?: string;
  /** Display title */
  title?: string;
  /** Help text */
  helpText?: string;
  /** Default value */
  defaultValue?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Options for select/dropdown widgets */
  options?: string[];
  /** Validation rules */
  validation?: string;
  /** Group name for organizing related widgets */
  group?: string;
  /** Additional metadata */
  [key: string]: any;
}

/**
 * Request to extract UI widgets from a Qik script
 */
export interface GetWidgetsRequest {
  /** Base64-encoded Qik script */
  script: string;
}

/**
 * Response containing extracted UI widgets
 */
export interface GetWidgetsResponse {
  /** Array of extracted widgets */
  widgets: QikWidget[] | null;
  /** Success indicator */
  success: boolean;
  /** Error message if unsuccessful */
  errorMessage?: string | null;
}

/**
 * Request to generate documents using Qik
 */
export interface GenerateRequest {
  /** Base64-encoded Qik script */
  script: string;
  /**
   * Dictionary of fragments where:
   * - Key: fragment ID (e.g., "9f3e...")
   * - Value: Base64-encoded fragment content
   */
  fragments: Record<string, string>;
  /**
   * Dictionary of document definitions where:
   * - Key: output path (e.g., "deploy/steps.md")
   * - Value: concatenated fragment references (e.g., "{9f3e...}{a7b2...}")
   */
  documents: Record<string, string>;
  /**
   * User input values for script variables
   * - Key: variable name (e.g., "@name")
   * - Value: user-provided value
   */
  inputs?: Record<string, string> | null;
  /** Placeholder prefix (e.g., "@{") */
  placeholderPrefix?: string | null;
  /** Placeholder suffix (e.g., "}") */
  placeholderSuffix?: string | null;
}

/**
 * Response containing generated documents
 */
export interface GenerateResponse {
  /** Success indicator */
  success: boolean;
  /**
   * Dictionary of generated documents where:
   * - Key: output path
   * - Value: Base64-encoded generated content
   */
  documents?: Record<string, string> | null;
  /** Error message if unsuccessful */
  errorMessage?: string | null;
  /** Additional generation metadata */
  metadata?: Record<string, any> | null;
}

/**
 * Request to evaluate a single expression
 */
export interface EvaluateExpressionRequest {
  /** Expression to evaluate (e.g., "upperCase(\"hello\")") */
  expression: string | null;
  /** Optional context variables */
  context?: Record<string, string> | null;
}

/**
 * Response from expression evaluation
 */
export interface EvaluateExpressionResponse {
  /** Evaluation result */
  result: string | null;
  /** Success indicator */
  success: boolean;
  /** Error message if unsuccessful */
  errorMessage?: string | null;
}
