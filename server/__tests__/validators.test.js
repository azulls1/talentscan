import { validateInput, sanitize } from '../src/validators/input.js';

describe('validateInput', () => {
  test('accepts valid input', () => {
    const result = validateInput({ perfil: 'Developer', lugar: 'Madrid' });
    expect(result).toEqual({ valid: true });
  });

  test('rejects null body', () => {
    const result = validateInput(null);
    expect(result.valid).toBe(false);
    expect(result.code).toBe('INVALID_BODY');
  });

  test('rejects missing perfil', () => {
    const result = validateInput({ lugar: 'Madrid' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('MISSING_PERFIL');
  });

  test('rejects missing lugar', () => {
    const result = validateInput({ perfil: 'Developer' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('MISSING_LUGAR');
  });

  test('rejects empty string perfil', () => {
    const result = validateInput({ perfil: '   ', lugar: 'Madrid' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('MISSING_PERFIL');
  });

  test('rejects input too long', () => {
    const long = 'a'.repeat(101);
    const result = validateInput({ perfil: long, lugar: 'Madrid' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('INPUT_TOO_LONG');
  });

  test('rejects XSS in perfil', () => {
    const result = validateInput({ perfil: '<script>alert(1)</script>', lugar: 'Madrid' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('DANGEROUS_INPUT');
  });

  test('rejects XSS in lugar', () => {
    const result = validateInput({ perfil: 'Developer', lugar: 'javascript:void(0)' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('DANGEROUS_INPUT');
  });

  test('rejects onclick handler in input', () => {
    const result = validateInput({ perfil: 'onclick=alert(1)', lugar: 'Madrid' });
    expect(result.valid).toBe(false);
    expect(result.code).toBe('DANGEROUS_INPUT');
  });
});

describe('sanitize', () => {
  test('trims whitespace', () => {
    expect(sanitize('  hello  ')).toBe('hello');
  });

  test('removes angle brackets', () => {
    expect(sanitize('a<b>c')).toBe('abc');
  });

  test('truncates to 100 chars', () => {
    const long = 'a'.repeat(150);
    expect(sanitize(long).length).toBe(100);
  });
});
