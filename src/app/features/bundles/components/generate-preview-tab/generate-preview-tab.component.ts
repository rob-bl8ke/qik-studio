import { Component, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MarkdownModule } from 'ngx-markdown';
import { Subject, takeUntil } from 'rxjs';

import { Bundle } from '../../../../shared/models/bundle.model';
import { QikWidget, GenerateResponse, GetWidgetsResponse } from '../../../../shared/models/qik-api.model';
import { QikApiService } from '../../services/qik-api.service';
import { decode } from '../../../../shared/utils/base64.util';
import { validateBundle, ValidationResult } from '../../../../shared/utils/validation.util';
import { NotificationService } from '../../../../shared/services/notification.service';

@Component({
  selector: 'app-generate-preview-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MarkdownModule
  ],
  templateUrl: './generate-preview-tab.component.html',
  styleUrl: './generate-preview-tab.component.scss'
})
export class GeneratePreviewTabComponent implements OnInit, OnDestroy {
  @Input() bundle!: Bundle;

  private destroy$ = new Subject<void>();
  private readonly notification = inject(NotificationService);

  widgets: QikWidget[] = [];
  widgetForm!: FormGroup;
  
  isLoadingWidgets = false;
  widgetsError: string | null = null;
  
  isGenerating = false;
  generateError: string | null = null;
  
  generatedDocuments: Record<string, string> = {};
  selectedDocumentPath: string | null = null;
  
  validationResult: ValidationResult = { isValid: true, errors: [] };

  constructor(
    private fb: FormBuilder,
    private qikApi: QikApiService
  ) {}

  ngOnInit(): void {
    this.loadWidgets();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWidgets(): void {
    this.isLoadingWidgets = true;
    this.widgetsError = null;

    this.qikApi.getWidgets(this.bundle.qikScript)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: GetWidgetsResponse) => {
          this.isLoadingWidgets = false;
          if (response.success && response.widgets) {
            this.widgets = response.widgets;
            this.initializeWidgetForm();
          } else {
            this.widgetsError = response.errorMessage || 'Failed to load widgets';
          }
        },
        error: (err: any) => {
          this.isLoadingWidgets = false;
          this.widgetsError = err.message || 'Failed to load widgets';
          console.error('Widget extraction error:', err);
        }
      });
  }

  private initializeWidgetForm(): void {
    const controls: { [key: string]: any } = {};
    
    this.widgets.forEach(widget => {
      controls[widget.variableName] = [widget.defaultValue || ''];
    });

    this.widgetForm = this.fb.group(controls);
  }

  validateAndGenerate(): void {
    // Validate bundle structure
    this.validationResult = validateBundle(this.bundle);

    if (!this.validationResult.isValid) {
      return;
    }

    this.generateDocuments();
  }

  private generateDocuments(): void {
    this.isGenerating = true;
    this.generateError = null;
    this.generatedDocuments = {};
    this.selectedDocumentPath = null;

    // Get widget input values
    const inputs = this.widgetForm ? this.widgetForm.value : {};

    this.qikApi.generateDocuments(this.bundle, inputs)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response: GenerateResponse) => {
        this.isGenerating = false;
        if (response.success && response.documents) {
          this.generatedDocuments = response.documents;
          // Auto-select first document
          const paths = Object.keys(this.generatedDocuments);
          if (paths.length > 0) {
            this.selectedDocumentPath = paths[0];
          }
        } else {
          this.generateError = response.errorMessage || 'Generation failed';
        }
      },
      error: (err: any) => {
        this.isGenerating = false;
        this.generateError = err.message || 'Generation failed';
        console.error('Document generation error:', err);
      }
    });
  }

  getSelectedDocumentName(): string {
    if (!this.selectedDocumentPath) return '';
    
    const doc = this.bundle.documents.find(d => d.outputPath === this.selectedDocumentPath);
    return doc?.name || this.selectedDocumentPath;
  }

  getDocumentName(path: string): string {
    const doc = this.bundle.documents.find(d => d.outputPath === path);
    return doc?.name || path;
  }

  getSelectedDocumentContent(): string {
    if (!this.selectedDocumentPath || !this.generatedDocuments[this.selectedDocumentPath]) {
      return '';
    }

    return decode(this.generatedDocuments[this.selectedDocumentPath]);
  }

  copyToClipboard(): void {
    const content = this.getSelectedDocumentContent();
    navigator.clipboard.writeText(content).then(() => {
      this.notification.showSuccess('Document copied to clipboard');
    });
  }

  downloadDocument(): void {
    const content = this.getSelectedDocumentContent();
    const filename = this.selectedDocumentPath?.replace(/\//g, '_') || 'document.md';
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  get hasGeneratedDocuments(): boolean {
    return Object.keys(this.generatedDocuments).length > 0;
  }

  get documentPaths(): string[] {
    return Object.keys(this.generatedDocuments);
  }
}
