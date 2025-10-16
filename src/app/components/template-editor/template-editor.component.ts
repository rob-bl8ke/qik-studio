import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { TemplateService } from '../../services/template.service';
import { Template } from '../../models/template.model';
import { WidgetBuilderDialogComponent, WidgetConfig } from '../widget-builder-dialog/widget-builder-dialog.component';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';

@Component({
  selector: 'app-template-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatToolbarModule,
    MatTooltipModule
  ],
  templateUrl: './template-editor.component.html',
  styleUrl: './template-editor.component.scss'
})
export class TemplateEditorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('editorContainer', { static: false }) editorContainer!: ElementRef;

  templateForm: FormGroup;
  editor: monaco.editor.IStandaloneCodeEditor | null = null;
  templateId: string | null = null;
  isEditMode = false;
  readonly separatorKeysCodes: number[] = [ENTER, COMMA];
  tags: string[] = [];

  constructor(
    private fb: FormBuilder,
    private templateService: TemplateService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog
  ) {
    this.templateForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      script: ['']
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.templateId = params.get('id');
      if (this.templateId) {
        this.isEditMode = true;
        this.loadTemplate(this.templateId);
      }
    });
  }

  ngAfterViewInit(): void {
    this.initializeMonacoEditor();
  }

  ngOnDestroy(): void {
    if (this.editor) {
      this.editor.dispose();
    }
  }

  private initializeMonacoEditor(): void {
    if (!this.editorContainer) return;

    this.editor = monaco.editor.create(this.editorContainer.nativeElement, {
      value: this.templateForm.get('script')?.value || '',
      language: 'plaintext', // We'll add Qik language support later
      theme: 'vs',
      automaticLayout: true,
      minimap: { enabled: true },
      lineNumbers: 'on',
      renderWhitespace: 'selection',
      fontSize: 14,
      wordWrap: 'on'
    });

    // Sync editor content with form
    this.editor.onDidChangeModelContent(() => {
      if (this.editor) {
        this.templateForm.patchValue({ script: this.editor.getValue() }, { emitEvent: false });
      }
    });
  }

  private loadTemplate(id: string): void {
    const template = this.templateService.getTemplate(id);
    if (template) {
      this.templateForm.patchValue({
        name: template.name,
        description: template.description || '',
        script: template.script
      });
      this.tags = [...template.tags];
      
      // Update editor content if it exists
      if (this.editor) {
        this.editor.setValue(template.script);
      }
    }
  }

  addTag(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value && !this.tags.includes(value)) {
      this.tags.push(value);
    }
    event.chipInput!.clear();
  }

  removeTag(tag: string): void {
    const index = this.tags.indexOf(tag);
    if (index >= 0) {
      this.tags.splice(index, 1);
    }
  }

  onSave(): void {
    if (this.templateForm.invalid) {
      return;
    }

    const formValue = this.templateForm.value;
    const script = this.editor?.getValue() || formValue.script;

    if (this.isEditMode && this.templateId) {
      // Update existing template
      this.templateService.updateTemplate(this.templateId, {
        name: formValue.name,
        description: formValue.description,
        script: script,
        tags: this.tags
      });
    } else {
      // Create new template
      this.templateService.createTemplate({
        name: formValue.name,
        description: formValue.description,
        script: script,
        tags: this.tags
      });
    }

    this.router.navigate(['/']);
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }

  openWidgetBuilder(): void {
    const dialogRef = this.dialog.open(WidgetBuilderDialogComponent, {
      width: '600px',
      data: null // or pass existing widget config for editing
    });

    dialogRef.afterClosed().subscribe((result: WidgetConfig | undefined) => {
      if (result && this.editor) {
        // Generate the Qik script
        const script = this.generateQikScript(result);
        
        // Get current cursor position
        const position = this.editor.getPosition();
        
        if (position) {
          // Insert the script at cursor position
          const range = new monaco.Range(
            position.lineNumber,
            position.column,
            position.lineNumber,
            position.column
          );
          
          this.editor.executeEdits('insert-widget', [{
            range: range,
            text: script + '\n',
            forceMoveMarkers: true
          }]);
          
          // Move cursor to end of inserted text
          const newPosition = new monaco.Position(
            position.lineNumber + 1,
            1
          );
          this.editor.setPosition(newPosition);
          this.editor.focus();
        }
      }
    });
  }

  private generateQikScript(config: WidgetConfig): string {
    const metadata: string[] = [];
    
    metadata.push(`title="${config.title}"`);
    metadata.push(`type="${config.type}"`);
    
    if (config.placeholder) {
      metadata.push(`placeholder="${config.placeholder}"`);
    }
    
    if (config.required) {
      metadata.push('required="true"');
    }
    
    if (config.type === 'select' && config.options && config.options.length > 0) {
      metadata.push(`options="${config.options.join('|')}"`);
    }
    
    return `[${metadata.join(', ')}] ${config.variableName} => "${config.defaultValue}";`;
  }
}
