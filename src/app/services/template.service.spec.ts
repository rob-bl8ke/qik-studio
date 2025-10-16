import { TestBed } from '@angular/core/testing';
import { TemplateService } from './template.service';
import { Template, TemplateExecution } from '../models/template.model';

describe('TemplateService', () => {
  let service: TemplateService;
  let localStorageSpy: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    
    // Clear localStorage before each test
    localStorage.clear();
    
    service = TestBed.inject(TemplateService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Template CRUD Operations', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should create a template with generated ID and timestamps', () => {
      const templateData = {
        name: 'Test Template',
        description: 'Test Description',
        tags: ['test', 'sample'],
        script: '@name => "John";'
      };

      const template = service.createTemplate(templateData);

      expect(template.id).toBeTruthy();
      expect(template.name).toBe('Test Template');
      expect(template.description).toBe('Test Description');
      expect(template.tags).toEqual(['test', 'sample']);
      expect(template.script).toBe('@name => "John";');
      expect(template.createdAt).toBeInstanceOf(Date);
      expect(template.modifiedAt).toBeInstanceOf(Date);
      expect(template.lastUsedAt).toBeUndefined();
    });

    it('should retrieve all templates', () => {
      service.createTemplate({ name: 'Template 1', tags: [], script: '' });
      service.createTemplate({ name: 'Template 2', tags: [], script: '' });

      const templates = service.getTemplates();

      expect(templates.length).toBe(2);
      expect(templates[0].name).toBe('Template 1');
      expect(templates[1].name).toBe('Template 2');
    });

    it('should retrieve a single template by ID', () => {
      const created = service.createTemplate({ name: 'Test', tags: [], script: '' });

      const retrieved = service.getTemplate(created.id);

      expect(retrieved).toBeTruthy();
      expect(retrieved?.id).toBe(created.id);
      expect(retrieved?.name).toBe('Test');
    });

    it('should return undefined for non-existent template ID', () => {
      const retrieved = service.getTemplate('non-existent-id');

      expect(retrieved).toBeUndefined();
    });

    it('should update a template', () => {
      const created = service.createTemplate({ name: 'Original', tags: [], script: '' });
      const originalModifiedAt = created.modifiedAt.getTime();

      const updated = service.updateTemplate(created.id, {
        name: 'Updated',
        description: 'New description'
      });

      expect(updated).toBeTruthy();
      expect(updated?.name).toBe('Updated');
      expect(updated?.description).toBe('New description');
      expect(updated?.modifiedAt.getTime()).toBeGreaterThanOrEqual(originalModifiedAt);
    });

    it('should return null when updating non-existent template', () => {
      const result = service.updateTemplate('non-existent-id', { name: 'Updated' });

      expect(result).toBeNull();
    });

    it('should delete a template', () => {
      const created = service.createTemplate({ name: 'To Delete', tags: [], script: '' });

      const deleted = service.deleteTemplate(created.id);

      expect(deleted).toBe(true);
      expect(service.getTemplate(created.id)).toBeUndefined();
      expect(service.getTemplates().length).toBe(0);
    });

    it('should return false when deleting non-existent template', () => {
      const result = service.deleteTemplate('non-existent-id');

      expect(result).toBe(false);
    });

    it('should duplicate a template with new ID and name', () => {
      const original = service.createTemplate({
        name: 'Original',
        description: 'Original description',
        tags: ['tag1'],
        script: '@test => "value";'
      });

      const duplicate = service.duplicateTemplate(original.id);

      expect(duplicate).toBeTruthy();
      expect(duplicate?.id).not.toBe(original.id);
      expect(duplicate?.name).toBe('Original (Copy)');
      expect(duplicate?.description).toBe('Original description');
      expect(duplicate?.tags).toEqual(['tag1']);
      expect(duplicate?.script).toBe('@test => "value";');
      expect(duplicate?.lastUsedAt).toBeUndefined();
    });

    it('should return null when duplicating non-existent template', () => {
      const result = service.duplicateTemplate('non-existent-id');

      expect(result).toBeNull();
    });

    it('should mark template as used', () => {
      const created = service.createTemplate({ name: 'Test', tags: [], script: '' });
      expect(created.lastUsedAt).toBeUndefined();

      const beforeMark = new Date().getTime();

      service.markTemplateAsUsed(created.id);

      const updated = service.getTemplate(created.id);
      expect(updated?.lastUsedAt).toBeInstanceOf(Date);
      expect(updated?.lastUsedAt!.getTime()).toBeGreaterThanOrEqual(beforeMark);
    });
  });

  describe('Import/Export', () => {
    it('should export a template as JSON', () => {
      const template = service.createTemplate({
        name: 'Export Test',
        description: 'Test export',
        tags: ['export'],
        script: '@value => "test";'
      });

      const json = service.exportTemplate(template.id);

      expect(json).toBeTruthy();
      
      const parsed = JSON.parse(json!);
      expect(parsed.version).toBe('1.0');
      expect(parsed.template.name).toBe('Export Test');
      expect(parsed.template.description).toBe('Test export');
      expect(parsed.template.tags).toEqual(['export']);
    });

    it('should return null when exporting non-existent template', () => {
      const result = service.exportTemplate('non-existent-id');

      expect(result).toBeNull();
    });

    it('should import a template from JSON', () => {
      const exportData = {
        version: '1.0',
        template: {
          id: 'old-id',
          name: 'Imported Template',
          description: 'Imported',
          tags: ['import'],
          script: '@test => "imported";',
          createdAt: new Date('2020-01-01'),
          modifiedAt: new Date('2020-01-02')
        }
      };

      const imported = service.importTemplate(JSON.stringify(exportData));

      expect(imported).toBeTruthy();
      expect(imported?.id).not.toBe('old-id'); // Should generate new ID
      expect(imported?.name).toBe('Imported Template');
      expect(imported?.description).toBe('Imported');
      expect(imported?.tags).toEqual(['import']);
      expect(imported?.script).toBe('@test => "imported";');
      expect(imported?.createdAt).toBeInstanceOf(Date);
      expect(imported?.lastUsedAt).toBeUndefined();
    });

    it('should return null when importing invalid JSON', () => {
      const result = service.importTemplate('invalid json');

      expect(result).toBeNull();
    });

    it('should return null when importing JSON without version', () => {
      const invalidData = {
        template: { name: 'Test' }
      };

      const result = service.importTemplate(JSON.stringify(invalidData));

      expect(result).toBeNull();
    });
  });

  describe('Template Executions', () => {
    it('should save a template execution', () => {
      const template = service.createTemplate({ name: 'Test', tags: [], script: '' });

      const execution = service.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: { '@name': 'John' },
        outputs: [{ name: 'output', content: 'Generated content' }]
      });

      expect(execution.id).toBeTruthy();
      expect(execution.timestamp).toBeInstanceOf(Date);
      expect(execution.templateId).toBe(template.id);
      expect(execution.inputs).toEqual({ '@name': 'John' });
    });

    it('should retrieve all executions', () => {
      const template = service.createTemplate({ name: 'Test', tags: [], script: '' });
      
      service.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: {},
        outputs: []
      });
      
      service.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: {},
        outputs: []
      });

      const executions = service.getExecutions();

      expect(executions.length).toBe(2);
    });

    it('should retrieve executions for a specific template', () => {
      const template1 = service.createTemplate({ name: 'Template 1', tags: [], script: '' });
      const template2 = service.createTemplate({ name: 'Template 2', tags: [], script: '' });

      service.saveExecution({
        templateId: template1.id,
        templateName: template1.name,
        inputs: {},
        outputs: []
      });
      
      service.saveExecution({
        templateId: template2.id,
        templateName: template2.name,
        inputs: {},
        outputs: []
      });

      const template1Executions = service.getTemplateExecutions(template1.id);

      expect(template1Executions.length).toBe(1);
      expect(template1Executions[0].templateId).toBe(template1.id);
    });

    it('should clear all executions', () => {
      const template = service.createTemplate({ name: 'Test', tags: [], script: '' });
      service.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: {},
        outputs: []
      });

      service.clearExecutions();

      expect(service.getExecutions().length).toBe(0);
    });

    it('should clear executions for a specific template', () => {
      const template1 = service.createTemplate({ name: 'Template 1', tags: [], script: '' });
      const template2 = service.createTemplate({ name: 'Template 2', tags: [], script: '' });

      service.saveExecution({
        templateId: template1.id,
        templateName: template1.name,
        inputs: {},
        outputs: []
      });
      
      service.saveExecution({
        templateId: template2.id,
        templateName: template2.name,
        inputs: {},
        outputs: []
      });

      service.clearTemplateExecutions(template1.id);

      expect(service.getExecutions().length).toBe(1);
      expect(service.getExecutions()[0].templateId).toBe(template2.id);
    });
  });

  describe('Local Storage Persistence', () => {
    it('should persist templates to localStorage', () => {
      service.createTemplate({ name: 'Persistent', tags: [], script: '' });

      const stored = localStorage.getItem('qik-studio.templates');
      expect(stored).toBeTruthy();
      
      const parsed = JSON.parse(stored!);
      expect(parsed.length).toBe(1);
      expect(parsed[0].name).toBe('Persistent');
    });

    it('should load templates from localStorage on initialization', () => {
      // Manually add data to localStorage
      const template: Template = {
        id: 'test-id',
        name: 'Loaded Template',
        tags: ['loaded'],
        script: '@test => "value";',
        createdAt: new Date(),
        modifiedAt: new Date()
      };
      localStorage.setItem('qik-studio.templates', JSON.stringify([template]));

      // Create new service instance to trigger load
      const newService = new TemplateService();

      const templates = newService.getTemplates();
      expect(templates.length).toBe(1);
      expect(templates[0].name).toBe('Loaded Template');
    });

    it('should persist executions to localStorage', () => {
      const template = service.createTemplate({ name: 'Test', tags: [], script: '' });
      service.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: {},
        outputs: []
      });

      const stored = localStorage.getItem('qik-studio.executions');
      expect(stored).toBeTruthy();
      
      const parsed = JSON.parse(stored!);
      expect(parsed.length).toBe(1);
    });
  });

  describe('Observable Streams', () => {
    it('should emit template changes through observable', (done) => {
      service.templates$.subscribe(templates => {
        if (templates.length > 0) {
          expect(templates[0].name).toBe('Observable Test');
          done();
        }
      });

      service.createTemplate({ name: 'Observable Test', tags: [], script: '' });
    });

    it('should emit execution changes through observable', (done) => {
      const template = service.createTemplate({ name: 'Test', tags: [], script: '' });

      service.executions$.subscribe(executions => {
        if (executions.length > 0) {
          expect(executions[0].templateId).toBe(template.id);
          done();
        }
      });

      service.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: {},
        outputs: []
      });
    });
  });
});
