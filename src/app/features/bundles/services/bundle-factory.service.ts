import { Injectable } from '@angular/core';
import { Bundle, Fragment, DocumentDefinition } from '../../../shared/models/bundle.model';
import { encode } from '../../../shared/utils/base64.util';

/**
 * Service for creating new bundles with proper defaults
 */
@Injectable({
  providedIn: 'root'
})
export class BundleFactoryService {
  
  /**
   * Creates a new bundle with all required defaults
   * @param name Bundle name (required)
   * @param description Optional bundle description
   * @returns New bundle with defaults applied
   */
  createNew(name: string, description?: string): Bundle {
    const now = new Date().toISOString();
    const bundleId = this.generateId();
    
    // Default Qik script: @var1 => "";
    const defaultScript = '@var1 => "";';
    const encodedScript = encode(defaultScript);
    
    // Create example fragment
    const exampleFragment = this.createExampleFragment();
    
    // Create default document definition
    const defaultDocument = this.createDefaultDocument();
    
    return {
      id: bundleId,
      name,
      description,
      version: 1,
      qikScript: encodedScript,
      placeholderPrefix: '@{',
      placeholderSuffix: '}',
      fragments: [exampleFragment],
      documents: [defaultDocument],
      metadata: {
        createdAt: now,
        updatedAt: now
      }
    };
  }

  /**
   * Creates an example fragment with placeholder
   * @returns Example fragment
   */
  private createExampleFragment(): Fragment {
    const fragmentId = this.generateId();
    const exampleContent = 'This is an example fragment. Replace @{var1} with your own value.';
    const encodedContent = encode(exampleContent);
    
    return {
      id: fragmentId,
      name: 'Example Fragment',
      description: 'A sample fragment to get you started',
      content: encodedContent,
      tags: ['example']
    };
  }

  /**
   * Creates a default document definition
   * @returns Default document definition
   */
  private createDefaultDocument(): DocumentDefinition {
    const documentId = this.generateId();
    
    return {
      id: documentId,
      name: 'New Document',
      description: 'A new document ready for editing',
      outputPath: 'output.md',
      fragmentIds: [] // Empty by default - user can add fragments
    };
  }

  /**
   * Generates a simple UUID v4
   * @returns UUID string
   */
  private generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}
