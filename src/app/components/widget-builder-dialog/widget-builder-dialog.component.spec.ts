import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { WidgetBuilderDialogComponent } from './widget-builder-dialog.component';

describe('WidgetBuilderDialogComponent', () => {
  let component: WidgetBuilderDialogComponent;
  let fixture: ComponentFixture<WidgetBuilderDialogComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<WidgetBuilderDialogComponent>>;

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [
        WidgetBuilderDialogComponent,
        NoopAnimationsModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: null }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WidgetBuilderDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
