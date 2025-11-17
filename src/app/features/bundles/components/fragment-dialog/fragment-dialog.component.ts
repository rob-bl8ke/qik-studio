import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

import { Fragment } from '../../../../shared/models/bundle.model';
import { encode, decode } from '../../../../shared/utils/base64.util';

@Component({
  selector: 'app-fragment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit' : 'Add' }} Fragment</h2>
    <mat-dialog-content>
      <form [formGroup]="fragmentForm" class="fragment-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" placeholder="Header Fragment">
          <mat-error *ngIf="fragmentForm.get('name')?.hasError('required')">
            Name is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description" placeholder="Optional description">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Content (Markdown)</mat-label>
          <textarea matInput formControlName="content" rows="10"
                    placeholder="# Heading&#10;&#10;Markdown content here..."></textarea>
          <mat-hint>Content will be stored as Base64</mat-hint>
          <mat-error *ngIf="fragmentForm.get('content')?.hasError('required')">
            Content is required
          </mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" 
              (click)="onSave()"
              [disabled]="!fragmentForm.valid">
        {{ isEdit ? 'Save' : 'Add' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .fragment-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 500px;
    }

    .full-width {
      width: 100%;
    }

    mat-dialog-content {
      padding: 20px 24px;
    }
  `]
})
export class FragmentDialogComponent implements OnInit {
  fragmentForm!: FormGroup;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<FragmentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { fragment: Fragment | null }
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data.fragment;

    this.fragmentForm = this.fb.group({
      name: [this.data.fragment?.name || '', Validators.required],
      description: [this.data.fragment?.description || ''],
      content: [
        this.data.fragment ? decode(this.data.fragment.content) : '',
        Validators.required
      ]
    });
  }

  onSave(): void {
    if (this.fragmentForm.valid) {
      const formValue = this.fragmentForm.value;
      const fragment: Fragment = {
        id: this.data.fragment?.id || crypto.randomUUID(),
        name: formValue.name,
        description: formValue.description,
        content: encode(formValue.content)
      };
      this.dialogRef.close(fragment);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
