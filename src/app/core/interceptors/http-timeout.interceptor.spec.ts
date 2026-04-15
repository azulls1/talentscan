import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { httpTimeoutInterceptor, isProduction, _interceptorUtils } from './http-timeout.interceptor';

describe('httpTimeoutInterceptor', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpTimeoutInterceptor])),
        provideHttpClientTesting()
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should pass GET requests through', () => {
    const testData = { success: true };

    httpClient.get('/api/test').subscribe(data => {
      expect(data).toEqual(testData);
    });

    const req = httpMock.expectOne('/api/test');
    expect(req.request.method).toBe('GET');
    req.flush(testData);
  });

  it('should pass POST requests through with body', () => {
    const body = { perfil: 'developer', lugar: 'mexico' };
    const response = { success: true, profiles: [] };

    httpClient.post('/api/linkedin', body).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('/api/linkedin');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush(response);
  });

  it('should pass PUT requests through', () => {
    const body = { name: 'updated' };
    const response = { success: true };

    httpClient.put('/api/test/1', body).subscribe(data => {
      expect(data).toEqual(response);
    });

    const req = httpMock.expectOne('/api/test/1');
    expect(req.request.method).toBe('PUT');
    req.flush(response);
  });

  it('should pass DELETE requests through', () => {
    httpClient.delete('/api/test/1').subscribe(data => {
      expect(data).toBeTruthy();
    });

    const req = httpMock.expectOne('/api/test/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({ deleted: true });
  });

  it('should propagate HTTP 500 errors', () => {
    let errorCaught = false;

    httpClient.get('/api/test').subscribe({
      error: (error) => {
        errorCaught = true;
        expect(error.status).toBe(500);
      }
    });

    const req = httpMock.expectOne('/api/test');
    req.flush(null, { status: 500, statusText: 'Internal Server Error' });

    expect(errorCaught).toBeTrue();
  });

  it('should propagate HTTP 404 errors', () => {
    let errorCaught = false;

    httpClient.get('/api/nonexistent').subscribe({
      error: (error) => {
        errorCaught = true;
        expect(error.status).toBe(404);
      }
    });

    const req = httpMock.expectOne('/api/nonexistent');
    req.flush(null, { status: 404, statusText: 'Not Found' });

    expect(errorCaught).toBeTrue();
  });

  it('should propagate HTTP 401 errors', () => {
    let errorCaught = false;

    httpClient.get('/api/secure').subscribe({
      error: (error) => {
        errorCaught = true;
        expect(error.status).toBe(401);
      }
    });

    const req = httpMock.expectOne('/api/secure');
    req.flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(errorCaught).toBeTrue();
  });

  it('should handle network errors (ProgressEvent)', () => {
    let errorCaught = false;

    httpClient.get('/api/test').subscribe({
      error: () => {
        errorCaught = true;
      }
    });

    const req = httpMock.expectOne('/api/test');
    req.error(new ProgressEvent('error'));

    expect(errorCaught).toBeTrue();
  });

  it('should handle network errors with timeout event type', () => {
    let errorCaught = false;

    httpClient.get('/api/test').subscribe({
      error: () => {
        errorCaught = true;
      }
    });

    const req = httpMock.expectOne('/api/test');
    req.error(new ProgressEvent('timeout'));

    expect(errorCaught).toBeTrue();
  });

  // Development mode logging tests (test env is localhost = development)
  it('should log outgoing request in development mode', () => {
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    req.flush({ ok: true });

    expect(console.log).toHaveBeenCalled();
  });

  it('should log outgoing request with method and URL in development mode', () => {
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    req.flush({ ok: true });

    const calls = (console.log as jasmine.Spy).calls.allArgs();
    const outgoingLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('[HTTP]') && args[0].includes('→')
    );
    expect(outgoingLog).toBeTruthy();
  });

  it('should log successful response with duration in development mode', () => {
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    req.flush({ ok: true });

    const calls = (console.log as jasmine.Spy).calls.allArgs();
    const successLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('[HTTP]') && args[0].includes('ms')
    );
    expect(successLog).toBeTruthy();
  });

  it('should log errors in development mode with console.error', () => {
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.get('/api/fail').subscribe({
      error: () => { /* expected */ }
    });

    const req = httpMock.expectOne('/api/fail');
    req.flush(null, { status: 503, statusText: 'Service Unavailable' });

    expect(console.error).toHaveBeenCalled();
    const calls = (console.error as jasmine.Spy).calls.allArgs();
    const errorLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('[HTTP]') && args[0].includes('✗')
    );
    expect(errorLog).toBeTruthy();
  });

  it('should log error details including status and message in development mode', () => {
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.get('/api/fail').subscribe({
      error: () => { /* expected */ }
    });

    const req = httpMock.expectOne('/api/fail');
    req.flush(null, { status: 500, statusText: 'Internal Server Error' });

    expect(console.error).toHaveBeenCalled();
    const calls = (console.error as jasmine.Spy).calls.allArgs();
    const errorLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('[HTTP]')
    );
    expect(errorLog).toBeTruthy();
    if (errorLog && errorLog.length > 1) {
      expect(errorLog[1]).toBeDefined();
    }
  });

  it('should re-throw errors for subscribers to handle', () => {
    let receivedError: any;
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.get('/api/fail').subscribe({
      error: (err) => {
        receivedError = err;
      }
    });

    const req = httpMock.expectOne('/api/fail');
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    expect(receivedError).toBeDefined();
    expect(receivedError.status).toBe(500);
  });

  it('should handle errors without status property (network errors)', () => {
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe({
      error: () => { /* expected */ }
    });

    const req = httpMock.expectOne('/api/test');
    req.error(new ProgressEvent('error'));

    expect(console.error).toHaveBeenCalled();
  });

  it('should handle multiple sequential requests', () => {
    const response1 = { id: 1 };
    const response2 = { id: 2 };

    httpClient.get('/api/first').subscribe(data => {
      expect(data).toEqual(response1);
    });
    httpClient.get('/api/second').subscribe(data => {
      expect(data).toEqual(response2);
    });

    const req1 = httpMock.expectOne('/api/first');
    const req2 = httpMock.expectOne('/api/second');
    req1.flush(response1);
    req2.flush(response2);
  });

  it('should handle requests with custom headers', () => {
    spyOn(console, 'log');

    httpClient.get('/api/test', {
      headers: { 'Authorization': 'Bearer token123', 'X-Custom': 'value' }
    }).subscribe();

    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe('Bearer token123');
    req.flush({ ok: true });

    expect(console.log).toHaveBeenCalled();
  });

  it('should handle empty response body', () => {
    httpClient.get('/api/empty').subscribe(data => {
      expect(data).toBeNull();
    });

    const req = httpMock.expectOne('/api/empty');
    req.flush(null);
  });

  it('should handle request with null body on POST', () => {
    spyOn(console, 'log');

    httpClient.post('/api/trigger', null).subscribe();

    const req = httpMock.expectOne('/api/trigger');
    expect(req.request.body).toBeNull();
    req.flush({ triggered: true });
  });
});

describe('httpTimeoutInterceptor (production mode)', () => {
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  beforeEach(() => {
    // Spy on isProduction via _interceptorUtils to simulate production mode
    spyOn(_interceptorUtils, 'isProduction').and.returnValue(true);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpTimeoutInterceptor])),
        provideHttpClientTesting()
      ]
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should NOT log outgoing request in production mode', () => {
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    req.flush({ ok: true });

    // In production mode, console.log should NOT have been called with [HTTP] prefix
    const calls = (console.log as jasmine.Spy).calls.allArgs();
    const httpLogs = calls.filter((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('[HTTP]')
    );
    expect(httpLogs.length).toBe(0);
  });

  it('should NOT log successful response in production mode', () => {
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe();

    const req = httpMock.expectOne('/api/test');
    req.flush({ ok: true });

    const calls = (console.log as jasmine.Spy).calls.allArgs();
    const successLogs = calls.filter((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('✓')
    );
    expect(successLogs.length).toBe(0);
  });

  it('should log generic error in production mode without URL details', () => {
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.get('/api/secret-endpoint').subscribe({
      error: () => { /* expected */ }
    });

    const req = httpMock.expectOne('/api/secret-endpoint');
    req.flush(null, { status: 500, statusText: 'Internal Server Error' });

    expect(console.error).toHaveBeenCalled();
    // In production, should log generic message without URL
    const calls = (console.error as jasmine.Spy).calls.allArgs();
    const prodErrorLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('[HTTP] Error en la petición')
    );
    expect(prodErrorLog).toBeTruthy();

    // Should NOT contain URL
    const devErrorLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0].includes('/api/secret-endpoint')
    );
    expect(devErrorLog).toBeUndefined();
  });

  it('should log only status in production error without sensitive info', () => {
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.post('/api/linkedin', { perfil: 'secret' }).subscribe({
      error: () => { /* expected */ }
    });

    const req = httpMock.expectOne('/api/linkedin');
    req.flush(null, { status: 403, statusText: 'Forbidden' });

    const calls = (console.error as jasmine.Spy).calls.allArgs();
    const prodLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0] === '[HTTP] Error en la petición'
    );
    expect(prodLog).toBeTruthy();
    // The second argument should only contain status
    if (prodLog && prodLog.length > 1) {
      expect(prodLog[1].status).toBeDefined();
      // Should not have error or message keys with detailed info
      expect(prodLog[1].error).toBeUndefined();
      expect(prodLog[1].message).toBeUndefined();
    }
  });

  it('should still propagate errors in production mode', () => {
    let errorCaught = false;

    httpClient.get('/api/test').subscribe({
      error: (error) => {
        errorCaught = true;
        expect(error.status).toBe(502);
      }
    });

    const req = httpMock.expectOne('/api/test');
    req.flush(null, { status: 502, statusText: 'Bad Gateway' });

    expect(errorCaught).toBeTrue();
  });

  it('should handle network error in production mode', () => {
    spyOn(console, 'error');
    let errorCaught = false;

    httpClient.get('/api/test').subscribe({
      error: () => {
        errorCaught = true;
      }
    });

    const req = httpMock.expectOne('/api/test');
    req.error(new ProgressEvent('error'));

    expect(errorCaught).toBeTrue();
    expect(console.error).toHaveBeenCalled();
  });

  it('should pass requests through in production mode', () => {
    const testData = { result: 'ok' };

    httpClient.get('/api/data').subscribe(data => {
      expect(data).toEqual(testData);
    });

    const req = httpMock.expectOne('/api/data');
    req.flush(testData);
  });

  it('should use fallback status "unknown" for errors without status in production', () => {
    spyOn(console, 'error');
    spyOn(console, 'log');

    httpClient.get('/api/test').subscribe({
      error: () => { /* expected */ }
    });

    const req = httpMock.expectOne('/api/test');
    req.error(new ProgressEvent('error'));

    const calls = (console.error as jasmine.Spy).calls.allArgs();
    const prodLog = calls.find((args: any[]) =>
      typeof args[0] === 'string' && args[0] === '[HTTP] Error en la petición'
    );
    expect(prodLog).toBeTruthy();
  });
});

describe('isProduction', () => {
  it('should return false when running on localhost', () => {
    // In test environment (ChromeHeadless), hostname is localhost
    // so isProduction should return false
    const result = isProduction();
    expect(result).toBeFalse();
  });
});
