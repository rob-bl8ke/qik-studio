import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

import { Bundle, Fragment } from '../../../../shared/models/bundle.model';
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
  private readonly router = inject(Router);

  onAddFragment(): void {
    this.router.navigate(['/bundles/edit', this.bundle.id, 'fragments', 'new']);
  }

  onEditFragment(fragment: Fragment): void {
    this.router.navigate(['/bundles/edit', this.bundle.id, 'fragments', 'edit', fragment.id]);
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
