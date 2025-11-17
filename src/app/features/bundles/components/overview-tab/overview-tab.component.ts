import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';

import { Bundle } from '../../../../shared/models/bundle.model';

@Component({
  selector: 'app-overview-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule
  ],
  templateUrl: './overview-tab.component.html',
  styleUrl: './overview-tab.component.scss'
})
export class OverviewTabComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) bundle!: Bundle;
  @Output() bundleChange = new EventEmitter<Bundle>();
  @Output() changed = new EventEmitter<void>();

  form!: FormGroup;

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['bundle'] && this.form) {
      this.updateFormFromBundle();
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: [this.bundle.name, [Validators.required, Validators.minLength(1)]],
      description: [this.bundle.description || ''],
      version: [this.bundle.version, [Validators.required, Validators.min(1)]],
      placeholderPrefix: [this.bundle.placeholderPrefix, Validators.required],
      placeholderSuffix: [this.bundle.placeholderSuffix, Validators.required]
    });

    this.form.valueChanges.subscribe(() => {
      if (this.form.valid) {
        this.updateBundleFromForm();
      }
    });
  }

  private updateFormFromBundle(): void {
    this.form.patchValue({
      name: this.bundle.name,
      description: this.bundle.description || '',
      version: this.bundle.version,
      placeholderPrefix: this.bundle.placeholderPrefix,
      placeholderSuffix: this.bundle.placeholderSuffix
    }, { emitEvent: false });
  }

  private updateBundleFromForm(): void {
    const updated: Bundle = {
      ...this.bundle,
      name: this.form.value.name,
      description: this.form.value.description || undefined,
      version: this.form.value.version,
      placeholderPrefix: this.form.value.placeholderPrefix,
      placeholderSuffix: this.form.value.placeholderSuffix
    };

    this.bundleChange.emit(updated);
    this.changed.emit();
  }
}
