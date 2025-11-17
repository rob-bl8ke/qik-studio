import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';

import { Bundle } from '../../../../shared/models/bundle.model';
import { QikWidget } from '../../../../shared/models/qik-api.model';
import { QikApiService } from '../../services/qik-api.service';
import { encode, decode } from '../../../../shared/utils/base64.util';

@Component({
  selector: 'app-script-tab',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './script-tab.component.html',
  styleUrl: './script-tab.component.scss'
})
export class ScriptTabComponent implements OnInit {
  @Input() bundle!: Bundle;
  @Output() bundleChange = new EventEmitter<Bundle>();
  @Output() changed = new EventEmitter<void>();

  private readonly qikApi = inject(QikApiService);

  scriptText = '';
  widgets: QikWidget[] = [];
  isLoadingWidgets = false;
  widgetError = '';

  ngOnInit(): void {
    this.scriptText = decode(this.bundle.qikScript);
  }

  onScriptChange(): void {
    const encoded = encode(this.scriptText);
    const updatedBundle: Bundle = {
      ...this.bundle,
      qikScript: encoded
    };
    this.bundleChange.emit(updatedBundle);
    this.changed.emit();
  }

  onExtractWidgets(): void {
    this.isLoadingWidgets = true;
    this.widgetError = '';
    this.widgets = [];

    this.qikApi.getWidgets(this.bundle.qikScript).subscribe({
      next: (response) => {
        this.widgets = response.widgets || [];
        this.isLoadingWidgets = false;
      },
      error: (error) => {
        this.widgetError = error.message || 'Failed to extract widgets';
        this.isLoadingWidgets = false;
      }
    });
  }
}
