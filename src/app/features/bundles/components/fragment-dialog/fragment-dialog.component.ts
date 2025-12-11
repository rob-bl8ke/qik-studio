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
  templateUrl: './fragment-dialog.component.html',
  styleUrls: ['./fragment-dialog.component.scss']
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
