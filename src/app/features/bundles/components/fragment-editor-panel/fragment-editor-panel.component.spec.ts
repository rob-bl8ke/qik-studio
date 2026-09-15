import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { FragmentEditorPanelComponent } from './fragment-editor-panel.component';
import { Bundle } from '../../../../shared/models/bundle.model';
import { decode, encode } from '../../../../shared/utils/base64.util';

describe('FragmentEditorPanelComponent', () => {
  let component: FragmentEditorPanelComponent;
  let fixture: ComponentFixture<FragmentEditorPanelComponent>;

  const mockBundle: Bundle = {
    id: 'bundle-1',
    name: 'Test Bundle',
    version: 1,
    qikScript: encode('widget text name "Name"'),
    placeholderPrefix: '@{',
    placeholderSuffix: '}',
    fragments: [
      {
        id: 'frag-1',
        name: 'Header',
        description: 'Header fragment',
        content: encode('# Header')
      }
    ],
    documents: [],
    metadata: {
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z'
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FragmentEditorPanelComponent, NoopAnimationsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(FragmentEditorPanelComponent);
    component = fixture.componentInstance;
    component.bundle = JSON.parse(JSON.stringify(mockBundle));
  });

  it('should create', () => {
    component.mode = 'new';
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should initialize form with existing fragment values in edit mode', () => {
    component.mode = 'edit';
    component.fragmentId = 'frag-1';

    fixture.detectChanges();

    expect(component.fragmentForm.value.name).toBe('Header');
    expect(component.fragmentForm.value.description).toBe('Header fragment');
    expect(component.fragmentForm.value.content).toBe('# Header');
  });

  it('should not emit saved when form is invalid', () => {
    component.mode = 'new';
    fixture.detectChanges();
    spyOn(component.saved, 'emit');

    component.fragmentForm.patchValue({ name: '', content: '' });
    component.onSave();

    expect(component.saved.emit).not.toHaveBeenCalled();
  });

  it('should emit updated bundle when adding a new fragment', () => {
    component.mode = 'new';
    fixture.detectChanges();
    spyOn(crypto, 'randomUUID').and.returnValue('11111111-1111-4111-8111-111111111111');

    let emittedBundle: Bundle | undefined;
    component.saved.subscribe(bundle => {
      emittedBundle = bundle;
    });

    component.fragmentForm.patchValue({
      name: 'Footer',
      description: 'Footer fragment',
      content: '# Footer'
    });

    component.onSave();

    expect(emittedBundle).toBeTruthy();
    expect(emittedBundle?.fragments.length).toBe(2);
    const newFragment = emittedBundle?.fragments.find(fragment => fragment.id === '11111111-1111-4111-8111-111111111111');
    expect(newFragment).toBeTruthy();
    expect(newFragment?.name).toBe('Footer');
    expect(decode(newFragment?.content ?? '')).toBe('# Footer');
  });

  it('should update existing fragment in edit mode', () => {
    component.mode = 'edit';
    component.fragmentId = 'frag-1';
    fixture.detectChanges();

    let emittedBundle: Bundle | undefined;
    component.saved.subscribe(bundle => {
      emittedBundle = bundle;
    });

    component.fragmentForm.patchValue({
      name: 'Updated Header',
      description: 'Updated fragment',
      content: '# Updated Header'
    });

    component.onSave();

    expect(emittedBundle).toBeTruthy();
    expect(emittedBundle?.fragments.length).toBe(1);
    expect(emittedBundle?.fragments[0].id).toBe('frag-1');
    expect(emittedBundle?.fragments[0].name).toBe('Updated Header');
    expect(decode(emittedBundle?.fragments[0].content ?? '')).toBe('# Updated Header');
  });

  it('should emit cancelled when cancelling', () => {
    component.mode = 'new';
    fixture.detectChanges();
    spyOn(component.cancelled, 'emit');

    component.onCancel();

    expect(component.cancelled.emit).toHaveBeenCalled();
  });
});
