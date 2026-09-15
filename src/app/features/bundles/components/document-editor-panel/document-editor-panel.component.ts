import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';

import { Bundle, DocumentDefinition, Fragment } from '../../../../shared/models/bundle.model';

@Component({
  selector: 'app-document-editor-panel',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatListModule,
    DragDropModule,
    MatIconModule
  ],
  templateUrl: './document-editor-panel.component.html',
  styleUrl: './document-editor-panel.component.scss'
})
export class DocumentEditorPanelComponent implements OnInit {
  @Input() bundle!: Bundle;
  @Input() mode: 'new' | 'edit' = 'new';
  @Input() documentId?: string;

  @Output() saved = new EventEmitter<Bundle>();
  @Output() cancelled = new EventEmitter<void>();

  readonly fb = inject(FormBuilder);
  documentForm!: FormGroup;
  availableFragments: Fragment[] = [];
  selectedFragmentIds: string[] = [];
  private document?: DocumentDefinition;

  ngOnInit(): void {
    this.document = this.bundle.documents.find(item => item.id === this.documentId);
    this.availableFragments = [...this.bundle.fragments];
    this.selectedFragmentIds = [...(this.document?.fragmentIds || [])];

    this.documentForm = this.fb.group({
      name: [this.document?.name || '', Validators.required],
      outputPath: [this.document?.outputPath || '', Validators.required],
      description: [this.document?.description || '']
    });
  }

  isFragmentSelected(fragmentId: string): boolean {
    return this.selectedFragmentIds.includes(fragmentId);
  }

  onFragmentToggle(fragmentId: string, checked: boolean): void {
    if (checked) {
      this.selectedFragmentIds = [...this.selectedFragmentIds, fragmentId];
      return;
    }

    this.selectedFragmentIds = this.selectedFragmentIds.filter(id => id !== fragmentId);
  }

  onFragmentDrop(event: CdkDragDrop<Fragment[]>): void {
    moveItemInArray(this.availableFragments, event.previousIndex, event.currentIndex);
  }

  onSave(): void {
    if (this.documentForm.invalid) {
      this.documentForm.markAllAsTouched();
      return;
    }

    const formValue = this.documentForm.value;
    const nextDocument: DocumentDefinition = {
      id: this.document?.id || crypto.randomUUID(),
      name: formValue.name,
      outputPath: formValue.outputPath,
      description: formValue.description,
      fragmentIds: this.selectedFragmentIds
    };

    const updatedBundle: Bundle = {
      ...this.bundle,
      documents: this.mode === 'edit'
        ? this.bundle.documents.map(item => item.id === nextDocument.id ? nextDocument : item)
        : [...this.bundle.documents, nextDocument]
    };

    this.saved.emit(updatedBundle);
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
