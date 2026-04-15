import { Component, inject } from '@angular/core'; // Decorador de componente y función inject
import { CommonModule } from '@angular/common'; // Módulo común con directivas básicas
import { ThemeService } from '../../../core/services/theme.service'; // Servicio de tema

@Component({
  selector: 'app-theme-toggle', // Selector del componente
  standalone: true, // Componente standalone (no requiere módulo)
  imports: [CommonModule], // Importar CommonModule para directivas
  templateUrl: './theme-toggle.component.html', // Template HTML
  styleUrl: './theme-toggle.component.css' // Estilos CSS
})
export class ThemeToggleComponent {
  // Inyectar el servicio de tema usando la función inject() de Angular
  themeService = inject(ThemeService);

  /**
   * Maneja el evento de click en el toggle
   * Alterna entre modo oscuro y modo claro
   */
  onToggle(): void {
    this.themeService.toggleTheme(); // Llamar al método del servicio
  }
}
