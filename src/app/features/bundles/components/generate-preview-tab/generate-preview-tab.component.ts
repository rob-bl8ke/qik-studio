import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil } from 'rxjs';

import { Bundle } from '../../../../shared/models/bundle.model';
import { QikWidget, GenerateResponse, GetWidgetsResponse } from '../../../../shared/models/qik-api.model';
import { QikApiService } from '../../services/qik-api.service';
import { validateBundle, ValidationResult } from '../../../../shared/utils/validation.util';
import { WidgetInputsComponent } from '../widget-inputs/widget-inputs.component';
import { DocumentPreviewComponent } from '../document-preview/document-preview.component';

@Component({
  selector: 'app-generate-preview-tab',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    WidgetInputsComponent,
    DocumentPreviewComponent
  ],
  templateUrl: './generate-preview-tab.component.html',
  styleUrl: './generate-preview-tab.component.scss'
})
export class GeneratePreviewTabComponent implements OnInit, OnDestroy {
  @Input() bundle!: Bundle;
  @ViewChild(WidgetInputsComponent) widgetInputsComponent!: WidgetInputsComponent;

  private destroy$ = new Subject<void>();

  widgets: QikWidget[] = [];
  widgetValues: Record<string, any> = {};
  
  isLoadingWidgets = false;
  widgetsError: string | null = null;
  
  isGenerating = false;
  generateError: string | null = null;
  
  generatedDocuments: Record<string, string> = {};
  
  validationResult: ValidationResult = { isValid: true, errors: [] };

  constructor(private qikApi: QikApiService) {}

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

  onWidgetValuesChange(values: Record<string, any>): void {
    this.widgetValues = values;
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

    // Get widget input values from child component
    const inputs = this.widgetInputsComponent 
      ? this.widgetInputsComponent.getFormValues() 
      : this.widgetValues;

    this.qikApi.generateDocuments(this.bundle, inputs)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response: GenerateResponse) => {
        this.isGenerating = false;
        if (response.success && response.documents) {
          this.generatedDocuments = response.documents;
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
}
