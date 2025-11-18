import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { ConfirmDialogService } from './confirm-dialog.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../components/confirm-dialog/confirm-dialog.component';

describe('ConfirmDialogService', () => {
  let service: ConfirmDialogService;
  let mockDialog: jasmine.SpyObj<MatDialog>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<ConfirmDialogComponent, boolean>>;

  beforeEach(() => {
    // Create mock dialog ref
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['afterClosed']);
    
    // Create mock dialog
    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
    mockDialog.open.and.returnValue(mockDialogRef);

    TestBed.configureTestingModule({
      providers: [
        ConfirmDialogService,
        { provide: MatDialog, useValue: mockDialog }
      ]
    });

    service = TestBed.inject(ConfirmDialogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('open', () => {
    it('should open dialog with provided data', () => {
      const testData: ConfirmDialogData = {
        title: 'Test Title',
        message: 'Test Message'
      };
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.open(testData);

      expect(mockDialog.open).toHaveBeenCalledWith(
        ConfirmDialogComponent,
        {
          data: testData,
          width: '400px',
          disableClose: false
        }
      );
    });

    it('should return Observable that emits true when confirmed', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.open({ title: 'Test', message: 'Test' }).subscribe(result => {
        expect(result).toBe(true);
        done();
      });
    });

    it('should return Observable that emits false when canceled', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(false));

      service.open({ title: 'Test', message: 'Test' }).subscribe(result => {
        expect(result).toBe(false);
        done();
      });
    });

    it('should return false when dialog is dismissed without result', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(undefined));

      service.open({ title: 'Test', message: 'Test' }).subscribe(result => {
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('confirmDelete', () => {
    it('should open dialog with delete configuration', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmDelete('Test Item', 'widget');

      expect(mockDialog.open).toHaveBeenCalled();
      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.title).toBe('Delete Widget');
      expect(data.message).toBe('Are you sure you want to delete "Test Item"?');
      expect(data.details).toBe('This action cannot be undone.');
      expect(data.confirmText).toBe('Delete');
      expect(data.confirmColor).toBe('warn');
      expect(data.icon).toBe('delete');
      expect(data.iconColor).toBe('warn');
    });

    it('should use default item type when not provided', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmDelete('Test Item');

      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.title).toBe('Delete Item');
    });

    it('should return Observable<boolean>', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmDelete('Test').subscribe(result => {
        expect(typeof result).toBe('boolean');
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('confirmUnsavedChanges', () => {
    it('should open dialog with unsaved changes configuration', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmUnsavedChanges();

      expect(mockDialog.open).toHaveBeenCalled();
      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.title).toBe('Unsaved Changes');
      expect(data.message).toBe('You have unsaved changes. Are you sure you want to leave?');
      expect(data.details).toBe('Any unsaved changes will be lost.');
      expect(data.confirmText).toBe('Leave');
      expect(data.cancelText).toBe('Stay');
      expect(data.confirmColor).toBe('warn');
      expect(data.icon).toBe('warning');
      expect(data.iconColor).toBe('warn');
    });

    it('should return Observable<boolean>', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(false));

      service.confirmUnsavedChanges().subscribe(result => {
        expect(typeof result).toBe('boolean');
        expect(result).toBe(false);
        done();
      });
    });
  });

  describe('confirmWarning', () => {
    it('should open dialog with warning configuration', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmWarning('Warning Title', 'Warning message', 'Additional details');

      expect(mockDialog.open).toHaveBeenCalled();
      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.title).toBe('Warning Title');
      expect(data.message).toBe('Warning message');
      expect(data.details).toBe('Additional details');
      expect(data.confirmColor).toBe('warn');
      expect(data.icon).toBe('warning');
      expect(data.iconColor).toBe('warn');
    });

    it('should handle optional details parameter', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmWarning('Warning Title', 'Warning message');

      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.details).toBeUndefined();
    });

    it('should return Observable<boolean>', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmWarning('Title', 'Message').subscribe(result => {
        expect(typeof result).toBe('boolean');
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('confirmAction', () => {
    it('should open dialog with action confirmation configuration', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmAction('Execute Action?', 'This will perform an important action.', 'Execute');

      expect(mockDialog.open).toHaveBeenCalled();
      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.title).toBe('Execute Action?');
      expect(data.message).toBe('This will perform an important action.');
      expect(data.confirmText).toBe('Execute');
      expect(data.confirmColor).toBe('primary');
      expect(data.icon).toBe('help_outline');
    });

    it('should use default confirm text when not provided', () => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmAction('Action Title', 'Action message');

      const callArgs = mockDialog.open.calls.mostRecent().args;
      const data = callArgs[1]?.data as ConfirmDialogData;

      expect(data.confirmText).toBe('Confirm');
    });

    it('should return Observable<boolean>', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmAction('Title', 'Message').subscribe(result => {
        expect(typeof result).toBe('boolean');
        expect(result).toBe(true);
        done();
      });
    });
  });

  describe('integration', () => {
    it('should handle multiple consecutive dialog calls', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(true));

      service.confirmDelete('Item 1').subscribe(result1 => {
        expect(result1).toBe(true);
        
        service.confirmAction('Action', 'Message').subscribe(result2 => {
          expect(result2).toBe(true);
          done();
        });
      });
    });

    it('should maintain correct return type for all convenience methods', (done) => {
      mockDialogRef.afterClosed.and.returnValue(of(true));
      let completedCount = 0;
      const expectedCount = 4;

      const checkCompletion = () => {
        completedCount++;
        if (completedCount === expectedCount) {
          done();
        }
      };

      service.confirmDelete('Test').subscribe(result => {
        expect(typeof result).toBe('boolean');
        checkCompletion();
      });

      service.confirmUnsavedChanges().subscribe(result => {
        expect(typeof result).toBe('boolean');
        checkCompletion();
      });

      service.confirmWarning('Title', 'Message').subscribe(result => {
        expect(typeof result).toBe('boolean');
        checkCompletion();
      });

      service.confirmAction('Title', 'Message').subscribe(result => {
        expect(typeof result).toBe('boolean');
        checkCompletion();
      });
    });
  });
});
