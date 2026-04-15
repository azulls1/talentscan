import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { LinkedinService, SearchResponse, SearchResult } from './linkedin.service';
import { environment } from '../../../environments/environment';

describe('LinkedinService', () => {
  let service: LinkedinService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        LinkedinService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(LinkedinService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('search()', () => {
    it('should send POST with correct body (lowercase, trimmed)', () => {
      service.search('  Frontend Developer  ', '  Mexico City  ').subscribe();

      const req = httpMock.expectOne(environment.API_URL);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        perfil: 'frontend developer',
        lugar: 'mexico city'
      });
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ success: true, profiles: [], total: 0, analysis: null });
    });

    it('should return profiles and analysis on success', () => {
      const mockResponse: SearchResponse = {
        success: true,
        profiles: [
          {
            nombre: 'John Doe',
            lugar: 'Mexico',
            url: 'https://linkedin.com/in/johndoe',
            snippet: 'Developer',
            score: 85,
            cumple: ['Angular'],
            no_cumple: ['React'],
            resumen: 'Good candidate'
          }
        ],
        total: 1,
        analysis: {
          perfilIdeal: {
            titulo: 'Frontend Dev',
            experiencia: '3 years',
            habilidades: ['Angular', 'TypeScript'],
            herramientas: ['VS Code'],
            descripcion: 'A senior frontend developer'
          },
          disclaimer: 'AI generated'
        }
      };

      let result: SearchResult | undefined;
      service.search('frontend', 'mexico').subscribe(r => result = r);

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(mockResponse);

      expect(result).toBeTruthy();
      expect(result!.profiles.length).toBe(1);
      expect(result!.profiles[0].nombre).toBe('John Doe');
      expect(result!.analysis).toBeTruthy();
      expect(result!.analysis!.perfilIdeal.titulo).toBe('Frontend Dev');
    });

    it('should return empty profiles when response has none', () => {
      const mockResponse: SearchResponse = {
        success: true,
        profiles: [],
        total: 0,
        analysis: null
      };

      let result: SearchResult | undefined;
      service.search('nonexistent', 'nowhere').subscribe(r => result = r);

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(mockResponse);

      expect(result).toBeTruthy();
      expect(result!.profiles).toEqual([]);
      expect(result!.analysis).toBeNull();
    });

    it('should handle response with missing profiles field', () => {
      let result: SearchResult | undefined;
      service.search('test', 'test').subscribe(r => result = r);

      const req = httpMock.expectOne(environment.API_URL);
      req.flush({ success: true, total: 0, analysis: null });

      expect(result).toBeTruthy();
      expect(result!.profiles).toEqual([]);
    });

    it('should handle 400 error with INVALID_BODY code', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(
        { code: 'INVALID_BODY', error: 'Invalid request body' },
        { status: 400, statusText: 'Bad Request' }
      );

      expect(error).toBeTruthy();
      expect(error.code).toBe('INVALID_BODY');
      expect(error.message).toBe('Invalid request body');
    });

    it('should handle 429 error (RATE_LIMIT)', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(null, { status: 429, statusText: 'Too Many Requests' });

      expect(error).toBeTruthy();
      expect(error.code).toBe('RATE_LIMIT');
      expect(error.message).toContain('Demasiadas');
    });

    it('should handle 504 error (TIMEOUT)', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(null, { status: 504, statusText: 'Gateway Timeout' });

      expect(error).toBeTruthy();
      expect(error.code).toBe('TIMEOUT');
      expect(error.message).toContain('tardó demasiado');
    });

    it('should handle 0 status (CONNECTION_ERROR)', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.error(new ProgressEvent('error'), { status: 0, statusText: '' });

      expect(error).toBeTruthy();
      expect(error.code).toBe('CONNECTION_ERROR');
      expect(error.message).toContain('No se pudo conectar');
    });

    it('should handle network error (ErrorEvent)', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.error(new ErrorEvent('Network error', { message: 'net::ERR_CONNECTION_REFUSED' }));

      expect(error).toBeTruthy();
      expect(error.message).toBeTruthy();
    });

    it('should handle unknown error codes', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(null, { status: 500, statusText: 'Internal Server Error' });

      expect(error).toBeTruthy();
      expect(error.code).toBe('UNKNOWN');
      expect(error.message).toContain('Error inesperado');
      expect(error.message).toContain('500');
    });

    it('should handle server error with code in body', () => {
      let error: any;
      service.search('test', 'test').subscribe({
        error: e => error = e
      });

      const req = httpMock.expectOne(environment.API_URL);
      req.flush(
        { code: 'SERPAPI_AUTH_ERROR', error: 'API key invalid' },
        { status: 403, statusText: 'Forbidden' }
      );

      expect(error).toBeTruthy();
      expect(error.code).toBe('SERPAPI_AUTH_ERROR');
      expect(error.message).toBe('API key invalid');
    });
  });
});
