import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { TemplateExecution } from '../../models/template.model';

export interface ExecutionDetailDialogData {
  execution: TemplateExecution;
}

@Component({
  selector: 'app-execution-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatCardModule
  ],
  templateUrl: './execution-detail-dialog.component.html',
  styleUrl: './execution-detail-dialog.component.scss'
})
export class ExecutionDetailDialogComponent {
  execution: TemplateExecution;
  
  // Get input variable names
  get inputVariables(): string[] {
    return Object.keys(this.execution.inputs);
  }
  
  // Get input count
  get inputCount(): number {
    return this.inputVariables.length;
  }
  
  // Get output count
  get outputCount(): number {
    return this.execution.outputs.length;
  }

  constructor(
    public dialogRef: MatDialogRef<ExecutionDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ExecutionDetailDialogData
  ) {
    this.execution = data.execution;
  }

  /**
   * Format date for display
   */
  formatDate(date: Date): string {
    return new Date(date).toLocaleString();
  }

  /**
   * Copy text to clipboard
   */
  async copyToClipboard(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      // Could add a snackbar notification here
      console.log('Copied to clipboard');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  /**
   * Download output as file
   */
  downloadOutput(name: string, content: string): void {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${name}_${new Date(this.execution.timestamp).toISOString()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Export entire execution as JSON
   */
  exportAsJson(): void {
    const dataStr = JSON.stringify(this.execution, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `execution_${this.execution.templateName}_${new Date(this.execution.timestamp).toISOString()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Close dialog
   */
  onClose(): void {
    this.dialogRef.close();
  }
}
