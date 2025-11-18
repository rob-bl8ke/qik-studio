import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * Data interface for the confirm dialog
 */
export interface ConfirmDialogData {
  /**
   * Dialog title
   */
  title: string;

  /**
   * Main message to display
   */
  message: string;

  /**
   * Optional additional details or warning text
   */
  details?: string;

  /**
   * Text for the confirm button (default: 'Confirm')
   */
  confirmText?: string;

  /**
   * Text for the cancel button (default: 'Cancel')
   */
  cancelText?: string;

  /**
   * Color of the confirm button: 'primary' | 'accent' | 'warn' (default: 'primary')
   */
  confirmColor?: 'primary' | 'accent' | 'warn';

  /**
   * Icon to display (Material icon name)
   */
  icon?: string;

  /**
   * Icon color (default: matches confirmColor)
   */
  iconColor?: 'primary' | 'accent' | 'warn';
}

/**
 * Reusable confirmation dialog component
 * 
 * @example
 * ```typescript
 * const dialogRef = this.dialog.open(ConfirmDialogComponent, {
 *   data: {
 *     title: 'Delete Item',
 *     message: 'Are you sure you want to delete this item?',
 *     details: 'This action cannot be undone.',
 *     confirmText: 'Delete',
 *     confirmColor: 'warn',
 *     icon: 'warning'
 *   }
 * });
 * 
 * dialogRef.afterClosed().subscribe(result => {
 *   if (result) {
 *     // User confirmed
 *   }
 * });
 * ```
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>
      @if (data.icon) {
        <mat-icon [color]="data.iconColor || data.confirmColor || 'primary'">
          {{ data.icon }}
        </mat-icon>
      }
      {{ data.title }}
    </h2>
    
    <mat-dialog-content>
      <p class="message">{{ data.message }}</p>
      @if (data.details) {
        <p class="details">{{ data.details }}</p>
      }
    </mat-dialog-content>
    
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">
        {{ data.cancelText || 'Cancel' }}
      </button>
      <button mat-raised-button 
              [color]="data.confirmColor || 'primary'" 
              (click)="onConfirm()">
        {{ data.confirmText || 'Confirm' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0;
      
      mat-icon {
        font-size: 28px;
        width: 28px;
        height: 28px;
      }
    }

    mat-dialog-content {
      min-width: 300px;
      max-width: 500px;
      padding: 20px 24px;

      .message {
        margin: 0 0 12px 0;
        font-size: 16px;
        line-height: 1.5;
      }

      .details {
        margin: 0;
        font-size: 14px;
        color: rgba(0, 0, 0, 0.6);
        line-height: 1.4;
      }
    }

    mat-dialog-actions {
      padding: 8px 24px 20px;
      gap: 8px;
    }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  /**
   * Handle cancel action
   */
  onCancel(): void {
    this.dialogRef.close(false);
  }

  /**
   * Handle confirm action
   */
  onConfirm(): void {
    this.dialogRef.close(true);
  }
}
