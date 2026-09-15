import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { OverviewTabComponent } from './overview-tab.component';
import { Bundle } from '../../../../shared/models/bundle.model';

describe('OverviewTabComponent', () => {
  let component: OverviewTabComponent;
  let fixture: ComponentFixture<OverviewTabComponent>;

  const mockBundle: Bundle = {
    id: 'bundle-1',
    name: 'Test Bundle',
    description: 'Test description',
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
    await TestBed.configureTestingModule({
      imports: [OverviewTabComponent, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(OverviewTabComponent);
    component = fixture.componentInstance;
    component.bundle = mockBundle;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form initialization', () => {
    it('should initialize form with bundle values', () => {
      expect(component.form.value).toEqual({
        name: 'Test Bundle',
        description: 'Test description',
        version: 1,
        placeholderPrefix: '@{',
        placeholderSuffix: '}'
      });
    });

    it('should mark name as required', () => {
      const nameControl = component.form.get('name');
      nameControl?.setValue('');
      expect(nameControl?.hasError('required')).toBe(true);
    });

    it('should mark version as required', () => {
      const versionControl = component.form.get('version');
      versionControl?.setValue(null);
      expect(versionControl?.hasError('required')).toBe(true);
    });

    it('should validate version minimum value', () => {
      const versionControl = component.form.get('version');
      versionControl?.setValue(0);
      expect(versionControl?.hasError('min')).toBe(true);
    });

    it('should mark placeholder fields as required', () => {
      const prefixControl = component.form.get('placeholderPrefix');
      const suffixControl = component.form.get('placeholderSuffix');
      
      prefixControl?.setValue('');
      suffixControl?.setValue('');
      
      expect(prefixControl?.hasError('required')).toBe(true);
      expect(suffixControl?.hasError('required')).toBe(true);
    });
  });

  describe('form updates', () => {
    it('should emit bundleChange when form is valid and changed', (done) => {
      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.name).toBe('Updated Name');
        done();
      });

      component.form.patchValue({ name: 'Updated Name' });
    });

    it('should emit changed event when form is updated', (done) => {
      component.changed.subscribe(() => {
        expect(true).toBeTrue();
        done();
      });

      component.form.patchValue({ description: 'New description' });
    });

    it('should not emit when form is invalid', () => {
      let emitted = false;
      component.bundleChange.subscribe(() => {
        emitted = true;
      });

      component.form.patchValue({ name: '' }); // Invalid
      expect(emitted).toBe(false);
    });

    it('should preserve other bundle properties when updating', (done) => {
      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.id).toBe('bundle-1');
        expect(updated.qikScript).toBe('QHRlc3QgPT4gInZhbHVlIjs=');
        expect(updated.fragments).toEqual([]);
        done();
      });

      component.form.patchValue({ version: 2 });
    });

    it('should handle undefined description', (done) => {
      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.description).toBeUndefined();
        done();
      });

      component.form.patchValue({ description: '' });
    });
  });

  describe('ngOnChanges', () => {
    it('should update form when bundle input changes', () => {
      const newBundle: Bundle = {
        ...mockBundle,
        name: 'Changed Bundle',
        version: 2
      };

      component.bundle = newBundle;
      component.ngOnChanges({
        bundle: {
          currentValue: newBundle,
          previousValue: mockBundle,
          firstChange: false,
          isFirstChange: () => false
        }
      });

      expect(component.form.value.name).toBe('Changed Bundle');
      expect(component.form.value.version).toBe(2);
    });

    it('should not trigger form valueChanges when updating from bundle', () => {
      let emitted = false;
      component.bundleChange.subscribe(() => {
        emitted = true;
      });

      const newBundle: Bundle = { ...mockBundle, name: 'New Name' };
      component.bundle = newBundle;
      component.ngOnChanges({
        bundle: {
          currentValue: newBundle,
          previousValue: mockBundle,
          firstChange: false,
          isFirstChange: () => false
        }
      });

      expect(emitted).toBe(false);
    });
  });

  describe('placeholder configuration', () => {
    it('should accept different placeholder formats', (done) => {
      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.placeholderPrefix).toBe('${');
        expect(updated.placeholderSuffix).toBe('}');
        done();
      });

      component.form.patchValue({
        placeholderPrefix: '${',
        placeholderSuffix: '}'
      });
    });

    it('should accept mustache-style placeholders', (done) => {
      component.bundleChange.subscribe((updated: Bundle) => {
        expect(updated.placeholderPrefix).toBe('{{');
        expect(updated.placeholderSuffix).toBe('}}');
        done();
      });

      component.form.patchValue({
        placeholderPrefix: '{{',
        placeholderSuffix: '}}'
      });
    });
  });
});
