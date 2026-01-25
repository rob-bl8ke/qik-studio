import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MarkdownModule } from 'ngx-markdown';

import { DocumentPreviewComponent } from './document-preview.component';
import { Bundle } from '../../../../shared/models/bundle.model';

describe('DocumentPreviewComponent', () => {
  let component: DocumentPreviewComponent;
  let fixture: ComponentFixture<DocumentPreviewComponent>;

  const mockBundle: Bundle = {
    id: '1',
    name: 'Test Bundle',
    description: 'Test',
    version: 1,
    qikScript: 'test script',
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    documents: [
      { id: 'doc1', name: 'Doc1', outputPath: '/doc1.md', fragmentIds: [] }
    ],
    fragments: [],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DocumentPreviewComponent,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatSelectModule,
        MatTooltipModule,
        MarkdownModule.forRoot(),
        BrowserAnimationsModule
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DocumentPreviewComponent);
    component = fixture.componentInstance;
    component.bundle = mockBundle;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show empty state when no documents are generated', () => {
    fixture.detectChanges();
    const emptyState = fixture.nativeElement.querySelector('.empty-state');
    expect(emptyState).toBeTruthy();
  });

  it('should emit generate event when generate button is clicked', () => {
    spyOn(component.generate, 'emit');
    fixture.detectChanges();
    
    const generateButton = fixture.nativeElement.querySelector('.generate-button-header');
    generateButton.click();
    
    expect(component.generate.emit).toHaveBeenCalled();
  });

  it('should disable buttons when isGenerating is true', () => {
    component.isGenerating = true;
    fixture.detectChanges();
    
    const generateButton = fixture.nativeElement.querySelector('.generate-button-header');
    expect(generateButton.disabled).toBeTruthy();
  });

  it('should auto-select first document when documents are generated', () => {
    component.generatedDocuments = {
      '/doc1.md': btoa('Test content'),
      '/doc2.md': btoa('Test content 2')
    };
    component.ngOnChanges();
    
    expect(component.selectedDocumentPath).toBe('/doc1.md');
  });

  it('should get document name from bundle', () => {
    const name = component.getDocumentName('/doc1.md');
    expect(name).toBe('Doc1');
  });

  it('should decode and return document content', () => {
    const content = 'Test content';
    component.generatedDocuments = {
      '/doc1.md': btoa(content)
    };
    component.selectedDocumentPath = '/doc1.md';
    
    const decodedContent = component.getSelectedDocumentContent();
    expect(decodedContent).toBe(content);
  });

  it('should return true when documents are generated', () => {
    component.generatedDocuments = {
      '/doc1.md': 'content'
    };
    expect(component.hasGeneratedDocuments).toBeTruthy();
  });

  it('should return false when no documents are generated', () => {
    component.generatedDocuments = {};
    expect(component.hasGeneratedDocuments).toBeFalsy();
  });
});
