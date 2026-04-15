import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  showModal: 'privacy' | 'cookies' | 'terms' | 'disclaimer' | null = null;

  openModal(type: 'privacy' | 'cookies' | 'terms' | 'disclaimer') {
    this.showModal = type;
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    this.showModal = null;
    document.body.style.overflow = '';
  }
}
