import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';
import { ConfirmDialogComponent, ConfirmDialogData } from '../components/confirm-dialog/confirm-dialog.component';

/**
 * Service to simplify opening confirm dialogs
 * Provides convenient methods for common dialog types
 */
@Injectable({
  providedIn: 'root'
})
export class ConfirmDialogService {
  private readonly dialog = inject(MatDialog);

  /**
   * Open a confirmation dialog
   * @param data Dialog configuration
   * @returns Observable that emits true if confirmed, false if canceled
   */
  open(data: ConfirmDialogData): Observable<boolean> {
    const dialogRef: MatDialogRef<ConfirmDialogComponent, boolean> = this.dialog.open(
      ConfirmDialogComponent,
      {
        data,
        width: '400px',
        disableClose: false
      }
    );

    return dialogRef.afterClosed().pipe(
      map(result => result === true)
    );
  }

  /**
   * Open a delete confirmation dialog
   * @param itemName Name of the item to delete
   * @param itemType Type of item (e.g., 'bundle', 'document', 'fragment')
   * @returns Observable that emits true if confirmed, false if canceled
   */
  confirmDelete(itemName: string, itemType: string = 'item'): Observable<boolean> {
    return this.open({
      title: `Delete ${itemType.charAt(0).toUpperCase() + itemType.slice(1)}`,
      message: `Are you sure you want to delete "${itemName}"?`,
      details: 'This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      confirmColor: 'warn',
      icon: 'delete',
      iconColor: 'warn'
    });
  }

  /**
   * Open an unsaved changes confirmation dialog
   * @returns Observable that emits true if user wants to proceed, false if canceled
   */
  confirmUnsavedChanges(): Observable<boolean> {
    return this.open({
      title: 'Unsaved Changes',
      message: 'You have unsaved changes. Are you sure you want to leave?',
      details: 'Any unsaved changes will be lost.',
      confirmText: 'Leave',
      cancelText: 'Stay',
      confirmColor: 'warn',
      icon: 'warning',
      iconColor: 'warn'
    });
  }

  /**
   * Open a generic warning confirmation dialog
   * @param title Dialog title
   * @param message Main warning message
   * @param details Optional additional details
   * @returns Observable that emits true if confirmed, false if canceled
   */
  confirmWarning(title: string, message: string, details?: string): Observable<boolean> {
    return this.open({
      title,
      message,
      details,
      confirmText: 'Proceed',
      cancelText: 'Cancel',
      confirmColor: 'warn',
      icon: 'warning',
      iconColor: 'warn'
    });
  }

  /**
   * Open a generic action confirmation dialog
   * @param title Dialog title
   * @param message Confirmation message
   * @param confirmText Text for confirm button (default: 'Confirm')
   * @returns Observable that emits true if confirmed, false if canceled
   */
  confirmAction(title: string, message: string, confirmText: string = 'Confirm'): Observable<boolean> {
    return this.open({
      title,
      message,
      confirmText,
      cancelText: 'Cancel',
      confirmColor: 'primary',
      icon: 'help_outline'
    });
  }
}
