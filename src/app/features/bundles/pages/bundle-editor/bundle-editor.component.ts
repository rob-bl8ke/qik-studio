import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';

import { Bundle } from '../../../../shared/models/bundle.model';
import { BundleStorageService } from '../../services/bundle-storage.service';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';
import { OverviewTabComponent } from '../../components/overview-tab/overview-tab.component';
import { ScriptTabComponent } from '../../components/script-tab/script-tab.component';
import { FragmentsTabComponent } from '../../components/fragments-tab/fragments-tab.component';
import { DocumentsTabComponent } from '../../components/documents-tab/documents-tab.component';
import { GeneratePreviewTabComponent } from '../../components/generate-preview-tab/generate-preview-tab.component';
import { FragmentEditorPanelComponent } from '../../components/fragment-editor-panel/fragment-editor-panel.component';
import { DocumentEditorPanelComponent } from '../../components/document-editor-panel/document-editor-panel.component';

@Component({
  selector: 'app-bundle-editor',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    OverviewTabComponent,
    ScriptTabComponent,
    FragmentsTabComponent,
    DocumentsTabComponent,
    GeneratePreviewTabComponent,
    FragmentEditorPanelComponent,
    DocumentEditorPanelComponent
  ],
  templateUrl: './bundle-editor.component.html',
  styleUrl: './bundle-editor.component.scss'
})
export class BundleEditorComponent implements OnInit, OnDestroy {
  readonly sections = [
    { segment: 'overview', label: 'Overview' },
    { segment: 'script', label: 'Script' },
    { segment: 'fragments', label: 'Fragments' },
    { segment: 'documents', label: 'Documents' },
    { segment: 'generate', label: 'Generate & Preview' }
  ] as const;

  readonly defaultSection = 'overview';

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storage = inject(BundleStorageService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly destroy$ = new Subject<void>();
  private readonly validSections = new Set<string>(this.sections.map(section => section.segment));
  private currentBundleId: string | undefined;

  bundle: Bundle | undefined;
  activeSection = this.defaultSection;
  hasUnsavedChanges = false;
  panelAction: 'new' | 'edit' | null = null;
  panelItemId: string | undefined;

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const bundleId = params['id'];
        const section = params['section'];
        const action = params['action'];
        const itemId = params['itemId'];

        if (bundleId && bundleId !== this.currentBundleId) {
          this.currentBundleId = bundleId;
          this.loadBundle(bundleId);
        }

        this.panelAction = action === 'new' || action === 'edit' ? action : null;
        this.panelItemId = this.panelAction === 'edit' ? itemId : undefined;

        this.setActiveSection(section);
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

  onSectionNavigate(section: string): void {
    if (!this.bundle || !this.validSections.has(section) || section === this.activeSection) {
      return;
    }

    this.router.navigate(['/bundles/edit', this.bundle.id, section]);
  }

  isPanelOpen(): boolean {
    return !!this.panelAction && this.activeSection === 'fragments' || !!this.panelAction && this.activeSection === 'documents';
  }

  isSectionActive(section: string): boolean {
    return this.activeSection === section;
  }

  markAsChanged(): void {
    this.hasUnsavedChanges = true;
  }

  onBundleChange(updatedBundle: Bundle): void {
    this.bundle = updatedBundle;
    this.markAsChanged();
  }

  onFragmentPanelSaved(updatedBundle: Bundle): void {
    this.bundle = updatedBundle;
    this.markAsChanged();
    this.router.navigate(['/bundles/edit', this.bundle.id, 'fragments']);
  }

  onDocumentPanelSaved(updatedBundle: Bundle): void {
    this.bundle = updatedBundle;
    this.markAsChanged();
    this.router.navigate(['/bundles/edit', this.bundle.id, 'documents']);
  }

  onPanelCancelled(): void {
    if (!this.bundle) return;
    this.router.navigate(['/bundles/edit', this.bundle.id, this.activeSection]);
  }

  private setActiveSection(section: string | undefined): void {
    if (!section) {
      this.activeSection = this.defaultSection;
      return;
    }

    if (this.validSections.has(section)) {
      this.activeSection = section;
      return;
    }

    this.activeSection = this.defaultSection;
    if (this.bundle) {
      this.router.navigate(['/bundles/edit', this.bundle.id, this.defaultSection], { replaceUrl: true });
    }
  }
}
