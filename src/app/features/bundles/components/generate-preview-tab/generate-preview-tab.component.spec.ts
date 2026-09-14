import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { GeneratePreviewTabComponent } from './generate-preview-tab.component';
import { QikApiService } from '../../services/qik-api.service';
import { Bundle, Fragment, DocumentDefinition } from '../../../../shared/models/bundle.model';
import { QikWidget, GetWidgetsResponse, GenerateResponse } from '../../../../shared/models/qik-api.model';
import { encode } from '../../../../shared/utils/base64.util';

describe('GeneratePreviewTabComponent', () => {
  let component: GeneratePreviewTabComponent;
  let fixture: ComponentFixture<GeneratePreviewTabComponent>;
  let mockQikApi: jasmine.SpyObj<QikApiService>;

  const mockFragments: Fragment[] = [
    { id: 'frag-1', name: 'Header', content: encode('# Header') },
    { id: 'frag-2', name: 'Body', content: encode('Body content') }
  ];

  const mockDocuments: DocumentDefinition[] = [
    { id: 'doc-1', name: 'README', outputPath: 'README.md', fragmentIds: ['frag-1', 'frag-2'] },
    { id: 'doc-2', name: 'LICENSE', outputPath: 'LICENSE.md', fragmentIds: ['frag-1'] }
  ];

  let mockBundle: Bundle;

  beforeEach(async () => {
    mockQikApi = jasmine.createSpyObj('QikApiService', ['getWidgets', 'generateDocuments']);

    await TestBed.configureTestingModule({
      imports: [GeneratePreviewTabComponent, NoopAnimationsModule],
      providers: [
        { provide: QikApiService, useValue: mockQikApi }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(GeneratePreviewTabComponent);
    component = fixture.componentInstance;

    mockBundle = JSON.parse(JSON.stringify({
      id: 'bundle-1',
      name: 'Test Bundle',
      version: 1,
      qikScript: encode('@name => "value";'),
      placeholderPrefix: '@{',
      placeholderSuffix: '}',
      fragments: mockFragments,
      documents: mockDocuments,
      metadata: {
        createdAt: '2025-01-01T00:00:00Z',
        updatedAt: '2025-01-01T00:00:00Z'
      }
    }));

    component.bundle = mockBundle;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('widget loading', () => {
    it('should load widgets on init', fakeAsync(() => {
      const mockWidgets: QikWidget[] = [
        { variableName: '@name', type: 'text', title: 'Name', defaultValue: 'Test' }
      ];

      const mockResponse: GetWidgetsResponse = {
        success: true,
        widgets: mockWidgets
      };

      mockQikApi.getWidgets.and.returnValue(of(mockResponse));

      component.ngOnInit();
      tick();

      expect(mockQikApi.getWidgets).toHaveBeenCalledWith(mockBundle.qikScript);
      expect(component.widgets).toEqual(mockWidgets);
      expect(component.isLoadingWidgets).toBe(false);
    }));

    it('should handle widget loading error', fakeAsync(() => {
      mockQikApi.getWidgets.and.returnValue(of({
        success: false,
        widgets: null,
        errorMessage: 'Script syntax error'
      }));

      component.ngOnInit();
      tick();

      expect(component.widgetsError).toBe('Script syntax error');
      expect(component.widgets.length).toBe(0);
    }));

    it('should handle HTTP error during widget loading', fakeAsync(() => {
      mockQikApi.getWidgets.and.returnValue(
        throwError(() => new Error('Network error'))
      );

      component.ngOnInit();
      tick();

      expect(component.widgetsError).toBe('Network error');
      expect(component.isLoadingWidgets).toBe(false);
    }));
  });

  describe('bundle validation', () => {
    it('should validate bundle successfully when valid', fakeAsync(() => {
      mockQikApi.getWidgets.and.returnValue(of({ success: true, widgets: [] }));
      mockQikApi.generateDocuments.and.returnValue(of({ success: true, documents: {} }));
      component.ngOnInit();

      component.validateAndGenerate();
      tick();

      expect(component.validationResult.isValid).toBe(true);
      expect(component.validationResult.errors.length).toBe(0);
    }));

    it('should detect missing fragments', () => {
      component.bundle.fragments = [];

      component.validateAndGenerate();

      expect(component.validationResult.isValid).toBe(false);
      expect(component.validationResult.errors).toContain('Bundle must have at least one fragment');
    });

    it('should detect missing documents', () => {
      component.bundle.documents = [];

      component.validateAndGenerate();

      expect(component.validationResult.isValid).toBe(false);
      expect(component.validationResult.errors).toContain('Bundle must have at least one document');
    });

    it('should detect document with no fragments', () => {
      component.bundle.documents[0].fragmentIds = [];

      component.validateAndGenerate();

      expect(component.validationResult.isValid).toBe(false);
      expect(component.validationResult.errors.some(e => e.includes('must have at least one fragment'))).toBe(true);
    });

    it('should detect empty script', () => {
      component.bundle.qikScript = '';

      component.validateAndGenerate();

      expect(component.validationResult.isValid).toBe(false);
      expect(component.validationResult.errors).toContain('Qik script cannot be empty');
    });

    it('should not call generate when validation fails', fakeAsync(() => {
      mockQikApi.getWidgets.and.returnValue(of({ success: true, widgets: [] }));
      component.ngOnInit();
      
      component.bundle.fragments = [];
      component.validateAndGenerate();
      tick();

      expect(mockQikApi.generateDocuments).not.toHaveBeenCalled();
    }));
  });

  describe('document generation', () => {
    beforeEach(() => {
      mockQikApi.getWidgets.and.returnValue(of({ success: true, widgets: [] }));
      component.ngOnInit();
    });

    it('should call generateDocuments API with bundle and inputs', fakeAsync(() => {
      const mockResponse: GenerateResponse = {
        success: true,
        documents: {
          'README.md': encode('# Generated README')
        }
      };

      mockQikApi.generateDocuments.and.returnValue(of(mockResponse));

      component.validateAndGenerate();
      tick();

      expect(mockQikApi.generateDocuments).toHaveBeenCalledWith(mockBundle, jasmine.any(Object));
    }));

    it('should store generated documents on success', fakeAsync(() => {
      const generatedDocs = {
        'README.md': encode('# Generated README'),
        'LICENSE.md': encode('# License')
      };

      mockQikApi.generateDocuments.and.returnValue(of({
        success: true,
        documents: generatedDocs
      }));

      component.validateAndGenerate();
      tick();

      expect(component.generatedDocuments).toEqual(generatedDocs);
      expect(component.isGenerating).toBe(false);
    }));

    it('should handle generation error from API', fakeAsync(() => {
      mockQikApi.generateDocuments.and.returnValue(of({
        success: false,
        documents: null,
        errorMessage: 'Script execution failed'
      }));

      component.validateAndGenerate();
      tick();

      expect(component.generateError).toBe('Script execution failed');
      expect(component.generatedDocuments).toEqual({});
    }));

    it('should handle HTTP error during generation', fakeAsync(() => {
      mockQikApi.generateDocuments.and.returnValue(
        throwError(() => new Error('Server error'))
      );

      component.validateAndGenerate();
      tick();

      expect(component.generateError).toBe('Server error');
      expect(component.isGenerating).toBe(false);
    }));

    it('should pass widget input values to generation API', fakeAsync(() => {
      mockQikApi.getWidgets.and.returnValue(of({
        success: true,
        widgets: [{ variableName: '@name', type: 'text' }]
      }));

      component.ngOnInit();
      tick();

      component.onWidgetValuesChange({ '@name': 'John Doe' });

      mockQikApi.generateDocuments.and.returnValue(of({
        success: true,
        documents: {}
      }));

      component.validateAndGenerate();
      tick();

      const callArgs = mockQikApi.generateDocuments.calls.mostRecent().args;
      expect(callArgs[1]).toEqual({ '@name': 'John Doe' });
    }));
  });

  describe('component lifecycle', () => {
    it('should cleanup subscriptions on destroy', () => {
      const destroySpy = spyOn(component['destroy$'], 'next');
      const completeSpy = spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(destroySpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });

    it('should load widgets on initialization', () => {
      mockQikApi.getWidgets.and.returnValue(of({ success: true, widgets: [] }));

      component.ngOnInit();

      expect(mockQikApi.getWidgets).toHaveBeenCalledWith(mockBundle.qikScript);
    });
  });
});
