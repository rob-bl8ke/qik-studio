import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Bundle list page - placeholder for Phase 6
 */
@Component({
  selector: 'app-bundle-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bundle-list-container">
      <h1>Bundle List</h1>
      <p>Bundle list will be implemented in Phase 6</p>
    </div>
  `,
  styles: [`
    .bundle-list-container {
      padding: 24px;
    }
  `]
})
export class BundleListComponent {
}
