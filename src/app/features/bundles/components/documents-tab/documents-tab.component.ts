import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

import { Bundle, DocumentDefinition } from '../../../../shared/models/bundle.model';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

@Component({
  selector: 'app-documents-tab',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule
  ],
  templateUrl: './documents-tab.component.html',
  styleUrl: './documents-tab.component.scss'
})
export class DocumentsTabComponent {
  @Input() bundle!: Bundle;
  @Output() bundleChange = new EventEmitter<Bundle>();
  @Output() changed = new EventEmitter<void>();

  displayedColumns: string[] = ['name', 'outputPath', 'fragmentCount', 'actions'];

  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly router = inject(Router);

  onAddDocument(): void {
    this.router.navigate(['/bundles/edit', this.bundle.id, 'documents', 'new']);
  }

  onEditDocument(document: DocumentDefinition): void {
    this.router.navigate(['/bundles/edit', this.bundle.id, 'documents', 'edit', document.id]);
  }

  onDeleteDocument(document: DocumentDefinition): void {
    this.confirmDialog.confirmDelete(document.name, 'document').subscribe(confirmed => {
      if (confirmed) {
        const updatedBundle: Bundle = {
          ...this.bundle,
          documents: this.bundle.documents.filter(d => d.id !== document.id)
        };
        this.bundleChange.emit(updatedBundle);
        this.changed.emit();
      }
    });
  }

  getFragmentCount(document: DocumentDefinition): number {
    return document.fragmentIds?.length || 0;
  }
}
