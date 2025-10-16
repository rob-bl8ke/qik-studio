import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TemplateListComponent } from '../../template-library/template-list/template-list.component';
import { TemplateService } from '../../../services/template.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSidenavModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    TemplateListComponent
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  searchQuery: string = '';
  selectedTags: string[] = [];
  sortBy: string = 'name';

  sortOptions = [
    { value: 'name', label: 'Name (A-Z)' },
    { value: 'dateCreated', label: 'Date Created' },
    { value: 'dateModified', label: 'Last Modified' },
    { value: 'dateUsed', label: 'Last Used' }
  ];

  ngOnInit(): void {
    // Initialization logic
  }

  constructor(
    private templateService: TemplateService,
    private router: Router
  ) {}

  onNewTemplate(): void {
    this.router.navigate(['/editor/new']);
  }

  onImportTemplate(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const json = e.target.result;
          const imported = this.templateService.importTemplate(json);
          if (imported) {
            alert(`Template "${imported.name}" imported successfully!`);
          } else {
            alert('Failed to import template. Please check the file format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }
}
