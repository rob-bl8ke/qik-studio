import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { QikApiService, WidgetMetadata, InterpretScriptResponse } from '../../services/qik-api.service';
import { TemplateService } from '../../services/template.service';
import { Template } from '../../models/template.model';

export interface TemplateExecutionDialogData {
  template: Template;
}

@Component({
  selector: 'app-template-execution-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatTabsModule
  ],
  templateUrl: './template-execution-dialog.component.html',
  styleUrl: './template-execution-dialog.component.scss'
})
export class TemplateExecutionDialogComponent implements OnInit {
  widgets: WidgetMetadata[] = [];
  inputForm!: FormGroup;
  isLoading = false;
  isExecuting = false;
  error: string | null = null;
  executionResult: InterpretScriptResponse | null = null;
  showResults = false;

  constructor(
    public dialogRef: MatDialogRef<TemplateExecutionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TemplateExecutionDialogData,
    private fb: FormBuilder,
    private qikApi: QikApiService,
    private templateService: TemplateService
  ) {}

  ngOnInit(): void {
    this.extractWidgets();
  }

  /**
   * Extract widgets from the template script
   */
  extractWidgets(): void {
    this.isLoading = true;
    this.error = null;

    this.qikApi.extractWidgets({ script: this.data.template.script })
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          
          if (response.success) {
            this.widgets = response.widgets;
            this.buildDynamicForm();
          } else {
            this.error = response.errorMessage || 'Failed to extract widgets from template';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.error = error.message || 'Failed to communicate with Qik API';
        }
      });
  }

  /**
   * Build dynamic form based on extracted widgets
   */
  private buildDynamicForm(): void {
    const formControls: { [key: string]: FormControl } = {};

    this.widgets.forEach(widget => {
      formControls[widget.variableName] = new FormControl(widget.defaultValue || '');
    });

    this.inputForm = this.fb.group(formControls);
  }

  /**
   * Execute the template with user inputs
   */
  onExecute(): void {
    if (!this.inputForm.valid) {
      return;
    }

    this.isExecuting = true;
    this.error = null;
    this.executionResult = null;

    // Build variables object from form values
    const variables: { [key: string]: string } = {};
    Object.keys(this.inputForm.value).forEach(key => {
      variables[key] = this.inputForm.value[key];
    });

    // Execute the script
    this.qikApi.interpretScript({
      script: this.data.template.script,
      variables: variables
    }).subscribe({
      next: (response) => {
        this.isExecuting = false;
        
        if (response.success) {
          this.executionResult = response;
          this.showResults = true;
          
          // Save execution to history
          this.saveExecution(variables, response.values);
          
          // Mark template as used
          this.templateService.markTemplateAsUsed(this.data.template.id);
        } else {
          this.error = response.errorMessage || 'Script execution failed';
        }
      },
      error: (error) => {
        this.isExecuting = false;
        this.error = error.message || 'Failed to execute template';
      }
    });
  }

  /**
   * Save execution to history
   */
  private saveExecution(inputs: { [key: string]: string }, outputs: { [key: string]: string }): void {
    // Convert outputs object to GeneratedDocument array
    const documents = Object.keys(outputs).map(key => ({
      name: key,
      content: outputs[key]
    }));

    this.templateService.saveExecution({
      templateId: this.data.template.id,
      templateName: this.data.template.name,
      inputs: inputs,
      outputs: documents
    });
  }

  /**
   * Reset form and results
   */
  onReset(): void {
    this.inputForm.reset();
    this.widgets.forEach(widget => {
      this.inputForm.get(widget.variableName)?.setValue(widget.defaultValue || '');
    });
    this.showResults = false;
    this.executionResult = null;
    this.error = null;
  }

  /**
   * Get widget by variable name
   */
  getWidget(variableName: string): WidgetMetadata | undefined {
    return this.widgets.find(w => w.variableName === variableName);
  }

  /**
   * Get array of output variable names
   */
  get outputVariables(): string[] {
    if (!this.executionResult) return [];
    return Object.keys(this.executionResult.values);
  }

  /**
   * Close dialog
   */
  onClose(): void {
    this.dialogRef.close();
  }
}
