import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { FragmentsTabComponent } from './fragments-tab.component';
import { Bundle, Fragment } from '../../../../shared/models/bundle.model';
import { encode } from '../../../../shared/utils/base64.util';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

describe('FragmentsTabComponent', () => {
  let component: FragmentsTabComponent;
  let fixture: ComponentFixture<FragmentsTabComponent>;
  let router: jasmine.SpyObj<Router>;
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
    router = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [FragmentsTabComponent, NoopAnimationsModule],
      providers: [{ provide: Router, useValue: router }]
    }).compileComponents();

    fixture = TestBed.createComponent(FragmentsTabComponent);
    component = fixture.componentInstance;
    component.bundle = JSON.parse(JSON.stringify(mockBundle));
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
    it('should navigate to the add-fragment route panel', fakeAsync(() => {
      component.onAddFragment();
      tick();

      expect(router.navigate).toHaveBeenCalledWith([
        '/bundles/edit',
        'bundle-1',
        'fragments',
        'new'
      ]);
    }));

    it('should navigate to the edit-fragment route panel', fakeAsync(() => {
      component.onEditFragment(mockFragments[0]);
      tick();

      expect(router.navigate).toHaveBeenCalledWith([
        '/bundles/edit',
        'bundle-1',
        'fragments',
        'edit',
        'frag-1'
      ]);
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
