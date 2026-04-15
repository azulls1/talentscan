import { HttpInterceptorFn } from '@angular/common/http';
import { timeout, catchError, tap } from 'rxjs/operators';
import { throwError } from 'rxjs';

/**
 * Detecta si estamos en modo producción
 * Retorna true si es producción, false si es desarrollo
 */
export function isProduction(): boolean {
  // En build de producción, el código está optimizado y minificado
  // Verificar múltiples indicadores para asegurar
  return (
    typeof window !== 'undefined' &&
    (window.location.hostname !== 'localhost' &&
     window.location.hostname !== '127.0.0.1')
  );
}

/**
 * Objeto con utilidades del interceptor, expuesto para facilitar testing
 * @internal
 */
export const _interceptorUtils = {
  isProduction
};

/**
 * Interceptor funcional que agrega timeout a todas las peticiones HTTP
 * En PRODUCCIÓN: NO loguea información sensible (URLs, datos)
 * En DESARROLLO: Loguea para debugging
 */
export const httpTimeoutInterceptor: HttpInterceptorFn = (req, next) => {
  // Tiempo máximo de espera (30s porque incluye SerpAPI + OpenAI)
  const TIMEOUT_MS = 30000;

  // Detectar si estamos en producción
  // En producción, isDevMode() retorna false
  const isDevelopment = !_interceptorUtils.isProduction();

  // SOLO en desarrollo: Log de la petición saliente
  if (isDevelopment) {
    console.log(`[HTTP] → ${req.method} ${req.url}`, {
      body: req.body,
      headers: req.headers.keys()
    });
  }

  // Registrar timestamp de inicio para calcular duración
  const startTime = Date.now();

  // Continuar con la petición y aplicar operadores
  return next(req).pipe(
    // Aplicar timeout: si la petición tarda más de TIMEOUT_MS, lanzar error
    timeout(TIMEOUT_MS),

    // SOLO en desarrollo: Log de respuestas exitosas
    tap({
      next: (_response) => {
        if (isDevelopment) {
          const duration = Date.now() - startTime;
          console.log(`[HTTP] ✓ ${req.method} ${req.url} - ${duration}ms`);
        }
      }
    }),

    // Capturar errores (incluyendo timeout)
    catchError((error) => {
      const duration = Date.now() - startTime;

      // En producción: Log mínimo sin información sensible
      // En desarrollo: Log completo para debugging
      if (isDevelopment) {
        console.error(`[HTTP] ✗ ${req.method} ${req.url} - ${duration}ms`, {
          error: error,
          status: error.status || 'unknown',
          message: error.message || 'Error desconocido'
        });
      } else {
        // Producción: Solo log genérico sin URLs ni datos
        console.error('[HTTP] Error en la petición', {
          status: error.status || 'unknown'
        });
      }

      // Re-emitir el error para que lo maneje el subscriber (servicio)
      return throwError(() => error);
    })
  );
};
