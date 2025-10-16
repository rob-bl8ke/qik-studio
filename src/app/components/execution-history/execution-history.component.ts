import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { TemplateService } from '../../services/template.service';
import { TemplateExecution } from '../../models/template.model';
import { ExecutionDetailDialogComponent } from '../execution-detail-dialog/execution-detail-dialog.component';

@Component({
  selector: 'app-execution-history',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatTooltipModule
  ],
  templateUrl: './execution-history.component.html',
  styleUrl: './execution-history.component.scss'
})
export class ExecutionHistoryComponent implements OnInit {
  executions: TemplateExecution[] = [];
  filteredExecutions: TemplateExecution[] = [];
  displayedColumns: string[] = ['timestamp', 'templateName', 'inputs', 'outputs', 'actions'];
  
  // Filter properties
  searchText: string = '';
  sortBy: 'newest' | 'oldest' | 'template' = 'newest';
  
  // Stats
  get totalExecutions(): number {
    return this.executions.length;
  }
  
  get uniqueTemplates(): number {
    const templateIds = new Set(this.executions.map(e => e.templateId));
    return templateIds.size;
  }

  constructor(
    private templateService: TemplateService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadExecutions();
  }

  /**
   * Load all executions from the service
   */
  loadExecutions(): void {
    this.templateService.executions$.subscribe(executions => {
      this.executions = executions;
      this.applyFilters();
    });
  }

  /**
   * Apply search and sort filters
   */
  applyFilters(): void {
    let filtered = [...this.executions];

    // Apply search filter
    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(e => 
        e.templateName.toLowerCase().includes(search)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'newest':
          return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
        case 'oldest':
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        case 'template':
          return a.templateName.localeCompare(b.templateName);
        default:
          return 0;
      }
    });

    this.filteredExecutions = filtered;
  }

  /**
   * View execution details in dialog
   */
  viewDetails(execution: TemplateExecution): void {
    this.dialog.open(ExecutionDetailDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: { execution }
    });
  }

  /**
   * Get input count for display
   */
  getInputCount(execution: TemplateExecution): number {
    return Object.keys(execution.inputs).length;
  }

  /**
   * Get output count for display
   */
  getOutputCount(execution: TemplateExecution): number {
    return execution.outputs.length;
  }

  /**
   * Format date for display
   */
  formatDate(date: Date): string {
    const d = new Date(date);
    return d.toLocaleString();
  }

  /**
   * Clear all execution history
   */
  clearAllHistory(): void {
    if (confirm('Are you sure you want to clear all execution history? This cannot be undone.')) {
      this.templateService.clearExecutions();
    }
  }

  /**
   * Delete a specific execution
   */
  deleteExecution(execution: TemplateExecution): void {
    if (confirm('Delete this execution?')) {
      // Get all executions except this one
      const executions = this.executions.filter(e => e.id !== execution.id);
      
      // Save the filtered list
      this.templateService.clearExecutions();
      executions.forEach(e => {
        this.templateService.saveExecution({
          templateId: e.templateId,
          templateName: e.templateName,
          inputs: e.inputs,
          outputs: e.outputs
        });
      });
    }
  }

  /**
   * Export execution to JSON file
   */
  exportExecution(execution: TemplateExecution): void {
    const dataStr = JSON.stringify(execution, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `execution_${execution.templateName}_${new Date(execution.timestamp).toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
