import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { DocumentEditorPanelComponent } from './document-editor-panel.component';
import { Bundle, Fragment } from '../../../../shared/models/bundle.model';

describe('DocumentEditorPanelComponent', () => {
  let component: DocumentEditorPanelComponent;
  let fixture: ComponentFixture<DocumentEditorPanelComponent>;

  const fragments: Fragment[] = [
    { id: 'frag-1', name: 'Header', content: 'IyBIZWFkZXI=' },
    { id: 'frag-2', name: 'Body', content: 'IyBCb2R5' }
  ];

  const mockBundle: Bundle = {
    id: 'bundle-1',
    name: 'Test Bundle',
    version: 1,
    qikScript: 'QHRlc3QgPT4gInZhbHVlIjs=',
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments,
    documents: [
      {
        id: 'doc-1',
        name: 'README',
        outputPath: 'README.md',
        description: 'Main document',
        fragmentIds: ['frag-1']
      }
    ],
    metadata: {
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentEditorPanelComponent, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentEditorPanelComponent);
    component = fixture.componentInstance;
    component.bundle = JSON.parse(JSON.stringify(mockBundle));
  });

  it('should create', () => {
    component.mode = 'new';
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should initialize with current document values in edit mode', () => {
    component.mode = 'edit';
    component.documentId = 'doc-1';

    fixture.detectChanges();

    expect(component.documentForm.value.name).toBe('README');
    expect(component.documentForm.value.outputPath).toBe('README.md');
    expect(component.selectedFragmentIds).toEqual(['frag-1']);
  });

  it('should toggle fragment selection on and off', () => {
    component.mode = 'new';
    fixture.detectChanges();

    component.onFragmentToggle('frag-2', true);
    expect(component.selectedFragmentIds).toEqual(['frag-2']);

    component.onFragmentToggle('frag-2', false);
    expect(component.selectedFragmentIds).toEqual([]);
  });

  it('should reorder fragments when dropped', () => {
    component.mode = 'new';
    fixture.detectChanges();

    const dragEvent = {
      previousIndex: 0,
      currentIndex: 1
    } as CdkDragDrop<Fragment[]>;

    component.onFragmentDrop(dragEvent);

    expect(component.availableFragments[0].id).toBe('frag-2');
    expect(component.availableFragments[1].id).toBe('frag-1');
  });

  it('should not emit saved when form is invalid', () => {
    component.mode = 'new';
    fixture.detectChanges();
    spyOn(component.saved, 'emit');

    component.documentForm.patchValue({ name: '', outputPath: '' });
    component.onSave();

    expect(component.saved.emit).not.toHaveBeenCalled();
  });

  it('should emit updated bundle when adding a new document', () => {
    component.mode = 'new';
    fixture.detectChanges();
    spyOn(crypto, 'randomUUID').and.returnValue('22222222-2222-4222-8222-222222222222');

    component.selectedFragmentIds = ['frag-1', 'frag-2'];

    let emittedBundle: Bundle | undefined;
    component.saved.subscribe(bundle => {
      emittedBundle = bundle;
    });

    component.documentForm.patchValue({
      name: 'CHANGELOG',
      outputPath: 'CHANGELOG.md',
      description: 'Release notes'
    });

    component.onSave();

    expect(emittedBundle).toBeTruthy();
    expect(emittedBundle?.documents.length).toBe(2);
    const newDocument = emittedBundle?.documents.find(document => document.id === '22222222-2222-4222-8222-222222222222');
    expect(newDocument).toBeTruthy();
    expect(newDocument?.name).toBe('CHANGELOG');
    expect(newDocument?.fragmentIds).toEqual(['frag-1', 'frag-2']);
  });

  it('should update existing document in edit mode', () => {
    component.mode = 'edit';
    component.documentId = 'doc-1';
    fixture.detectChanges();

    component.selectedFragmentIds = ['frag-2'];

    let emittedBundle: Bundle | undefined;
    component.saved.subscribe(bundle => {
      emittedBundle = bundle;
    });

    component.documentForm.patchValue({
      name: 'README Updated',
      outputPath: 'README.updated.md',
      description: 'Updated document'
    });

    component.onSave();

    expect(emittedBundle).toBeTruthy();
    expect(emittedBundle?.documents.length).toBe(1);
    expect(emittedBundle?.documents[0].id).toBe('doc-1');
    expect(emittedBundle?.documents[0].name).toBe('README Updated');
    expect(emittedBundle?.documents[0].fragmentIds).toEqual(['frag-2']);
  });

  it('should emit cancelled when cancelling', () => {
    component.mode = 'new';
    fixture.detectChanges();
    spyOn(component.cancelled, 'emit');

    component.onCancel();

    expect(component.cancelled.emit).toHaveBeenCalled();
  });
});
