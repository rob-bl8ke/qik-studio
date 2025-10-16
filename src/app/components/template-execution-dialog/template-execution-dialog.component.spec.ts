import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemplateExecutionDialogComponent } from './template-execution-dialog.component';

describe('TemplateExecutionDialogComponent', () => {
  let component: TemplateExecutionDialogComponent;
  let fixture: ComponentFixture<TemplateExecutionDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateExecutionDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemplateExecutionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
