import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Observable } from 'rxjs';

import { Bundle } from '../../../../shared/models/bundle.model';
import { BundleStorageService } from '../../services/bundle-storage.service';
import { BundleFactoryService } from '../../services/bundle-factory.service';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';
import { NotificationService } from '../../../../shared/services/notification.service';

@Component({
  selector: 'app-bundle-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatCardModule,
    MatTooltipModule
  ],
  templateUrl: './bundle-list.component.html',
  styleUrl: './bundle-list.component.scss'
})
export class BundleListComponent implements OnInit {
  private readonly storage = inject(BundleStorageService);
  private readonly factory = inject(BundleFactoryService);
  private readonly router = inject(Router);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly notification = inject(NotificationService);

  bundles$!: Observable<Bundle[]>;
  displayedColumns: string[] = ['name', 'version', 'fragments', 'documents', 'lastModified', 'actions'];

  ngOnInit(): void {
    this.bundles$ = this.storage.bundles$;
  }

  async onCreate(): Promise<void> {
    const newBundle = this.factory.createNew('New Bundle');
    await this.storage.save(newBundle);
    this.router.navigate(['/bundles/edit', newBundle.id]);
  }

  onEdit(bundle: Bundle): void {
    this.router.navigate(['/bundles/edit', bundle.id]);
  }

  onDelete(bundle: Bundle): void {
    this.confirmDialog.confirmDelete(bundle.name, 'bundle').subscribe(async confirmed => {
      if (confirmed) {
        await this.storage.delete(bundle.id);
      }
    });
  }

  onExport(bundle: Bundle): void {
    const json = JSON.stringify(bundle, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${bundle.name.replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  onExportAll(): void {
    const bundles = this.storage.getAll();
    const json = JSON.stringify(bundles, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qik-bundles-export.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  onImport(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event: Event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (e) => {
          try {
            const content = e.target?.result as string;
            const parsed = JSON.parse(content);
            
            // Handle both single bundle and array of bundles
            const bundles = Array.isArray(parsed) ? parsed : [parsed];
            
            // Save bundles sequentially to ensure proper storage
            for (const bundle of bundles) {
              // Generate new ID to avoid conflicts
              const imported = {
                ...bundle,
                id: crypto.randomUUID(),
                metadata: {
                  ...bundle.metadata,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                }
              };
              await this.storage.save(imported);
            }
            
            this.notification.showSuccess(`Successfully imported ${bundles.length} bundle(s)`);
          } catch (error) {
            this.notification.showError('Failed to import bundle: Invalid JSON file');
            console.error('Import error:', error);
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }
}
