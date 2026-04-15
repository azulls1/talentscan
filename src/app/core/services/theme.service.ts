import { Injectable, signal, effect } from '@angular/core'; // Importar decorador Injectable y signals de Angular

@Injectable({
  providedIn: 'root' // Servicio singleton disponible en toda la aplicación
})
export class ThemeService {
  // Signal reactivo para el estado del tema (true = dark, false = light)
  isDarkMode = signal<boolean>(false);

  constructor() {
    // Cargar preferencia guardada del usuario al inicializar el servicio
    this.loadThemePreference();

    // Effect que aplica el tema cada vez que cambia el signal
    effect(() => {
      this.applyTheme(this.isDarkMode()); // Ejecutar cuando isDarkMode cambia
    });
  }

  /**
   * Alterna entre modo oscuro y modo claro
   */
  toggleTheme(): void {
    this.isDarkMode.set(!this.isDarkMode()); // Invertir el valor actual
    this.saveThemePreference(this.isDarkMode()); // Guardar en localStorage
  }

  /**
   * Aplica el tema añadiendo o quitando la clase 'dark' del elemento html
   * @param isDark - True para modo oscuro, false para modo claro
   */
  private applyTheme(isDark: boolean): void {
    const htmlElement = document.documentElement; // Obtener elemento <html>

    if (isDark) {
      htmlElement.classList.add('dark'); // Agregar clase 'dark' para Tailwind
    } else {
      htmlElement.classList.remove('dark'); // Quitar clase 'dark'
    }
  }

  /**
   * Carga la preferencia de tema guardada en localStorage
   * Si no hay preferencia guardada, usa la preferencia del sistema operativo
   */
  private loadThemePreference(): void {
    // Intentar obtener preferencia guardada del usuario
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme) {
      // Si hay preferencia guardada, usarla
      this.isDarkMode.set(savedTheme === 'dark');
    } else {
      // Si no hay preferencia, detectar preferencia del sistema operativo
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDarkMode.set(prefersDark);
    }
  }

  /**
   * Guarda la preferencia de tema en localStorage
   * @param isDark - True para modo oscuro, false para modo claro
   */
  private saveThemePreference(isDark: boolean): void {
    localStorage.setItem('theme', isDark ? 'dark' : 'light'); // Guardar como string
  }
}

