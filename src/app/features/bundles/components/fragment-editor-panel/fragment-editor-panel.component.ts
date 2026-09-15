import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

import { Bundle, Fragment } from '../../../../shared/models/bundle.model';
import { decode, encode } from '../../../../shared/utils/base64.util';

@Component({
  selector: 'app-fragment-editor-panel',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './fragment-editor-panel.component.html',
  styleUrl: './fragment-editor-panel.component.scss'
})
export class FragmentEditorPanelComponent implements OnInit {
  @Input() bundle!: Bundle;
  @Input() mode: 'new' | 'edit' = 'new';
  @Input() fragmentId?: string;

  @Output() saved = new EventEmitter<Bundle>();
  @Output() cancelled = new EventEmitter<void>();

  readonly fb = inject(FormBuilder);
  fragmentForm!: FormGroup;
  private fragment?: Fragment;

  ngOnInit(): void {
    this.fragment = this.bundle.fragments.find(item => item.id === this.fragmentId);

    this.fragmentForm = this.fb.group({
      name: [this.fragment?.name || '', Validators.required],
      description: [this.fragment?.description || ''],
      content: [this.fragment ? decode(this.fragment.content) : '', Validators.required]
    });
  }

  onSave(): void {
    if (this.fragmentForm.invalid) {
      this.fragmentForm.markAllAsTouched();
      return;
    }

    const formValue = this.fragmentForm.value;
    const nextFragment: Fragment = {
      id: this.fragment?.id || crypto.randomUUID(),
      name: formValue.name,
      description: formValue.description,
      content: encode(formValue.content)
    };

    const updatedBundle: Bundle = {
      ...this.bundle,
      fragments: this.mode === 'edit'
        ? this.bundle.fragments.map(item => item.id === nextFragment.id ? nextFragment : item)
        : [...this.bundle.fragments, nextFragment]
    };

    this.saved.emit(updatedBundle);
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
