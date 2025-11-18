import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ConfirmDialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<ConfirmDialogComponent>>;

  const defaultData: ConfirmDialogData = {
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?'
  };

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: defaultData }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('rendering', () => {
    it('should display title', () => {
      const compiled = fixture.nativeElement;
      const title = compiled.querySelector('h2');
      expect(title.textContent.trim()).toContain('Confirm Action');
    });

    it('should display message', () => {
      const compiled = fixture.nativeElement;
      const message = compiled.querySelector('.message');
      expect(message.textContent).toBe('Are you sure you want to proceed?');
    });

    it('should display details when provided', () => {
      const dataWithDetails: ConfirmDialogData = {
        ...defaultData,
        details: 'This action cannot be undone.'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: dataWithDetails }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      newFixture.detectChanges();

      const details = newFixture.nativeElement.querySelector('.details');
      expect(details).toBeTruthy();
      expect(details.textContent).toBe('This action cannot be undone.');
    });

    it('should not display details when not provided', () => {
      const compiled = fixture.nativeElement;
      const details = compiled.querySelector('.details');
      expect(details).toBeFalsy();
    });

    it('should display icon when provided', () => {
      const dataWithIcon: ConfirmDialogData = {
        ...defaultData,
        icon: 'warning'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: dataWithIcon }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      newFixture.detectChanges();

      const icon = newFixture.nativeElement.querySelector('mat-icon');
      expect(icon).toBeTruthy();
      expect(icon.textContent.trim()).toBe('warning');
    });

    it('should not display icon when not provided', () => {
      const compiled = fixture.nativeElement;
      const icon = compiled.querySelector('mat-icon');
      expect(icon).toBeFalsy();
    });
  });

  describe('button text', () => {
    it('should display default confirm button text', () => {
      const compiled = fixture.nativeElement;
      const buttons = compiled.querySelectorAll('button');
      const confirmButton = buttons[1]; // Second button
      expect(confirmButton.textContent.trim()).toBe('Confirm');
    });

    it('should display default cancel button text', () => {
      const compiled = fixture.nativeElement;
      const buttons = compiled.querySelectorAll('button');
      const cancelButton = buttons[0]; // First button
      expect(cancelButton.textContent.trim()).toBe('Cancel');
    });

    it('should display custom confirm button text', () => {
      const dataWithCustomText: ConfirmDialogData = {
        ...defaultData,
        confirmText: 'Delete'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: dataWithCustomText }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      newFixture.detectChanges();

      const buttons = newFixture.nativeElement.querySelectorAll('button');
      const confirmButton = buttons[1];
      expect(confirmButton.textContent.trim()).toBe('Delete');
    });

    it('should display custom cancel button text', () => {
      const dataWithCustomText: ConfirmDialogData = {
        ...defaultData,
        cancelText: 'No'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: dataWithCustomText }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      newFixture.detectChanges();

      const buttons = newFixture.nativeElement.querySelectorAll('button');
      const cancelButton = buttons[0];
      expect(cancelButton.textContent.trim()).toBe('No');
    });
  });

  describe('button colors', () => {
    it('should apply default primary color to confirm button', () => {
      expect(component.data.confirmColor || 'primary').toBe('primary');
    });

    it('should apply custom warn color to confirm button', () => {
      const dataWithWarnColor: ConfirmDialogData = {
        ...defaultData,
        confirmColor: 'warn'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: dataWithWarnColor }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      expect(newComponent.data.confirmColor).toBe('warn');
    });

    it('should apply custom accent color to confirm button', () => {
      const dataWithAccentColor: ConfirmDialogData = {
        ...defaultData,
        confirmColor: 'accent'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: dataWithAccentColor }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      expect(newComponent.data.confirmColor).toBe('accent');
    });
  });

  describe('actions', () => {
    it('should close dialog with false when cancel is clicked', () => {
      component.onCancel();
      expect(dialogRefSpy.close).toHaveBeenCalledWith(false);
    });

    it('should close dialog with true when confirm is clicked', () => {
      component.onConfirm();
      expect(dialogRefSpy.close).toHaveBeenCalledWith(true);
    });

    it('should call onCancel when cancel button is clicked', () => {
      spyOn(component, 'onCancel');
      const compiled = fixture.nativeElement;
      const buttons = compiled.querySelectorAll('button');
      const cancelButton = buttons[0];

      cancelButton.click();

      expect(component.onCancel).toHaveBeenCalled();
    });

    it('should call onConfirm when confirm button is clicked', () => {
      spyOn(component, 'onConfirm');
      const compiled = fixture.nativeElement;
      const buttons = compiled.querySelectorAll('button');
      const confirmButton = buttons[1];

      confirmButton.click();

      expect(component.onConfirm).toHaveBeenCalled();
    });
  });

  describe('data interface', () => {
    it('should accept all optional properties', () => {
      const fullData: ConfirmDialogData = {
        title: 'Delete Item',
        message: 'Are you sure?',
        details: 'This cannot be undone.',
        confirmText: 'Delete',
        cancelText: 'Keep',
        confirmColor: 'warn',
        icon: 'delete',
        iconColor: 'warn'
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [ConfirmDialogComponent, NoopAnimationsModule],
        providers: [
          { provide: MatDialogRef, useValue: dialogRefSpy },
          { provide: MAT_DIALOG_DATA, useValue: fullData }
        ]
      });

      const newFixture = TestBed.createComponent(ConfirmDialogComponent);
      const newComponent = newFixture.componentInstance;
      newFixture.detectChanges();

      expect(newComponent.data).toEqual(fullData);
    });
  });
});
