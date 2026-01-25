import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarkdownModule } from 'ngx-markdown';

@Component({
  selector: 'app-markdown-preview',
  standalone: true,
  imports: [CommonModule, MarkdownModule],
  templateUrl: './markdown-preview.component.html',
  styleUrl: './markdown-preview.component.scss'
})
export class MarkdownPreviewComponent {
  @Input() content = '';
  @Input() height?: string;
}
