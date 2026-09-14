import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject } from 'rxjs';

import { BundleEditorComponent } from './bundle-editor.component';
import { BundleStorageService } from '../../services/bundle-storage.service';
import { Bundle } from '../../../../shared/models/bundle.model';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

describe('BundleEditorComponent', () => {
  let component: BundleEditorComponent;
  let fixture: ComponentFixture<BundleEditorComponent>;
  let mockStorage: jasmine.SpyObj<BundleStorageService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;
  let routeParamsSubject: Subject<any>;

  const mockBundle: Bundle = {
    id: 'bundle-1',
    name: 'Test Bundle',
    version: 1,
    qikScript: 'QHRlc3QgPT4gInZhbHVlIjs=',
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments: [],
    documents: [],
    metadata: {
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  };

  beforeEach(async () => {
    routeParamsSubject = new Subject();
    mockStorage = jasmine.createSpyObj('BundleStorageService', ['getById', 'save']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [BundleEditorComponent],
      providers: [
        { provide: BundleStorageService, useValue: mockStorage },
        { provide: Router, useValue: mockRouter },
        {
          provide: ActivatedRoute,
          useValue: { params: routeParamsSubject.asObservable() }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BundleEditorComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load bundle from route parameter', () => {
      mockStorage.getById.and.returnValue(mockBundle);

      fixture.detectChanges(); // Trigger ngOnInit
      routeParamsSubject.next({ id: 'bundle-1', section: 'overview' });

      expect(mockStorage.getById).toHaveBeenCalledWith('bundle-1');
      expect(component.bundle).toEqual(mockBundle);
      expect(component.activeSection).toBe('overview');
    });

    it('should redirect to list when bundle not found', () => {
      mockStorage.getById.and.returnValue(undefined);
      spyOn(window, 'alert');

      fixture.detectChanges();
      routeParamsSubject.next({ id: 'invalid-id', section: 'overview' });

      expect(window.alert).toHaveBeenCalledWith('Bundle not found');
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/bundles']);
    });

    it('should use default section when section is missing', () => {
      mockStorage.getById.and.returnValue(mockBundle);

      fixture.detectChanges();
      routeParamsSubject.next({ id: 'bundle-1' });

      expect(component.activeSection).toBe('overview');
    });

    it('should redirect invalid sections to overview', () => {
      mockStorage.getById.and.returnValue(mockBundle);

      fixture.detectChanges();
      routeParamsSubject.next({ id: 'bundle-1', section: 'invalid-section' });

      expect(component.activeSection).toBe('overview');
      expect(mockRouter.navigate).toHaveBeenCalledWith(
        ['/bundles/edit', 'bundle-1', 'overview'],
        { replaceUrl: true }
      );
    });
  });

  describe('onSave', () => {
    beforeEach(() => {
      component.bundle = { ...mockBundle };
      jasmine.clock().install();
      jasmine.clock().mockDate(new Date('2025-11-17T12:00:00Z'));
      mockStorage.save.and.returnValue(Promise.resolve());
    });

    afterEach(() => {
      jasmine.clock().uninstall();
    });

    it('should save bundle with updated timestamp', async () => {
      component.hasUnsavedChanges = true;

      await component.onSave();

      expect(mockStorage.save).toHaveBeenCalled();
      const savedBundle = mockStorage.save.calls.mostRecent().args[0];
      expect(savedBundle.metadata.updatedAt).toBe('2025-11-17T12:00:00.000Z');
      expect(component.hasUnsavedChanges).toBe(false);
    });

    it('should not save when bundle is null', async () => {
      component.bundle = undefined;

      await component.onSave();

      expect(mockStorage.save).not.toHaveBeenCalled();
    });

    it('should preserve createdAt timestamp', async () => {
      const originalCreatedAt = mockBundle.metadata.createdAt;
      component.hasUnsavedChanges = true;

      await component.onSave();

      const savedBundle = mockStorage.save.calls.mostRecent().args[0];
      expect(savedBundle.metadata.createdAt).toBe(originalCreatedAt);
    });
  });

  describe('onBack', () => {
    beforeEach(() => {
      confirmDialogService = jasmine.createSpyObj('ConfirmDialogService', ['confirmUnsavedChanges']);
      (component as any).confirmDialog = confirmDialogService;
    });

    it('should navigate back when no unsaved changes', () => {
      component.hasUnsavedChanges = false;

      component.onBack();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/bundles']);
    });

    it('should prompt and navigate when confirmed with unsaved changes', fakeAsync(() => {
      component.hasUnsavedChanges = true;
      confirmDialogService.confirmUnsavedChanges.and.returnValue(of(true));

      component.onBack();
      tick();

      expect(confirmDialogService.confirmUnsavedChanges).toHaveBeenCalled();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/bundles']);
    }));

    it('should not navigate when cancelled with unsaved changes', fakeAsync(() => {
      component.hasUnsavedChanges = true;
      confirmDialogService.confirmUnsavedChanges.and.returnValue(of(false));

      component.onBack();
      tick();

      expect(mockRouter.navigate).not.toHaveBeenCalled();
    }));
  });

  describe('markAsChanged', () => {
    it('should set hasUnsavedChanges to true', () => {
      component.hasUnsavedChanges = false;

      component.markAsChanged();

      expect(component.hasUnsavedChanges).toBe(true);
    });
  });

  describe('onBundleChange', () => {
    it('should update bundle when receiving changes from child components', () => {
      const originalBundle = { ...mockBundle };
      component.bundle = originalBundle;

      const updatedBundle: Bundle = {
        ...mockBundle,
        name: 'Updated Bundle Name',
        version: 2
      };

      component.onBundleChange(updatedBundle);

      expect(component.bundle).toEqual(updatedBundle);
      expect(component.bundle).not.toBe(originalBundle);
    });

    it('should handle bundle changes from OverviewTabComponent', () => {
      component.bundle = { ...mockBundle };
      
      const updatedBundle: Bundle = {
        ...mockBundle,
        name: 'New Name',
        description: 'New Description'
      };

      component.onBundleChange(updatedBundle);

      expect(component.bundle?.name).toBe('New Name');
      expect(component.bundle?.description).toBe('New Description');
    });

    it('should handle bundle changes from ScriptTabComponent', () => {
      component.bundle = { ...mockBundle };
      
      const updatedScript = 'bmV3U2NyaXB0'; // Base64 encoded
      const updatedBundle: Bundle = {
        ...mockBundle,
        qikScript: updatedScript
      };

      component.onBundleChange(updatedBundle);

      expect(component.bundle?.qikScript).toBe(updatedScript);
    });

    it('should preserve other bundle properties during updates', () => {
      component.bundle = { ...mockBundle };
      const originalId = mockBundle.id;
      const originalMetadata = mockBundle.metadata;

      const updatedBundle: Bundle = {
        ...mockBundle,
        name: 'Changed Name'
      };

      component.onBundleChange(updatedBundle);

      expect(component.bundle?.id).toBe(originalId);
      expect(component.bundle?.metadata).toEqual(originalMetadata);
    });
  });

  describe('section navigation', () => {
    it('should initialize with default section selected', () => {
      expect(component.activeSection).toBe('overview');
    });

    it('should navigate to requested section', () => {
      component.bundle = { ...mockBundle };

      component.onSectionNavigate('script');

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/bundles/edit', 'bundle-1', 'script']);
    });

    it('should not navigate when requesting active section', () => {
      component.bundle = { ...mockBundle };
      component.activeSection = 'overview';

      component.onSectionNavigate('overview');

      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it('should return true for active section', () => {
      component.activeSection = 'documents';

      expect(component.isSectionActive('documents')).toBe(true);
      expect(component.isSectionActive('script')).toBe(false);
    });
  });

  describe('component cleanup', () => {
    it('should unsubscribe on destroy', () => {
      const destroySpy = spyOn(component['destroy$'], 'next');
      const completeSpy = spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(destroySpy).toHaveBeenCalled();
      expect(completeSpy).toHaveBeenCalled();
    });
  });
});
