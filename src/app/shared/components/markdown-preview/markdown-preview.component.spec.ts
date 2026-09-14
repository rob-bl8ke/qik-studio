import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MarkdownModule } from 'ngx-markdown';
import { MarkdownPreviewComponent } from './markdown-preview.component';

describe('MarkdownPreviewComponent', () => {
  let component: MarkdownPreviewComponent;
  let fixture: ComponentFixture<MarkdownPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MarkdownPreviewComponent,
        MarkdownModule.forRoot()
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MarkdownPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render markdown content', async () => {
    component.content = '# Test Heading';
    fixture.detectChanges();

    await fixture.whenStable();
    fixture.detectChanges();

    const compiled: HTMLElement = fixture.nativeElement;
    expect(compiled.textContent).toContain('Test Heading');
  });

  it('should apply custom height when provided', () => {
    component.height = '300px';
    fixture.detectChanges();
    
    const previewElement = fixture.nativeElement.querySelector('.markdown-preview');
    expect(previewElement.style.height).toBe('300px');
  });
});
