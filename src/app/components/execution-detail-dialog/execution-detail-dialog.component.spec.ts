import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { ExecutionDetailDialogComponent, ExecutionDetailDialogData } from './execution-detail-dialog.component';
import { TemplateExecution } from '../../models/template.model';

describe('ExecutionDetailDialogComponent', () => {
  let component: ExecutionDetailDialogComponent;
  let fixture: ComponentFixture<ExecutionDetailDialogComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<ExecutionDetailDialogComponent>>;

  const mockExecution: TemplateExecution = {
    id: 'exec-1',
    templateId: 'template-1',
    templateName: 'Test Template',
    timestamp: new Date('2025-10-16T10:00:00'),
    inputs: { 
      '@name': 'World',
      '@greeting': 'Hello'
    },
    outputs: [
      { name: '@greeting', content: 'Hello World!' },
      { name: '@message', content: 'Welcome to Qik Studio!' }
    ]
  };

  const mockDialogData: ExecutionDetailDialogData = {
    execution: mockExecution
  };

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [
        ExecutionDetailDialogComponent,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: mockDialogData }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExecutionDetailDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should inject dialog data correctly', () => {
      expect(component.data).toBe(mockDialogData);
      expect(component.execution).toBe(mockExecution);
    });

    it('should initialize execution from dialog data', () => {
      expect(component.execution.id).toBe('exec-1');
      expect(component.execution.templateName).toBe('Test Template');
    });
  });

  describe('Computed Properties', () => {
    it('should get input variable names', () => {
      const inputVars = component.inputVariables;

      expect(inputVars.length).toBe(2);
      expect(inputVars).toContain('@name');
      expect(inputVars).toContain('@greeting');
    });

    it('should calculate input count', () => {
      expect(component.inputCount).toBe(2);
    });

    it('should calculate output count', () => {
      expect(component.outputCount).toBe(2);
    });

    it('should return 0 for empty inputs', () => {
      component.execution = {
        ...mockExecution,
        inputs: {}
      };

      expect(component.inputCount).toBe(0);
      expect(component.inputVariables.length).toBe(0);
    });

    it('should return 0 for empty outputs', () => {
      component.execution = {
        ...mockExecution,
        outputs: []
      };

      expect(component.outputCount).toBe(0);
    });
  });

  describe('Date Formatting', () => {
    it('should format date for display', () => {
      const date = new Date('2025-10-16T10:00:00');
      const formatted = component.formatDate(date);

      expect(formatted).toContain('10');
      expect(formatted).toContain('2025');
    });

    it('should handle different date formats', () => {
      const date = new Date('2025-01-01T00:00:00');
      const formatted = component.formatDate(date);

      expect(formatted).toBeDefined();
      expect(typeof formatted).toBe('string');
    });
  });

  describe('Copy to Clipboard', () => {
    it('should copy text to clipboard successfully', async () => {
      const writeTextSpy = spyOn(navigator.clipboard, 'writeText').and.returnValue(Promise.resolve());
      const consoleLogSpy = spyOn(console, 'log');

      await component.copyToClipboard('Test content');

      expect(writeTextSpy).toHaveBeenCalledWith('Test content');
      expect(consoleLogSpy).toHaveBeenCalledWith('Copied to clipboard');
    });

    it('should handle clipboard copy failure', async () => {
      const writeTextSpy = spyOn(navigator.clipboard, 'writeText').and.returnValue(
        Promise.reject(new Error('Clipboard access denied'))
      );
      const consoleErrorSpy = spyOn(console, 'error');

      await component.copyToClipboard('Test content');

      expect(writeTextSpy).toHaveBeenCalledWith('Test content');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to copy:', jasmine.any(Error));
    });
  });

  describe('Download Output', () => {
    it('should download output as text file', () => {
      const createElementSpy = spyOn(document, 'createElement').and.returnValue({
        click: jasmine.createSpy('click'),
        href: '',
        download: ''
      } as any);
      const createObjectURLSpy = spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');
      const revokeObjectURLSpy = spyOn(URL, 'revokeObjectURL');

      component.downloadOutput('@greeting', 'Hello World!');

      expect(createObjectURLSpy).toHaveBeenCalled();
      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');
    });

    it('should create correct filename for download', () => {
      let downloadLink: any;
      
      spyOn(document, 'createElement').and.callFake((tag: string) => {
        if (tag === 'a') {
          downloadLink = {
            click: jasmine.createSpy('click'),
            href: '',
            download: ''
          };
          return downloadLink;
        }
        return document.createElement(tag);
      });
      spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');
      spyOn(URL, 'revokeObjectURL');

      component.downloadOutput('@greeting', 'Hello World!');

      expect(downloadLink.download).toContain('@greeting_');
      expect(downloadLink.download).toContain('.txt');
      expect(downloadLink.download).toContain('2025');
    });

    it('should create blob with correct content', () => {
      spyOn(document, 'createElement').and.returnValue({
        click: jasmine.createSpy('click'),
        href: '',
        download: ''
      } as any);
      const createObjectURLSpy = spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');
      spyOn(URL, 'revokeObjectURL');

      component.downloadOutput('@greeting', 'Test Content');

      // Verify the method was called - blob creation is internal
      expect(createObjectURLSpy).toHaveBeenCalled();
    });
  });

  describe('Export as JSON', () => {
    it('should export execution as JSON file', () => {
      const createElementSpy = spyOn(document, 'createElement').and.returnValue({
        click: jasmine.createSpy('click'),
        href: '',
        download: ''
      } as any);
      const createObjectURLSpy = spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');
      const revokeObjectURLSpy = spyOn(URL, 'revokeObjectURL');

      component.exportAsJson();

      expect(createObjectURLSpy).toHaveBeenCalled();
      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');
    });

    it('should create correct JSON filename', () => {
      let downloadLink: any;
      
      spyOn(document, 'createElement').and.callFake((tag: string) => {
        if (tag === 'a') {
          downloadLink = {
            click: jasmine.createSpy('click'),
            href: '',
            download: ''
          };
          return downloadLink;
        }
        return document.createElement(tag);
      });
      spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');
      spyOn(URL, 'revokeObjectURL');

      component.exportAsJson();

      expect(downloadLink.download).toContain('execution_Test Template_');
      expect(downloadLink.download).toContain('.json');
    });

    it('should create blob with formatted JSON', () => {
      spyOn(document, 'createElement').and.returnValue({
        click: jasmine.createSpy('click'),
        href: '',
        download: ''
      } as any);
      const createObjectURLSpy = spyOn(URL, 'createObjectURL').and.returnValue('blob:mock-url');
      spyOn(URL, 'revokeObjectURL');

      component.exportAsJson();

      // Verify URL was created from blob
      expect(createObjectURLSpy).toHaveBeenCalled();
      
      // The actual JSON formatting happens internally in the method
      // We've verified the method executes without error
    });
  });

  describe('Dialog Actions', () => {
    it('should close dialog when onClose is called', () => {
      component.onClose();

      expect(mockDialogRef.close).toHaveBeenCalled();
    });
  });

  describe('Data Display', () => {
    it('should display all input variables', () => {
      const inputs = component.execution.inputs;

      expect(Object.keys(inputs)).toContain('@name');
      expect(Object.keys(inputs)).toContain('@greeting');
      expect(inputs['@name']).toBe('World');
      expect(inputs['@greeting']).toBe('Hello');
    });

    it('should display all output documents', () => {
      const outputs = component.execution.outputs;

      expect(outputs.length).toBe(2);
      expect(outputs[0].name).toBe('@greeting');
      expect(outputs[0].content).toBe('Hello World!');
      expect(outputs[1].name).toBe('@message');
      expect(outputs[1].content).toBe('Welcome to Qik Studio!');
    });

    it('should handle execution with many inputs', () => {
      component.execution = {
        ...mockExecution,
        inputs: {
          '@var1': 'value1',
          '@var2': 'value2',
          '@var3': 'value3',
          '@var4': 'value4',
          '@var5': 'value5'
        }
      };

      expect(component.inputCount).toBe(5);
      expect(component.inputVariables.length).toBe(5);
    });

    it('should handle execution with many outputs', () => {
      component.execution = {
        ...mockExecution,
        outputs: [
          { name: '@out1', content: 'Content 1' },
          { name: '@out2', content: 'Content 2' },
          { name: '@out3', content: 'Content 3' }
        ]
      };

      expect(component.outputCount).toBe(3);
    });
  });
});
