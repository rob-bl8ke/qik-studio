import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { Template } from '../../../models/template.model';

@Component({
  selector: 'app-template-card',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    MatDividerModule
  ],
  templateUrl: './template-card.component.html',
  styleUrl: './template-card.component.scss'
})
export class TemplateCardComponent {
  @Input() template!: Template;
  @Output() execute = new EventEmitter<Template>();
  @Output() edit = new EventEmitter<Template>();
  @Output() duplicate = new EventEmitter<Template>();
  @Output() delete = new EventEmitter<Template>();
  @Output() export = new EventEmitter<Template>();

  onExecute(): void {
    this.execute.emit(this.template);
  }

  onEdit(): void {
    this.edit.emit(this.template);
  }

  onDuplicate(): void {
    this.duplicate.emit(this.template);
  }

  onDelete(): void {
    this.delete.emit(this.template);
  }

  onExport(): void {
    this.export.emit(this.template);
  }

  getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  }
}
