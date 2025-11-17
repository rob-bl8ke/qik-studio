import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatListModule } from '@angular/material/list';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';

import { DocumentDefinition, Fragment } from '../../../../shared/models/bundle.model';

@Component({
  selector: 'app-document-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatListModule,
    DragDropModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit' : 'Add' }} Document</h2>
    <mat-dialog-content>
      <form [formGroup]="documentForm" class="document-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" placeholder="README">
          <mat-error *ngIf="documentForm.get('name')?.hasError('required')">
            Name is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Output Path</mat-label>
          <input matInput formControlName="outputPath" placeholder="docs/README.md">
          <mat-error *ngIf="documentForm.get('outputPath')?.hasError('required')">
            Output path is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <input matInput formControlName="description">
        </mat-form-field>

        <div class="fragments-section">
          <h3>Select Fragments (drag to reorder)</h3>
          <mat-list cdkDropList (cdkDropListDropped)="onFragmentDrop($event)">
            <mat-list-item *ngFor="let fragment of availableFragments; let i = index" 
                          cdkDrag
                          [class.selected]="isFragmentSelected(fragment.id)">
              <mat-checkbox [checked]="isFragmentSelected(fragment.id)"
                          (change)="onFragmentToggle(fragment.id, $event.checked)">
                {{ fragment.name }}
              </mat-checkbox>
            </mat-list-item>
          </mat-list>
          <p *ngIf="availableFragments.length === 0" class="no-fragments">
            No fragments available. Create fragments first.
          </p>
        </div>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" 
              (click)="onSave()"
              [disabled]="!documentForm.valid">
        {{ isEdit ? 'Save' : 'Add' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .document-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 500px;
    }

    .full-width {
      width: 100%;
    }

    .fragments-section {
      margin-top: 16px;
      
      h3 {
        margin: 0 0 12px 0;
        font-size: 14px;
        font-weight: 500;
      }

      mat-list {
        border: 1px solid rgba(0, 0, 0, 0.12);
        border-radius: 4px;
        max-height: 300px;
        overflow-y: auto;
      }

      mat-list-item {
        cursor: move;
        
        &.selected {
          background-color: rgba(63, 81, 181, 0.08);
        }
      }

      .no-fragments {
        color: rgba(0, 0, 0, 0.54);
        font-style: italic;
        margin: 8px 0;
      }
    }

    mat-dialog-content {
      padding: 20px 24px;
    }
  `]
})
export class DocumentDialogComponent implements OnInit {
  documentForm!: FormGroup;
  isEdit = false;
  availableFragments: Fragment[] = [];
  selectedFragmentIds: string[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<DocumentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { 
      document: DocumentDefinition | null;
      fragments: Fragment[];
    }
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data.document;
    this.availableFragments = this.data.fragments;
    this.selectedFragmentIds = this.data.document?.fragmentIds || [];

    this.documentForm = this.fb.group({
      name: [this.data.document?.name || '', Validators.required],
      outputPath: [this.data.document?.outputPath || '', Validators.required],
      description: [this.data.document?.description || '']
    });
  }

  isFragmentSelected(fragmentId: string): boolean {
    return this.selectedFragmentIds.includes(fragmentId);
  }

  onFragmentToggle(fragmentId: string, checked: boolean): void {
    if (checked) {
      this.selectedFragmentIds.push(fragmentId);
    } else {
      this.selectedFragmentIds = this.selectedFragmentIds.filter(id => id !== fragmentId);
    }
  }

  onFragmentDrop(event: CdkDragDrop<Fragment[]>): void {
    moveItemInArray(this.availableFragments, event.previousIndex, event.currentIndex);
  }

  onSave(): void {
    if (this.documentForm.valid) {
      const formValue = this.documentForm.value;
      const document: DocumentDefinition = {
        id: this.data.document?.id || crypto.randomUUID(),
        name: formValue.name,
        outputPath: formValue.outputPath,
        description: formValue.description,
        fragmentIds: this.selectedFragmentIds
      };
      this.dialogRef.close(document);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
