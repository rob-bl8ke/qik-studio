import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { WidgetInputsComponent } from './widget-inputs.component';
import { QikWidget } from '../../../../shared/models/qik-api.model';

describe('WidgetInputsComponent', () => {
  let component: WidgetInputsComponent;
  let fixture: ComponentFixture<WidgetInputsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WidgetInputsComponent,
        ReactiveFormsModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatProgressSpinnerModule,
        BrowserAnimationsModule
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WidgetInputsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show loading spinner when isLoading is true', () => {
    component.isLoading = true;
    fixture.detectChanges();
    const spinner = fixture.nativeElement.querySelector('mat-spinner');
    expect(spinner).toBeTruthy();
  });

  it('should show error state when error is present', () => {
    component.error = 'Test error';
    fixture.detectChanges();
    const errorElement = fixture.nativeElement.querySelector('.error-state');
    expect(errorElement).toBeTruthy();
    expect(errorElement.textContent).toContain('Test error');
  });

  it('should emit retryLoad when retry button is clicked', () => {
    spyOn(component.retryLoad, 'emit');
    component.error = 'Test error';
    fixture.detectChanges();
    
    const retryButton = fixture.nativeElement.querySelector('button');
    retryButton.click();
    
    expect(component.retryLoad.emit).toHaveBeenCalled();
  });

  it('should initialize form with widgets', () => {
    const mockWidgets: QikWidget[] = [
      { variableName: 'test1', title: 'Test 1', defaultValue: 'default1', placeholder: '', helpText: '' },
      { variableName: 'test2', title: 'Test 2', defaultValue: 'default2', placeholder: '', helpText: '' }
    ];
    
    component.widgets = mockWidgets;
    component.ngOnInit();
    fixture.detectChanges();
    
    expect(component.widgetForm).toBeTruthy();
    expect(component.widgetForm.get('test1')?.value).toBe('default1');
    expect(component.widgetForm.get('test2')?.value).toBe('default2');
  });

  it('should emit widgetValuesChange when form values change', (done) => {
    const mockWidgets: QikWidget[] = [
      { variableName: 'test1', title: 'Test 1', defaultValue: '', placeholder: '', helpText: '' }
    ];
    
    component.widgets = mockWidgets;
    component.ngOnInit();
    
    component.widgetValuesChange.subscribe((values) => {
      expect(values['test1']).toBe('new value');
      done();
    });
    
    component.widgetForm.patchValue({ test1: 'new value' });
  });
});
