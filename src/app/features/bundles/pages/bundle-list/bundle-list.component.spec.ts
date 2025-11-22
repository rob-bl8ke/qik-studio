import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, BehaviorSubject } from 'rxjs';

import { BundleListComponent } from './bundle-list.component';
import { BundleStorageService } from '../../services/bundle-storage.service';
import { BundleFactoryService } from '../../services/bundle-factory.service';
import { Bundle } from '../../../../shared/models/bundle.model';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

describe('BundleListComponent', () => {
  let component: BundleListComponent;
  let fixture: ComponentFixture<BundleListComponent>;
  let mockStorage: jasmine.SpyObj<BundleStorageService>;
  let mockFactory: jasmine.SpyObj<BundleFactoryService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;
  let bundlesSubject: BehaviorSubject<Bundle[]>;

  const mockBundle: Bundle = {
    id: 'bundle-1',
    name: 'Test Bundle',
    version: 1,
    qikScript: 'QHRlc3QgPT4gInZhbHVlIjs=',
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments: [
      { id: 'frag-1', name: 'Fragment 1', content: 'Y29udGVudA==' }
    ],
    documents: [
      { id: 'doc-1', name: 'Document 1', outputPath: 'output.md', fragmentIds: ['frag-1'] }
    ],
    metadata: {
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  };

  beforeEach(async () => {
    bundlesSubject = new BehaviorSubject<Bundle[]>([mockBundle]);

    mockStorage = jasmine.createSpyObj('BundleStorageService', ['save', 'delete', 'getAll'], {
      bundles$: bundlesSubject.asObservable()
    });
    mockFactory = jasmine.createSpyObj('BundleFactoryService', ['createNew']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [BundleListComponent],
      providers: [
        { provide: BundleStorageService, useValue: mockStorage },
        { provide: BundleFactoryService, useValue: mockFactory },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BundleListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set bundles$ from storage', (done) => {
      component.bundles$.subscribe(bundles => {
        expect(bundles).toEqual([mockBundle]);
        done();
      });
    });
  });

  describe('onCreate', () => {
    it('should create new bundle, save it, and navigate to editor', async () => {
      const newBundle: Bundle = { ...mockBundle, id: 'new-bundle' };
      mockFactory.createNew.and.returnValue(newBundle);
      mockStorage.save.and.returnValue(Promise.resolve());

      await component.onCreate();

      expect(mockFactory.createNew).toHaveBeenCalled();
      expect(mockStorage.save).toHaveBeenCalledWith(newBundle);
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/bundles/edit', 'new-bundle']);
    });
  });

  describe('onEdit', () => {
    it('should navigate to bundle editor', () => {
      component.onEdit(mockBundle);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/bundles/edit', 'bundle-1']);
    });
  });

  describe('onDelete', () => {
    beforeEach(() => {
      confirmDialogService = jasmine.createSpyObj('ConfirmDialogService', ['confirmDelete']);
      (component as any).confirmDialog = confirmDialogService;
    });

    it('should delete bundle when confirmed', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(true));

      component.onDelete(mockBundle);
      tick();

      expect(confirmDialogService.confirmDelete).toHaveBeenCalledWith('Test Bundle', 'bundle');
      expect(mockStorage.delete).toHaveBeenCalledWith('bundle-1');
    }));

    it('should not delete bundle when cancelled', fakeAsync(() => {
      confirmDialogService.confirmDelete.and.returnValue(of(false));

      component.onDelete(mockBundle);
      tick();

      expect(mockStorage.delete).not.toHaveBeenCalled();
    }));
  });

  describe('onExport', () => {
    it('should export bundle as JSON file', () => {
      const createElementSpy = spyOn(document, 'createElement').and.returnValue({
        click: jasmine.createSpy('click'),
        href: '',
        download: ''
      } as any);
      spyOn(URL, 'createObjectURL').and.returnValue('blob:url');
      spyOn(URL, 'revokeObjectURL');

      component.onExport(mockBundle);

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:url');
    });
  });

  describe('onExportAll', () => {
    it('should export all bundles as JSON file', () => {
      mockStorage.getAll.and.returnValue([mockBundle]);
      const createElementSpy = spyOn(document, 'createElement').and.returnValue({
        click: jasmine.createSpy('click'),
        href: '',
        download: ''
      } as any);
      spyOn(URL, 'createObjectURL').and.returnValue('blob:url');
      spyOn(URL, 'revokeObjectURL');

      component.onExportAll();

      expect(mockStorage.getAll).toHaveBeenCalled();
      expect(URL.createObjectURL).toHaveBeenCalled();
      expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:url');
    });
  });

  describe('onImport', () => {
    it('should create file input with correct attributes and trigger click', () => {
      const mockInput = {
        type: '',
        accept: '',
        click: jasmine.createSpy('click'),
        onchange: null
      };
      const createElementSpy = spyOn(document, 'createElement').and.returnValue(mockInput as any);

      component.onImport();

      expect(createElementSpy).toHaveBeenCalledWith('input');
      expect(mockInput.type).toBe('file');
      expect(mockInput.accept).toBe('.json');
      expect(mockInput.click).toHaveBeenCalled();
    });
  });

  describe('formatDate', () => {
    it('should format ISO date to locale date string', () => {
      const formatted = component.formatDate('2025-01-01T00:00:00Z');
      expect(formatted).toContain('1/1/2025'); // Locale-dependent, but should contain the date
    });
  });

  describe('table display', () => {
    it('should display correct columns', () => {
      expect(component.displayedColumns).toEqual([
        'name',
        'version',
        'fragments',
        'documents',
        'lastModified',
        'actions'
      ]);
    });
  });

  describe('empty state', () => {
    it('should show empty state when no bundles', (done) => {
      bundlesSubject.next([]);
      fixture.detectChanges();

      setTimeout(() => {
        const compiled = fixture.nativeElement;
        const emptyState = compiled.querySelector('.empty-state');
        expect(emptyState).toBeTruthy();
        done();
      }, 50);
    });

    it('should hide empty state when bundles exist', (done) => {
      bundlesSubject.next([mockBundle]);
      fixture.detectChanges();

      setTimeout(() => {
        const compiled = fixture.nativeElement;
        const emptyState = compiled.querySelector('.empty-state');
        expect(emptyState).toBeFalsy();
        done();
      }, 50);
    });
  });
});
