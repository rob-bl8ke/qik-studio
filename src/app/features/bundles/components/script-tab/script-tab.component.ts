import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { Subscription } from 'rxjs';
import { Bundle } from '../../../../shared/models/bundle.model';
import { QikWidget } from '../../../../shared/models/qik-api.model';
import { QikApiService } from '../../services/qik-api.service';
import { encode, decode } from '../../../../shared/utils/base64.util';

@Component({
  selector: 'app-script-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './script-tab.component.html',
  styleUrl: './script-tab.component.scss'
})
export class ScriptTabComponent implements OnChanges, OnDestroy {
  @Input() bundle!: Bundle;
  @Output() bundleChange = new EventEmitter<Bundle>();
  @Output() changed = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private qikApiService = inject(QikApiService);
  private subscription = new Subscription();

  form!: FormGroup;
  widgets: QikWidget[] = [];
  extracting = false;
  extractError: string | null = null;

  ngOnInit(): void {
    this.initForm();
    this.setupFormSubscription();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bundle'] && !changes['bundle'].firstChange) {
      this.updateFormFromBundle();
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private initForm(): void {
    let decodedScript = '';
    try {
      decodedScript = this.bundle.qikScript ? decode(this.bundle.qikScript) : '';
    } catch (error) {
      console.error('Error decoding script:', error);
      decodedScript = '';
    }

    this.form = this.fb.group({
      script: [decodedScript, [Validators.required, Validators.minLength(1)]]
    });
  }

  private setupFormSubscription(): void {
    this.subscription.add(
      this.form.valueChanges.subscribe(() => {
        if (this.form.valid) {
          this.updateBundleFromForm();
        }
      })
    );
  }

  private updateBundleFromForm(): void {
    const scriptText = this.form.value.script || '';
    const encodedScript = scriptText ? encode(scriptText) : '';
    
    const updated: Bundle = {
      ...this.bundle,
      qikScript: encodedScript
    };
    
    this.bundleChange.emit(updated);
    this.changed.emit();
  }

  private updateFormFromBundle(): void {
    let decodedScript = '';
    try {
      decodedScript = this.bundle.qikScript ? decode(this.bundle.qikScript) : '';
    } catch (error) {
      console.error('Error decoding script:', error);
      decodedScript = '';
    }

    this.form.patchValue({
      script: decodedScript
    }, { emitEvent: false });
  }

  extractWidgets(): void {
    if (!this.form.valid) {
      return;
    }

    const scriptText = this.form.value.script;
    const encodedScript = encode(scriptText);

    this.extracting = true;
    this.extractError = null;
    this.widgets = [];

    this.qikApiService.getWidgets(encodedScript).subscribe({
      next: (response) => {
        this.extracting = false;
        this.widgets = response.widgets || [];
        if (this.widgets.length === 0) {
          this.extractError = 'No widgets found in script';
        }
      },
      error: (error) => {
        this.extracting = false;
        this.extractError = error.message || 'Failed to extract widgets';
        console.error('Widget extraction error:', error);
      }
    });
  }

  clearWidgets(): void {
    this.widgets = [];
    this.extractError = null;
  }

  getWidgetIcon(type: string): string {
    const iconMap: Record<string, string> = {
      'text': 'text_fields',
      'number': 'numbers',
      'date': 'calendar_today',
      'checkbox': 'check_box',
      'select': 'arrow_drop_down_circle',
      'textarea': 'notes'
    };
    return iconMap[type] || 'input';
  }
}
