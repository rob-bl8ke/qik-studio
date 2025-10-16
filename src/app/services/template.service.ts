import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Template, TemplateExecution } from '../models/template.model';

/**
 * Service for managing templates and their executions
 * Handles CRUD operations and local storage persistence
 */
@Injectable({
  providedIn: 'root'
})
export class TemplateService {
  private readonly STORAGE_KEY_TEMPLATES = 'qik-studio.templates';
  private readonly STORAGE_KEY_EXECUTIONS = 'qik-studio.executions';

  private templatesSubject = new BehaviorSubject<Template[]>([]);
  private executionsSubject = new BehaviorSubject<TemplateExecution[]>([]);

  public templates$: Observable<Template[]> = this.templatesSubject.asObservable();
  public executions$: Observable<TemplateExecution[]> = this.executionsSubject.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  /**
   * Get all templates
   */
  getTemplates(): Template[] {
    return this.templatesSubject.value;
  }

  /**
   * Get a single template by ID
   */
  getTemplate(id: string): Template | undefined {
    return this.templatesSubject.value.find(t => t.id === id);
  }

  /**
   * Create a new template
   */
  createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'modifiedAt'>): Template {
    const newTemplate: Template = {
      ...template,
      id: this.generateId(),
      createdAt: new Date(),
      modifiedAt: new Date()
    };

    const templates = [...this.templatesSubject.value, newTemplate];
    this.saveTemplates(templates);
    return newTemplate;
  }

  /**
   * Update an existing template
   */
  updateTemplate(id: string, updates: Partial<Omit<Template, 'id' | 'createdAt'>>): Template | null {
    const templates = this.templatesSubject.value;
    const index = templates.findIndex(t => t.id === id);
    
    if (index === -1) {
      return null;
    }

    const updatedTemplate: Template = {
      ...templates[index],
      ...updates,
      modifiedAt: new Date()
    };

    const newTemplates = [...templates];
    newTemplates[index] = updatedTemplate;
    this.saveTemplates(newTemplates);
    
    return updatedTemplate;
  }

  /**
   * Delete a template
   */
  deleteTemplate(id: string): boolean {
    const templates = this.templatesSubject.value;
    const filteredTemplates = templates.filter(t => t.id !== id);
    
    if (filteredTemplates.length === templates.length) {
      return false; // Template not found
    }

    this.saveTemplates(filteredTemplates);
    return true;
  }

  /**
   * Duplicate a template
   */
  duplicateTemplate(id: string): Template | null {
    const original = this.getTemplate(id);
    if (!original) {
      return null;
    }

    const duplicate: Template = {
      ...original,
      id: this.generateId(),
      name: `${original.name} (Copy)`,
      createdAt: new Date(),
      modifiedAt: new Date(),
      lastUsedAt: undefined
    };

    const templates = [...this.templatesSubject.value, duplicate];
    this.saveTemplates(templates);
    return duplicate;
  }

  /**
   * Update the lastUsedAt timestamp for a template
   */
  markTemplateAsUsed(id: string): void {
    this.updateTemplate(id, { lastUsedAt: new Date() });
  }

  /**
   * Export a template as JSON
   */
  exportTemplate(id: string): string | null {
    const template = this.getTemplate(id);
    if (!template) {
      return null;
    }

    const exportData = {
      version: '1.0',
      template: template
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Import a template from JSON
   */
  importTemplate(json: string): Template | null {
    try {
      const data = JSON.parse(json);
      
      if (!data.version || !data.template) {
        throw new Error('Invalid template format');
      }

      const importedTemplate = data.template;
      
      // Create a new template with a new ID and timestamps
      const newTemplate: Template = {
        ...importedTemplate,
        id: this.generateId(),
        createdAt: new Date(),
        modifiedAt: new Date(),
        lastUsedAt: undefined,
        // Ensure dates are Date objects
        tags: Array.isArray(importedTemplate.tags) ? importedTemplate.tags : []
      };

      const templates = [...this.templatesSubject.value, newTemplate];
      this.saveTemplates(templates);
      
      return newTemplate;
    } catch (error) {
      console.error('Failed to import template:', error);
      return null;
    }
  }

  /**
   * Get all executions
   */
  getExecutions(): TemplateExecution[] {
    return this.executionsSubject.value;
  }

  /**
   * Get executions for a specific template
   */
  getTemplateExecutions(templateId: string): TemplateExecution[] {
    return this.executionsSubject.value.filter(e => e.templateId === templateId);
  }

  /**
   * Save a template execution
   */
  saveExecution(execution: Omit<TemplateExecution, 'id' | 'timestamp'>): TemplateExecution {
    const newExecution: TemplateExecution = {
      ...execution,
      id: this.generateId(),
      timestamp: new Date()
    };

    const executions = [...this.executionsSubject.value, newExecution];
    this.saveExecutions(executions);
    
    return newExecution;
  }

  /**
   * Clear execution history
   */
  clearExecutions(): void {
    this.saveExecutions([]);
  }

  /**
   * Clear execution history for a specific template
   */
  clearTemplateExecutions(templateId: string): void {
    const executions = this.executionsSubject.value.filter(e => e.templateId !== templateId);
    this.saveExecutions(executions);
  }

  /**
   * Generate a unique ID (simple UUID v4 implementation)
   */
  private generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Load templates and executions from local storage
   */
  private loadFromStorage(): void {
    try {
      // Load templates
      const templatesJson = localStorage.getItem(this.STORAGE_KEY_TEMPLATES);
      if (templatesJson) {
        const templates = JSON.parse(templatesJson) as Template[];
        // Convert date strings back to Date objects
        templates.forEach(t => {
          t.createdAt = new Date(t.createdAt);
          t.modifiedAt = new Date(t.modifiedAt);
          if (t.lastUsedAt) {
            t.lastUsedAt = new Date(t.lastUsedAt);
          }
        });
        this.templatesSubject.next(templates);
      }

      // Load executions
      const executionsJson = localStorage.getItem(this.STORAGE_KEY_EXECUTIONS);
      if (executionsJson) {
        const executions = JSON.parse(executionsJson) as TemplateExecution[];
        // Convert date strings back to Date objects
        executions.forEach(e => {
          e.timestamp = new Date(e.timestamp);
        });
        this.executionsSubject.next(executions);
      }
    } catch (error) {
      console.error('Failed to load from storage:', error);
    }
  }

  /**
   * Save templates to local storage
   */
  private saveTemplates(templates: Template[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
      this.templatesSubject.next(templates);
    } catch (error) {
      console.error('Failed to save templates:', error);
    }
  }

  /**
   * Save executions to local storage
   */
  private saveExecutions(executions: TemplateExecution[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY_EXECUTIONS, JSON.stringify(executions));
      this.executionsSubject.next(executions);
    } catch (error) {
      console.error('Failed to save executions:', error);
    }
  }
}
