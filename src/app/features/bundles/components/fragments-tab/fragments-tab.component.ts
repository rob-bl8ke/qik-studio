import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';

import { Bundle, Fragment } from '../../../../shared/models/bundle.model';
import { FragmentDialogComponent } from '../fragment-dialog/fragment-dialog.component';
import { decode } from '../../../../shared/utils/base64.util';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

@Component({
  selector: 'app-fragments-tab',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatCardModule
  ],
  templateUrl: './fragments-tab.component.html',
  styleUrl: './fragments-tab.component.scss'
})
export class FragmentsTabComponent {
  @Input() bundle!: Bundle;
  @Output() bundleChange = new EventEmitter<Bundle>();
  @Output() changed = new EventEmitter<void>();

  displayedColumns: string[] = ['name', 'description', 'preview', 'actions'];

  private readonly confirmDialog = inject(ConfirmDialogService);

  constructor(private dialog: MatDialog) {}

  onAddFragment(): void {
    const dialogRef = this.dialog.open(FragmentDialogComponent, {
      width: '90vw',
      maxWidth: '1200px',
      data: { fragment: null }
    });

    dialogRef.afterClosed().subscribe((result: Fragment | undefined) => {
      if (result) {
        const updatedBundle: Bundle = {
          ...this.bundle,
          fragments: [...this.bundle.fragments, result]
        };
        this.bundleChange.emit(updatedBundle);
        this.changed.emit();
      }
    });
  }

  onEditFragment(fragment: Fragment): void {
    const dialogRef = this.dialog.open(FragmentDialogComponent, {
      width: '90vw',
      maxWidth: '1200px',
      data: { fragment }
    });

    dialogRef.afterClosed().subscribe((result: Fragment | undefined) => {
      if (result) {
        const updatedBundle: Bundle = {
          ...this.bundle,
          fragments: this.bundle.fragments.map(f =>
            f.id === result.id ? result : f
          )
        };
        this.bundleChange.emit(updatedBundle);
        this.changed.emit();
      }
    });
  }

  onDeleteFragment(fragment: Fragment): void {
    this.confirmDialog.confirmDelete(fragment.name, 'fragment').subscribe(confirmed => {
      if (confirmed) {
        const updatedBundle: Bundle = {
          ...this.bundle,
          fragments: this.bundle.fragments.filter(f => f.id !== fragment.id)
        };
        this.bundleChange.emit(updatedBundle);
        this.changed.emit();
      }
    });
  }

  getPreview(content: string): string {
    const decoded = decode(content);
    return decoded.length > 50 ? decoded.substring(0, 50) + '...' : decoded;
  }
}
