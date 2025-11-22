import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil, Observable } from 'rxjs';

import { Bundle } from '../../../../shared/models/bundle.model';
import { BundleStorageService } from '../../services/bundle-storage.service';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';
import { OverviewTabComponent } from '../../components/overview-tab/overview-tab.component';
import { ScriptTabComponent } from '../../components/script-tab/script-tab.component';
import { FragmentsTabComponent } from '../../components/fragments-tab/fragments-tab.component';
import { DocumentsTabComponent } from '../../components/documents-tab/documents-tab.component';
import { GeneratePreviewTabComponent } from '../../components/generate-preview-tab/generate-preview-tab.component';

@Component({
  selector: 'app-bundle-editor',
  standalone: true,
  imports: [
    CommonModule,
    MatTabsModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    OverviewTabComponent,
    ScriptTabComponent,
    FragmentsTabComponent,
    DocumentsTabComponent,
    GeneratePreviewTabComponent
  ],
  templateUrl: './bundle-editor.component.html',
  styleUrl: './bundle-editor.component.scss'
})
export class BundleEditorComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storage = inject(BundleStorageService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly destroy$ = new Subject<void>();

  bundle: Bundle | undefined;
  selectedTabIndex = 0;
  hasUnsavedChanges = false;

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const bundleId = params['id'];
        this.loadBundle(bundleId);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadBundle(id: string): void {
    this.bundle = this.storage.getById(id);
    if (!this.bundle) {
      alert('Bundle not found');
      this.router.navigate(['/bundles']);
    }
  }

  async onSave(): Promise<void> {
    if (!this.bundle) return;

    // Update metadata timestamps
    this.bundle = {
      ...this.bundle,
      metadata: {
        ...this.bundle.metadata,
        updatedAt: new Date().toISOString()
      }
    };

    await this.storage.save(this.bundle);
    this.hasUnsavedChanges = false;
  }

  onBack(): void {
    if (this.hasUnsavedChanges) {
      this.confirmDialog.confirmUnsavedChanges().subscribe(confirmed => {
        if (confirmed) {
          this.router.navigate(['/bundles']);
        }
      });
    } else {
      this.router.navigate(['/bundles']);
    }
  }

  markAsChanged(): void {
    this.hasUnsavedChanges = true;
  }

  onBundleChange(updatedBundle: Bundle): void {
    this.bundle = updatedBundle;
    this.markAsChanged();
  }
}
