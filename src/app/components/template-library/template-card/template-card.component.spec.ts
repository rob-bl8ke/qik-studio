import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TemplateCardComponent } from './template-card.component';
import { Template } from '../../../models/template.model';

describe('TemplateCardComponent', () => {
  let component: TemplateCardComponent;
  let fixture: ComponentFixture<TemplateCardComponent>;
  let mockTemplate: Template;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplateCardComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemplateCardComponent);
    component = fixture.componentInstance;
    
    // Create mock template
    mockTemplate = {
      id: 'test-id',
      name: 'Test Template',
      description: 'Test Description',
      tags: ['test', 'sample'],
      script: '@name => "test";',
      createdAt: new Date('2025-01-01'),
      modifiedAt: new Date('2025-01-15'),
      lastUsedAt: new Date('2025-01-10')
    };
    
    component.template = mockTemplate;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display template name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Test Template');
  });

  it('should display template description', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Test Description');
  });

  it('should display tags', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('test');
    expect(compiled.textContent).toContain('sample');
  });

  it('should emit execute event when execute button is clicked', () => {
    spyOn(component.execute, 'emit');
    component.onExecute();
    expect(component.execute.emit).toHaveBeenCalledWith(mockTemplate);
  });

  it('should emit edit event when edit is clicked', () => {
    spyOn(component.edit, 'emit');
    component.onEdit();
    expect(component.edit.emit).toHaveBeenCalledWith(mockTemplate);
  });

  it('should emit duplicate event when duplicate is clicked', () => {
    spyOn(component.duplicate, 'emit');
    component.onDuplicate();
    expect(component.duplicate.emit).toHaveBeenCalledWith(mockTemplate);
  });

  it('should emit delete event when delete is clicked', () => {
    spyOn(component.delete, 'emit');
    component.onDelete();
    expect(component.delete.emit).toHaveBeenCalledWith(mockTemplate);
  });

  it('should emit export event when export is clicked', () => {
    spyOn(component.export, 'emit');
    component.onExport();
    expect(component.export.emit).toHaveBeenCalledWith(mockTemplate);
  });

  it('should calculate relative time correctly', () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const result = component.getRelativeTime(oneHourAgo);
    expect(result).toBe('1h ago');
  });

  it('should handle template without description', () => {
    component.template = { ...mockTemplate, description: undefined };
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No description');
  });

  it('should handle template without tags', () => {
    component.template = { ...mockTemplate, tags: [] };
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });
});
