import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { TemplateExecutionDialogComponent, TemplateExecutionDialogData } from './template-execution-dialog.component';
import { QikApiService, WidgetMetadata, ExtractWidgetsResponse, InterpretScriptResponse } from '../../services/qik-api.service';
import { TemplateService } from '../../services/template.service';
import { Template } from '../../models/template.model';

describe('TemplateExecutionDialogComponent', () => {
  let component: TemplateExecutionDialogComponent;
  let fixture: ComponentFixture<TemplateExecutionDialogComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<TemplateExecutionDialogComponent>>;
  let mockQikApiService: jasmine.SpyObj<QikApiService>;
  let mockTemplateService: jasmine.SpyObj<TemplateService>;

  const mockTemplate: Template = {
    id: 'test-1',
    name: 'Test Template',
    description: 'Test description',
    script: '@name => "Hello " + @name + "!";',
    tags: ['test'],
    createdAt: new Date(),
    modifiedAt: new Date()
  };

  const mockDialogData: TemplateExecutionDialogData = {
    template: mockTemplate
  };

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    mockQikApiService = jasmine.createSpyObj('QikApiService', ['extractWidgets', 'interpretScript']);
    mockTemplateService = jasmine.createSpyObj('TemplateService', ['markTemplateAsUsed', 'saveExecution']);

    await TestBed.configureTestingModule({
      imports: [
        TemplateExecutionDialogComponent,
        ReactiveFormsModule,
        MatDialogModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: mockDialogData },
        { provide: QikApiService, useValue: mockQikApiService },
        { provide: TemplateService, useValue: mockTemplateService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TemplateExecutionDialogComponent);
    component = fixture.componentInstance;
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should inject dialog data correctly', () => {
      expect(component.data).toBe(mockDialogData);
      expect(component.data.template).toBe(mockTemplate);
    });
  });

  describe('Widget Extraction', () => {
    it('should extract widgets on init', () => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: 'World',
          required: true
        }
      ];

      const mockResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockResponse));

      fixture.detectChanges(); // Triggers ngOnInit

      expect(mockQikApiService.extractWidgets).toHaveBeenCalledWith({
        script: mockTemplate.script
      });
      expect(component.widgets).toEqual(mockWidgets);
      expect(component.isLoading).toBe(false);
      expect(component.error).toBeNull();
    });

    it('should handle extract widgets API error', () => {
      const mockResponse: ExtractWidgetsResponse = {
        widgets: [],
        success: false,
        errorMessage: 'Failed to parse script'
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockResponse));

      fixture.detectChanges();

      expect(component.widgets).toEqual([]);
      expect(component.error).toBe('Failed to parse script');
      expect(component.isLoading).toBe(false);
    });

    it('should handle extract widgets network error', () => {
      mockQikApiService.extractWidgets.and.returnValue(
        throwError(() => new Error('Network error'))
      );

      fixture.detectChanges();

      expect(component.error).toBe('Network error');
      expect(component.isLoading).toBe(false);
    });

    it('should extract multiple widgets', () => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: '',
          required: true
        },
        {
          variableName: '@age',
          title: 'Age',
          type: 'number',
          defaultValue: '18',
          required: false
        }
      ];

      const mockResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockResponse));

      fixture.detectChanges();

      expect(component.widgets.length).toBe(2);
      expect(component.widgets[0].variableName).toBe('@name');
      expect(component.widgets[1].variableName).toBe('@age');
    });
  });

  describe('Dynamic Form Building', () => {
    it('should build form with controls for each widget', () => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: 'John',
          required: true
        },
        {
          variableName: '@age',
          title: 'Age',
          type: 'number',
          defaultValue: '25',
          required: false
        }
      ];

      const mockResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockResponse));

      fixture.detectChanges();

      expect(component.inputForm).toBeDefined();
      expect(component.inputForm.get('@name')).toBeDefined();
      expect(component.inputForm.get('@age')).toBeDefined();
      expect(component.inputForm.get('@name')?.value).toBe('John');
      expect(component.inputForm.get('@age')?.value).toBe('25');
    });

    it('should handle widgets with empty default values', () => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@email',
          title: 'Email',
          type: 'email',
          defaultValue: '',
          required: true
        }
      ];

      const mockResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockResponse));

      fixture.detectChanges();

      expect(component.inputForm.get('@email')?.value).toBe('');
    });
  });

  describe('Template Execution', () => {
    beforeEach(() => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: 'World',
          required: true
        }
      ];

      const mockExtractResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockExtractResponse));
      fixture.detectChanges();
    });

    it('should execute template with form values', () => {
      const mockInterpretResponse: InterpretScriptResponse = {
        values: { '@name': 'Hello World!' },
        symbols: ['@name'],
        inputSymbols: ['@name'],
        success: true,
        errorMessage: null
      };

      mockQikApiService.interpretScript.and.returnValue(of(mockInterpretResponse));

      component.inputForm.patchValue({ '@name': 'World' });
      component.onExecute();

      expect(mockQikApiService.interpretScript).toHaveBeenCalledWith({
        script: mockTemplate.script,
        variables: { '@name': 'World' }
      });
      expect(component.executionResult).toEqual(mockInterpretResponse);
      expect(component.showResults).toBe(true);
      expect(component.isExecuting).toBe(false);
    });

    it('should mark template as used after successful execution', () => {
      const mockInterpretResponse: InterpretScriptResponse = {
        values: { '@name': 'Hello World!' },
        symbols: ['@name'],
        inputSymbols: ['@name'],
        success: true,
        errorMessage: null
      };

      mockQikApiService.interpretScript.and.returnValue(of(mockInterpretResponse));

      component.onExecute();

      expect(mockTemplateService.markTemplateAsUsed).toHaveBeenCalledWith(mockTemplate.id);
    });

    it('should save execution to history', () => {
      const mockInterpretResponse: InterpretScriptResponse = {
        values: { '@greeting': 'Hello World!' },
        symbols: ['@greeting', '@name'],
        inputSymbols: ['@name'],
        success: true,
        errorMessage: null
      };

      mockQikApiService.interpretScript.and.returnValue(of(mockInterpretResponse));

      component.inputForm.patchValue({ '@name': 'World' });
      component.onExecute();

      expect(mockTemplateService.saveExecution).toHaveBeenCalledWith({
        templateId: mockTemplate.id,
        templateName: mockTemplate.name,
        inputs: { '@name': 'World' },
        outputs: [{ name: '@greeting', content: 'Hello World!' }]
      });
    });

    it('should handle execution API error', () => {
      const mockInterpretResponse: InterpretScriptResponse = {
        values: {},
        symbols: [],
        inputSymbols: [],
        success: false,
        errorMessage: 'Syntax error in script'
      };

      mockQikApiService.interpretScript.and.returnValue(of(mockInterpretResponse));

      component.onExecute();

      expect(component.error).toBe('Syntax error in script');
      expect(component.executionResult).toBeNull();
      expect(component.isExecuting).toBe(false);
    });

    it('should handle execution network error', () => {
      mockQikApiService.interpretScript.and.returnValue(
        throwError(() => new Error('Connection failed'))
      );

      component.onExecute();

      expect(component.error).toBe('Connection failed');
      expect(component.isExecuting).toBe(false);
    });

    it('should not execute if form is invalid', () => {
      component.inputForm.setErrors({ invalid: true });

      component.onExecute();

      expect(mockQikApiService.interpretScript).not.toHaveBeenCalled();
    });
  });

  describe('Form Reset', () => {
    beforeEach(() => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: 'DefaultName',
          required: true
        }
      ];

      const mockExtractResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockExtractResponse));
      fixture.detectChanges();
    });

    it('should reset form to default values', () => {
      component.inputForm.patchValue({ '@name': 'CustomValue' });
      expect(component.inputForm.get('@name')?.value).toBe('CustomValue');

      component.onReset();

      expect(component.inputForm.get('@name')?.value).toBe('DefaultName');
    });

    it('should clear results on reset', () => {
      component.showResults = true;
      component.executionResult = {
        values: { '@name': 'Hello World!' },
        symbols: ['@name'],
        inputSymbols: ['@name'],
        success: true,
        errorMessage: null
      };

      component.onReset();

      expect(component.showResults).toBe(false);
      expect(component.executionResult).toBeNull();
    });

    it('should clear error on reset', () => {
      component.error = 'Some error';

      component.onReset();

      expect(component.error).toBeNull();
    });
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      const mockWidgets: WidgetMetadata[] = [
        {
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: 'World',
          required: true
        },
        {
          variableName: '@age',
          title: 'Age',
          type: 'number',
          defaultValue: '25',
          required: false
        }
      ];

      const mockExtractResponse: ExtractWidgetsResponse = {
        widgets: mockWidgets,
        success: true,
        errorMessage: null
      };

      mockQikApiService.extractWidgets.and.returnValue(of(mockExtractResponse));
      fixture.detectChanges();
    });

    it('should get widget by variable name', () => {
      const widget = component.getWidget('@name');

      expect(widget).toBeDefined();
      expect(widget?.variableName).toBe('@name');
      expect(widget?.title).toBe('Name');
    });

    it('should return undefined for non-existent widget', () => {
      const widget = component.getWidget('@nonexistent');

      expect(widget).toBeUndefined();
    });

    it('should return output variable names', () => {
      component.executionResult = {
        values: {
          '@greeting': 'Hello World!',
          '@message': 'Welcome!'
        },
        symbols: ['@greeting', '@message', '@name'],
        inputSymbols: ['@name'],
        success: true,
        errorMessage: null
      };

      const outputVars = component.outputVariables;

      expect(outputVars.length).toBe(2);
      expect(outputVars).toContain('@greeting');
      expect(outputVars).toContain('@message');
    });

    it('should return empty array when no execution result', () => {
      component.executionResult = null;

      const outputVars = component.outputVariables;

      expect(outputVars).toEqual([]);
    });
  });

  describe('Dialog Actions', () => {
    it('should close dialog', () => {
      component.onClose();

      expect(mockDialogRef.close).toHaveBeenCalled();
    });
  });
});
