import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';

export interface WidgetConfig {
  title: string;
  type: string;
  variableName: string;
  defaultValue: string;
  required?: boolean;
  placeholder?: string;
  options?: string[]; // For select types
}

@Component({
  selector: 'app-widget-builder-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCheckboxModule
  ],
  templateUrl: './widget-builder-dialog.component.html',
  styleUrl: './widget-builder-dialog.component.scss'
})
export class WidgetBuilderDialogComponent {
  widgetForm: FormGroup;

  widgetTypes = [
    { value: 'text', label: 'Text Input' },
    { value: 'email', label: 'Email Input' },
    { value: 'number', label: 'Number Input' },
    { value: 'date', label: 'Date Picker' },
    { value: 'textarea', label: 'Text Area' },
    { value: 'select', label: 'Dropdown Select' },
    { value: 'checkbox', label: 'Checkbox' }
  ];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<WidgetBuilderDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: WidgetConfig | null
  ) {
    this.widgetForm = this.fb.group({
      title: [data?.title || '', Validators.required],
      type: [data?.type || 'text', Validators.required],
      variableName: [data?.variableName || '', [Validators.required, Validators.pattern(/^@\w+$/)]],
      defaultValue: [data?.defaultValue || ''],
      required: [data?.required || false],
      placeholder: [data?.placeholder || ''],
      options: [data?.options?.join(', ') || ''] // Comma-separated for select
    });
  }

  get selectedType(): string {
    return this.widgetForm.get('type')?.value;
  }

  get showOptionsField(): boolean {
    return this.selectedType === 'select';
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.widgetForm.valid) {
      const formValue = this.widgetForm.value;
      const config: WidgetConfig = {
        title: formValue.title,
        type: formValue.type,
        variableName: formValue.variableName,
        defaultValue: formValue.defaultValue,
        required: formValue.required,
        placeholder: formValue.placeholder
      };

      // Parse options for select type
      if (formValue.type === 'select' && formValue.options) {
        config.options = formValue.options
          .split(',')
          .map((opt: string) => opt.trim())
          .filter((opt: string) => opt.length > 0);
      }

      this.dialogRef.close(config);
    }
  }

  generateQikScript(): string {
    if (!this.widgetForm.valid) {
      return '';
    }

    const config = this.widgetForm.value;
    const metadata: string[] = [];

    // Add title
    metadata.push(`title="${config.title}"`);

    // Add type
    metadata.push(`type="${config.type}"`);

    // Add placeholder if provided
    if (config.placeholder) {
      metadata.push(`placeholder="${config.placeholder}"`);
    }

    // Add required if checked
    if (config.required) {
      metadata.push(`required="true"`);
    }

    // Add options for select
    if (config.type === 'select' && config.options) {
      const options = config.options
        .split(',')
        .map((opt: string) => opt.trim())
        .filter((opt: string) => opt.length > 0);
      if (options.length > 0) {
        metadata.push(`options="${options.join('|')}"`);
      }
    }

    // Generate the full Qik widget syntax
    return `[${metadata.join(', ')}] ${config.variableName} => "${config.defaultValue}";`;
  }

  previewScript(): string {
    return this.generateQikScript();
  }
}
