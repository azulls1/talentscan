import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

// Perfil ideal generado por IA
export interface PerfilIdeal {
  titulo: string;
  experiencia: string;
  habilidades: string[];
  herramientas: string[];
  descripcion: string;
}

// Candidato con análisis de IA
export interface CandidateProfile {
  nombre: string;
  lugar: string;
  url: string;
  snippet: string;
  score: number | null;
  cumple: string[];
  no_cumple: string[];
  resumen: string;
}

// Análisis general
export interface Analysis {
  perfilIdeal: PerfilIdeal;
  disclaimer: string;
}

// Respuesta completa del servidor
export interface SearchResponse {
  success: boolean;
  profiles: CandidateProfile[];
  total: number;
  analysis: Analysis | null;
}

// Resultado que el componente consume
export interface SearchResult {
  profiles: CandidateProfile[];
  analysis: Analysis | null;
}

export type ErrorCode =
  | 'INVALID_BODY' | 'MISSING_PERFIL' | 'MISSING_LUGAR' | 'INPUT_TOO_LONG'
  | 'DANGEROUS_INPUT' | 'SERPAPI_AUTH_ERROR' | 'SERPAPI_RATE_LIMIT'
  | 'SERPAPI_QUERY_ERROR' | 'SERPAPI_ERROR' | 'RATE_LIMIT' | 'TIMEOUT'
  | 'CONNECTION_ERROR' | 'CORS_ERROR' | 'INTERNAL_ERROR' | 'UNKNOWN';

@Injectable({
  providedIn: 'root'
})
export class LinkedinService {

  constructor(private http: HttpClient) {}

  search(perfil: string, lugar: string): Observable<SearchResult> {
    const body = {
      perfil: perfil.trim().toLowerCase(),
      lugar: lugar.trim().toLowerCase()
    };

    return this.http.post<SearchResponse>(
      environment.API_URL,
      body,
      { headers: { 'Content-Type': 'application/json' } }
    ).pipe(
      map(response => ({
        profiles: response.profiles || [],
        analysis: response.analysis || null
      })),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message: string;
    let code: ErrorCode = 'UNKNOWN';

    if (error.error && typeof error.error === 'object' && error.error.code) {
      code = error.error.code;
      message = error.error.error;
    } else if (error.error instanceof ErrorEvent) {
      message = 'Error de conexión. Verifica tu internet.';
    } else {
      switch (error.status) {
        case 0:
          message = 'No se pudo conectar con el servidor.';
          code = 'CONNECTION_ERROR';
          break;
        case 429:
          message = 'Demasiadas búsquedas. Espera unos minutos.';
          code = 'RATE_LIMIT';
          break;
        case 504:
          message = 'La búsqueda tardó demasiado. Intenta de nuevo.';
          code = 'TIMEOUT';
          break;
        default:
          message = `Error inesperado (${error.status})`;
      }
    }

    const err = new Error(message);
    (err as any).code = code;
    return throwError(() => err);
  }
}
