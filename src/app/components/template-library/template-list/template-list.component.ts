import { Component, Input, OnInit, OnDestroy, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { Template } from '../../../models/template.model';
import { TemplateService } from '../../../services/template.service';
import { TemplateCardComponent } from '../template-card/template-card.component';
import { TemplateExecutionDialogComponent } from '../../template-execution-dialog/template-execution-dialog.component';

@Component({
  selector: 'app-template-list',
  standalone: true,
  imports: [CommonModule, TemplateCardComponent],
  templateUrl: './template-list.component.html',
  styleUrl: './template-list.component.scss'
})
export class TemplateListComponent implements OnInit, OnDestroy, OnChanges {
  @Input() searchQuery: string = '';
  @Input() sortBy: string = 'name';

  templates: Template[] = [];
  filteredTemplates: Template[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private templateService: TemplateService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.templateService.templates$
      .pipe(takeUntil(this.destroy$))
      .subscribe(templates => {
        this.templates = templates;
        this.filterAndSortTemplates();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(): void {
    this.filterAndSortTemplates();
  }

  private filterAndSortTemplates(): void {
    let filtered = [...this.templates];

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(query) ||
        (t.description && t.description.toLowerCase().includes(query))
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'dateCreated':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'dateModified':
          return b.modifiedAt.getTime() - a.modifiedAt.getTime();
        case 'dateUsed':
          const aTime = a.lastUsedAt?.getTime() || 0;
          const bTime = b.lastUsedAt?.getTime() || 0;
          return bTime - aTime;
        default:
          return 0;
      }
    });

    this.filteredTemplates = filtered;
  }

  onExecute(template: Template): void {
    this.dialog.open(TemplateExecutionDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: { template }
    });
  }

  onEdit(template: Template): void {
    this.router.navigate(['/editor', template.id]);
  }

  onDuplicate(template: Template): void {
    this.templateService.duplicateTemplate(template.id);
  }

  onDelete(template: Template): void {
    if (confirm(`Are you sure you want to delete "${template.name}"?`)) {
      this.templateService.deleteTemplate(template.id);
    }
  }

  onExport(template: Template): void {
    const json = this.templateService.exportTemplate(template.id);
    if (json) {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${template.name.replace(/\s+/g, '_')}.json`;
      link.click();
      URL.revokeObjectURL(url);
    }
  }
}
