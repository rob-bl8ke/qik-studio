import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { of } from 'rxjs';

import { FragmentsTabComponent } from './fragments-tab.component';
import { FragmentDialogComponent } from '../fragment-dialog/fragment-dialog.component';
import { Bundle, Fragment } from '../../../../shared/models/bundle.model';
import { encode } from '../../../../shared/utils/base64.util';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

describe('FragmentsTabComponent', () => {
  let component: FragmentsTabComponent;
  let fixture: ComponentFixture<FragmentsTabComponent>;
  let dialog: MatDialog;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;

  const mockFragments: Fragment[] = [
    {
      id: 'frag-1',
      name: 'Header',
      description: 'Document header',
      content: encode('# Header\n\nThis is a header'),
      tags: ['header']
    },
    {
      id: 'frag-2',
      name: 'Footer',
      content: encode('Footer content here'),
    }
  ];

  const mockBundle: Bundle = {
    id: 'bundle-1',
    name: 'Test Bundle',
    version: 1,
    qikScript: encode('widget text name "Name"'),
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments: mockFragments,
    documents: [],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FragmentsTabComponent, MatDialogModule, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(FragmentsTabComponent);
    component = fixture.componentInstance;
    dialog = TestBed.inject(MatDialog);
    component.bundle = JSON.parse(JSON.stringify(mockBundle)); // Deep copy to avoid reference issues
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('fragment display', () => {
    it('should display all fragments in table', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const rows = compiled.querySelectorAll('table tr[mat-row]');
      
      expect(rows.length).toBe(2);
    });

    it('should display fragment names', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const cellText = compiled.textContent || '';
      
      expect(cellText).toContain('Header');
      expect(cellText).toContain('Footer');
    });

    it('should show dash for missing description', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const cellText = compiled.textContent || '';
      
      expect(cellText).toContain('Document header');
      expect(cellText).toContain('-');
    });

    it('should display content preview', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const cellText = compiled.textContent || '';
      
      expect(cellText).toContain('# Header');
      expect(cellText).toContain('Footer content');
    });

    it('should truncate long content previews', () => {
      const longContent = 'A'.repeat(100);
      component.bundle = {
        ...mockBundle,
        fragments: [{
          id: 'frag-1',
          name: 'Long',
          content: encode(longContent)
        }]
      };

      const preview = component.getPreview(component.bundle.fragments[0].content);

      expect(preview.length).toBe(53); // 50 chars + '...'
      expect(preview).toContain('...');
    });
  });

  describe('onAddFragment', () => {
    it('should open dialog with null fragment data', fakeAsync(() => {
      const dialogSpy = spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);

      component.onAddFragment();
      tick();

      expect(dialogSpy).toHaveBeenCalledWith(FragmentDialogComponent, {
        width: '90vw',
        maxWidth: '1200px',
        data: { fragment: null }
      });
    }));

    it('should add fragment to bundle when dialog returns result', fakeAsync(() => {
      const newFragment: Fragment = {
        id: 'frag-3',
        name: 'New Fragment',
        content: encode('New content')
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(newFragment)
      } as any);

      component.onAddFragment();
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.fragments.length).toBe(3);
      expect(emittedBundle!.fragments[2]).toEqual(newFragment);
    }));

    it('should emit changed event when fragment added', fakeAsync(() => {
      const newFragment: Fragment = {
        id: 'frag-3',
        name: 'New Fragment',
        content: encode('New content')
      };

      let changedEmitted = false;
      component.changed.subscribe(() => {
        changedEmitted = true;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(newFragment)
      } as any);

      component.onAddFragment();
      tick();

      expect(changedEmitted).toBe(true);
    }));

    it('should not update bundle when dialog is cancelled', fakeAsync(() => {
      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);
      spyOn(component.bundleChange, 'emit');

      component.onAddFragment();
      tick();

      expect(component.bundleChange.emit).not.toHaveBeenCalled();
    }));

    it('should preserve other bundle properties when adding fragment', fakeAsync(() => {
      const newFragment: Fragment = {
        id: 'frag-3',
        name: 'New',
        content: encode('content')
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(newFragment)
      } as any);

      component.onAddFragment();
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.id).toBe(mockBundle.id);
      expect(emittedBundle!.name).toBe(mockBundle.name);
      expect(emittedBundle!.qikScript).toBe(mockBundle.qikScript);
      expect(emittedBundle!.documents).toEqual(mockBundle.documents);
    }));
  });

  describe('onEditFragment', () => {
    it('should open dialog with fragment data', fakeAsync(() => {
      const fragmentToEdit = mockFragments[0];
      const dialogSpy = spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);

      component.onEditFragment(fragmentToEdit);
      tick();

      expect(dialogSpy).toHaveBeenCalledWith(FragmentDialogComponent, {
        width: '90vw',
        maxWidth: '1200px',
        data: { fragment: fragmentToEdit }
      });
    }));

    it('should update fragment when dialog returns result', fakeAsync(() => {
      const editedFragment: Fragment = {
        ...mockFragments[0],
        name: 'Updated Header',
        description: 'Updated description'
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(editedFragment)
      } as any);

      component.onEditFragment(mockFragments[0]);
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.fragments.length).toBe(2);
      expect(emittedBundle!.fragments[0].name).toBe('Updated Header');
      expect(emittedBundle!.fragments[0].description).toBe('Updated description');
      expect(emittedBundle!.fragments[1]).toEqual(mockFragments[1]); // Other fragment unchanged
    }));

    it('should emit changed event when fragment edited', fakeAsync(() => {
      const editedFragment: Fragment = {
        ...mockFragments[0],
        name: 'Updated'
      };

      let changedEmitted = false;
      component.changed.subscribe(() => {
        changedEmitted = true;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(editedFragment)
      } as any);

      component.onEditFragment(mockFragments[0]);
      tick();

      expect(changedEmitted).toBe(true);
    }));

    it('should not update bundle when edit is cancelled', fakeAsync(() => {
      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(undefined)
      } as any);
      spyOn(component.bundleChange, 'emit');

      component.onEditFragment(mockFragments[0]);
      tick();

      expect(component.bundleChange.emit).not.toHaveBeenCalled();
    }));

    it('should only update the specific fragment being edited', fakeAsync(() => {
      const editedFragment: Fragment = {
        ...mockFragments[0],
        content: encode('New content')
      };

      let emittedBundle: Bundle | null = null;
      component.bundleChange.subscribe((updated: Bundle) => {
        emittedBundle = updated;
      });

      spyOn(component['dialog'], 'open').and.returnValue({
        afterClosed: () => of(editedFragment)
      } as any);

      component.onEditFragment(mockFragments[0]);
      tick();

      expect(emittedBundle).toBeTruthy();
      expect(emittedBundle!.fragments[0].id).toBe('frag-1');
      expect(emittedBundle!.fragments[0].content).toBe(editedFragment.content);
      expect(emittedBundle!.fragments[1].id).toBe('frag-2');
      expect(emittedBundle!.fragments[1].content).toBe(mockFragments[1].content);
    }));
  });

  describe('onDeleteFragment', () => {
    beforeEach(() => {
      confirmDialogService = jasmine.createSpyObj('ConfirmDialogService', ['confirmDelete']);
      (component as any).confirmDialog = confirmDialogService;
    });

    it('should show confirmation dialog with fragment name', () => {
      confirmDialogService.confirmDelete.and.returnValue(of(false));

      component.onDeleteFragment(mockFragments[0]);

      expect(confirmDialogService.confirmDelete).toHaveBeenCalledWith('Header', 'fragment');
    });

    it('should remove fragment when confirmed', (done) => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.fragments.length).toBe(1);
        expect(updated.fragments[0].id).toBe('frag-2');
        done();
      });

      component.onDeleteFragment(mockFragments[0]);
    });

    it('should emit changed event when fragment deleted', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      let changedEmitted = false;
      component.changed.subscribe(() => {
        changedEmitted = true;
      });

      component.onDeleteFragment(mockFragments[0]);
      tick();

      expect(changedEmitted).toBe(true);
    }));

    it('should not delete when cancelled', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(false));
      spyOn(component.bundleChange, 'emit');

      component.onDeleteFragment(mockFragments[0]);
      tick();

      expect(component.bundleChange.emit).not.toHaveBeenCalled();
    }));

    it('should preserve other fragments when deleting one', (done) => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.fragments.length).toBe(1);
        expect(updated.fragments[0]).toEqual(mockFragments[1]);
        done();
      });

      component.onDeleteFragment(mockFragments[0]);
    });
  });

  describe('getPreview', () => {
    it('should decode and return content under 50 chars', () => {
      const content = encode('Short content');

      const preview = component.getPreview(content);

      expect(preview).toBe('Short content');
    });

    it('should truncate content over 50 chars', () => {
      const longText = 'This is a very long piece of content that definitely exceeds fifty characters';
      const content = encode(longText);

      const preview = component.getPreview(content);

      expect(preview.length).toBe(53);
      expect(preview).toBe(longText.substring(0, 50) + '...');
    });

    it('should handle empty content', () => {
      const content = encode('');

      const preview = component.getPreview(content);

      expect(preview).toBe('');
    });

    it('should handle content exactly 50 chars', () => {
      const exactText = 'A'.repeat(50);
      const content = encode(exactText);

      const preview = component.getPreview(content);

      expect(preview).toBe(exactText);
      expect(preview).not.toContain('...');
    });
  });

  describe('empty state', () => {
    it('should handle bundle with no fragments', () => {
      component.bundle = {
        ...mockBundle,
        fragments: []
      };

      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const emptyState = compiled.querySelector('.empty-state');
      
      expect(emptyState).toBeTruthy();
      expect(emptyState?.textContent).toContain('No fragments yet');
    });
  });

  describe('component integration', () => {
    it('should have correct displayedColumns configuration', () => {
      expect(component.displayedColumns).toEqual(['name', 'description', 'preview', 'actions']);
    });

    it('should render add fragment button', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const addButton = compiled.querySelector('button[color="primary"]');
      
      expect(addButton).toBeTruthy();
      expect(addButton?.textContent).toContain('Add Fragment');
    });

    it('should render action buttons for each fragment', () => {
      fixture.detectChanges();

      const compiled = fixture.nativeElement as HTMLElement;
      const editIcons = compiled.querySelectorAll('mat-icon');
      const iconTexts = Array.from(editIcons).map(icon => icon.textContent?.trim());
      
      expect(iconTexts.filter(text => text === 'edit').length).toBe(2);
      expect(iconTexts.filter(text => text === 'delete').length).toBe(2);
    });
  });
});
