import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';

import { Bundle, DocumentDefinition } from '../../../../shared/models/bundle.model';
import { DocumentDialogComponent } from '../document-dialog/document-dialog.component';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

@Component({
  selector: 'app-documents-tab',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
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

  constructor(private dialog: MatDialog) {}

  onAddDocument(): void {
    const dialogRef = this.dialog.open(DocumentDialogComponent, {
      width: '600px',
      data: {
        document: null,
        fragments: this.bundle.fragments
      }
    });

    dialogRef.afterClosed().subscribe((result: DocumentDefinition | undefined) => {
      if (result) {
        const updatedBundle: Bundle = {
          ...this.bundle,
          documents: [...this.bundle.documents, result]
        };
        this.bundleChange.emit(updatedBundle);
        this.changed.emit();
      }
    });
  }

  onEditDocument(document: DocumentDefinition): void {
    const dialogRef = this.dialog.open(DocumentDialogComponent, {
      width: '600px',
      data: {
        document,
        fragments: this.bundle.fragments
      }
    });

    dialogRef.afterClosed().subscribe((result: DocumentDefinition | undefined) => {
      if (result) {
        const updatedBundle: Bundle = {
          ...this.bundle,
          documents: this.bundle.documents.map(d =>
            d.id === result.id ? result : d
          )
        };
        this.bundleChange.emit(updatedBundle);
        this.changed.emit();
      }
    });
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
