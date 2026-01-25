import { Component, Input, OnInit, Output, EventEmitter, OnDestroy, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil } from 'rxjs';

import { QikWidget } from '../../../../shared/models/qik-api.model';

@Component({
  selector: 'app-widget-inputs',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './widget-inputs.component.html',
  styleUrl: './widget-inputs.component.scss'
})
export class WidgetInputsComponent implements OnInit, OnDestroy, OnChanges {
  @Input() widgets: QikWidget[] = [];
  @Input() isLoading = false;
  @Input() error: string | null = null;

  @Output() retryLoad = new EventEmitter<void>();
  @Output() widgetValuesChange = new EventEmitter<Record<string, any>>();

  widgetForm!: FormGroup;
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(): void {
    if (this.widgets.length > 0) {
      this.initializeForm();
    }
  }

  private initializeForm(): void {
    const controls: { [key: string]: any } = {};
    
    this.widgets.forEach(widget => {
      controls[widget.variableName] = [widget.defaultValue || ''];
    });

    this.widgetForm = this.fb.group(controls);

    // Emit changes when form values change
    this.widgetForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(values => {
        this.widgetValuesChange.emit(values);
      });
  }

  onRetryLoad(): void {
    this.retryLoad.emit();
  }

  getFormValues(): Record<string, any> {
    return this.widgetForm ? this.widgetForm.value : {};
  }
}
