import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core'; // Configuración de la aplicación
import { provideRouter } from '@angular/router'; // Proveedor del sistema de routing
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // Proveedor del cliente HTTP y configuración de interceptores

import { routes } from './app.routes'; // Definición de rutas de la aplicación
import { httpTimeoutInterceptor } from './core/interceptors/http-timeout.interceptor'; // Interceptor de timeout y logging

// Configuración global de la aplicación Angular
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), // Optimización de detección de cambios
    provideRouter(routes), // Habilitar sistema de routing
    provideHttpClient(
      withInterceptors([httpTimeoutInterceptor]) // Registrar interceptor de timeout para todas las peticiones HTTP
    )
  ]
};
