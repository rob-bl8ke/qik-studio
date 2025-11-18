import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

import { DocumentsTabComponent } from './documents-tab.component';
import { DocumentDialogComponent } from '../document-dialog/document-dialog.component';
import { Bundle, DocumentDefinition, Fragment } from '../../../../shared/models/bundle.model';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

describe('DocumentsTabComponent', () => {
  let component: DocumentsTabComponent;
  let fixture: ComponentFixture<DocumentsTabComponent>;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;

  const mockFragments: Fragment[] = [
    {
      id: 'frag-1',
      name: 'Header',
      content: 'IyBIZWFkZXI=', // "# Header" in Base64
      description: 'Header fragment'
    },
    {
      id: 'frag-2',
      name: 'Footer',
      content: 'IyMgRm9vdGVy' // "## Footer" in Base64
    }
  ];

  const mockDocuments: DocumentDefinition[] = [
    {
      id: 'doc-1',
      name: 'README',
      outputPath: 'README.md',
      fragmentIds: ['frag-1', 'frag-2'],
      description: 'Main readme'
    },
    {
      id: 'doc-2',
      name: 'CHANGELOG',
      outputPath: 'CHANGELOG.md',
      fragmentIds: ['frag-1']
    }
  ];

  let mockBundle: Bundle;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsTabComponent, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentsTabComponent);
    component = fixture.componentInstance;

    // Deep copy to avoid test pollution
    mockBundle = JSON.parse(JSON.stringify({
      id: 'bundle-1',
      name: 'Test Bundle',
      version: 1,
      qikScript: 'QHRlc3QgPT4gInZhbHVlIjs=',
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

  describe('document display', () => {
    it('should render documents in table', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const rows = compiled.querySelectorAll('tr.mat-mdc-row');

      expect(rows.length).toBe(2);
    });

    it('should display document names', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const cells = compiled.querySelectorAll('td.mat-mdc-cell');
      const cellTexts = Array.from(cells).map(cell => cell.textContent?.trim());

      expect(cellTexts).toContain('README');
      expect(cellTexts).toContain('CHANGELOG');
    });

    it('should display output paths', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const cells = compiled.querySelectorAll('td.mat-mdc-cell');
      const cellTexts = Array.from(cells).map(cell => cell.textContent?.trim());

      expect(cellTexts).toContain('README.md');
      expect(cellTexts).toContain('CHANGELOG.md');
    });

    it('should display fragment counts', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const cells = compiled.querySelectorAll('td.mat-mdc-cell');
      const cellTexts = Array.from(cells).map(cell => cell.textContent?.trim());

      expect(cellTexts).toContain('2'); // README has 2 fragments
      expect(cellTexts).toContain('1'); // CHANGELOG has 1 fragment
    });

    it('should show empty state when no documents', () => {
      component.bundle.documents = [];
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const emptyState = compiled.querySelector('.empty-state');

      expect(emptyState).toBeTruthy();
      expect(emptyState?.textContent).toContain('No documents yet');
    });
  });

  describe('onAddDocument', () => {
    it('should open dialog with null document and available fragments', fakeAsync(() => {
      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);

      component.onAddDocument();
      tick();

      expect(component['dialog'].open).toHaveBeenCalledWith(
        DocumentDialogComponent,
        {
          width: '600px',
          data: {
            document: null,
            fragments: mockFragments
          }
        }
      );
    }));

    it('should add document to bundle when dialog returns result', fakeAsync(() => {
      const newDocument: DocumentDefinition = {
        id: 'doc-3',
        name: 'LICENSE',
        outputPath: 'LICENSE.md',
        fragmentIds: ['frag-1']
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(newDocument)
      } as any);

      component.onAddDocument();
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.documents.length).toBe(3);
      expect(emittedBundle!.documents[2]).toEqual(newDocument);
    }));

    it('should emit changed event when document added', fakeAsync(() => {
      const newDocument: DocumentDefinition = {
        id: 'doc-3',
        name: 'LICENSE',
        outputPath: 'LICENSE.md',
        fragmentIds: []
      };

      let changedEmitted = false;
      component.changed.subscribe(() => {
        changedEmitted = true;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(newDocument)
      } as any);

      component.onAddDocument();
      tick();

      expect(changedEmitted).toBe(true);
    }));

    it('should not update bundle when dialog is cancelled', fakeAsync(() => {
      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);
      spyOn(component.bundleChange, 'emit');

      component.onAddDocument();
      tick();

      expect(component.bundleChange.emit).not.toHaveBeenCalled();
    }));

    it('should preserve existing documents when adding new', fakeAsync(() => {
      const newDocument: DocumentDefinition = {
        id: 'doc-3',
        name: 'LICENSE',
        outputPath: 'LICENSE.md',
        fragmentIds: []
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(newDocument)
      } as any);

      component.onAddDocument();
      tick();

      expect(emittedBundle!.documents[0].id).toBe('doc-1');
      expect(emittedBundle!.documents[1].id).toBe('doc-2');
      expect(emittedBundle!.documents[2].id).toBe('doc-3');
    }));
  });

  describe('onEditDocument', () => {
    it('should open dialog with document data', fakeAsync(() => {
      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);

      component.onEditDocument(mockDocuments[0]);
      tick();

      expect(component['dialog'].open).toHaveBeenCalledWith(
        DocumentDialogComponent,
        {
          width: '600px',
          data: {
            document: mockDocuments[0],
            fragments: mockFragments
          }
        }
      );
    }));

    it('should update document when dialog returns result', fakeAsync(() => {
      const editedDocument: DocumentDefinition = {
        ...mockDocuments[0],
        name: 'Updated README',
        fragmentIds: ['frag-2']
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(editedDocument)
      } as any);

      component.onEditDocument(mockDocuments[0]);
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.documents[0].name).toBe('Updated README');
      expect(emittedBundle!.documents[0].fragmentIds).toEqual(['frag-2']);
    }));

    it('should emit changed event when document edited', fakeAsync(() => {
      const editedDocument: DocumentDefinition = {
        ...mockDocuments[0],
        name: 'Updated'
      };

      let changedEmitted = false;
      component.changed.subscribe(() => {
        changedEmitted = true;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(editedDocument)
      } as any);

      component.onEditDocument(mockDocuments[0]);
      tick();

      expect(changedEmitted).toBe(true);
    }));

    it('should not update bundle when edit is cancelled', fakeAsync(() => {
      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);
      spyOn(component.bundleChange, 'emit');

      component.onEditDocument(mockDocuments[0]);
      tick();

      expect(component.bundleChange.emit).not.toHaveBeenCalled();
    }));

    it('should only update the specific document being edited', fakeAsync(() => {
      const editedDocument: DocumentDefinition = {
        ...mockDocuments[0],
        outputPath: 'docs/README.md'
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(editedDocument)
      } as any);

      component.onEditDocument(mockDocuments[0]);
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.documents[0].id).toBe('doc-1');
      expect(emittedBundle!.documents[0].outputPath).toBe('docs/README.md');
      expect(emittedBundle!.documents[1].id).toBe('doc-2');
      expect(emittedBundle!.documents[1].outputPath).toBe('CHANGELOG.md');
    }));
  });

  describe('onDeleteDocument', () => {
    beforeEach(() => {
      confirmDialogService = jasmine.createSpyObj('ConfirmDialogService', ['confirmDelete']);
      (component as any).confirmDialog = confirmDialogService;
    });

    it('should show confirmation dialog with document name', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(false));

      component.onDeleteDocument(mockDocuments[0]);
      tick();

      expect(confirmDialogService.confirmDelete).toHaveBeenCalledWith('README', 'document');
    }));

    it('should remove document from bundle when confirmed', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      component.onDeleteDocument(mockDocuments[0]);
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.documents.length).toBe(1);
      expect(emittedBundle!.documents[0].id).toBe('doc-2');
    }));

    it('should emit changed event when document deleted', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      let changedEmitted = false;
      component.changed.subscribe(() => {
        changedEmitted = true;
      });

      component.onDeleteDocument(mockDocuments[0]);
      tick();

      expect(changedEmitted).toBe(true);
    }));

    it('should not remove document when cancelled', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(false));
      spyOn(component.bundleChange, 'emit');

      component.onDeleteDocument(mockDocuments[0]);
      tick();

      expect(component.bundleChange.emit).not.toHaveBeenCalled();
    }));

    it('should preserve other documents when one is deleted', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      component.onDeleteDocument(mockDocuments[1]);
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.documents.length).toBe(1);
      expect(emittedBundle!.documents[0].id).toBe('doc-1');
      expect(emittedBundle!.documents[0].name).toBe('README');
    }));
  });

  describe('getFragmentCount', () => {
    it('should return correct fragment count', () => {
      const count = component.getFragmentCount(mockDocuments[0]);
      expect(count).toBe(2);
    });

    it('should return 0 for document with no fragments', () => {
      const emptyDoc: DocumentDefinition = {
        id: 'doc-empty',
        name: 'Empty',
        outputPath: 'empty.md',
        fragmentIds: []
      };

      const count = component.getFragmentCount(emptyDoc);
      expect(count).toBe(0);
    });

    it('should handle single fragment correctly', () => {
      const count = component.getFragmentCount(mockDocuments[1]);
      expect(count).toBe(1);
    });
  });

  describe('component integration', () => {
    it('should have correct displayedColumns configuration', () => {
      expect(component.displayedColumns).toEqual(['name', 'outputPath', 'fragmentCount', 'actions']);
    });

    it('should render add document button', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const addButton = compiled.querySelector('button[color="primary"]');

      expect(addButton).toBeTruthy();
      expect(addButton?.textContent).toContain('Add Document');
    });

    it('should render action buttons for each document', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const editIcons = compiled.querySelectorAll('mat-icon');
      const iconTexts = Array.from(editIcons).map(icon => icon.textContent?.trim());

      expect(iconTexts.filter(text => text === 'edit').length).toBe(2);
      expect(iconTexts.filter(text => text === 'delete').length).toBe(2);
    });
  });
});
