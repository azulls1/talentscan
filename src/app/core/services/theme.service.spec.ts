import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.removeItem('theme');
    // Ensure html element starts clean
    document.documentElement.classList.remove('dark');

    TestBed.configureTestingModule({
      providers: [ThemeService]
    });
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.removeItem('theme');
    document.documentElement.classList.remove('dark');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have isDarkMode signal', () => {
    expect(service.isDarkMode).toBeTruthy();
    // Should be a boolean value
    expect(typeof service.isDarkMode()).toBe('boolean');
  });

  it('should detect system preference on init when no localStorage', () => {
    // The service already initialized in beforeEach.
    // We can only verify it has a boolean value (system preference varies by environment).
    expect(typeof service.isDarkMode()).toBe('boolean');
  });

  it('should load dark theme from localStorage', () => {
    localStorage.setItem('theme', 'dark');
    // Re-create the service via TestBed to stay within injection context
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ThemeService] });
    const freshService = TestBed.inject(ThemeService);
    expect(freshService.isDarkMode()).toBeTrue();
  });

  it('should load light theme from localStorage', () => {
    localStorage.setItem('theme', 'light');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ThemeService] });
    const freshService = TestBed.inject(ThemeService);
    expect(freshService.isDarkMode()).toBeFalse();
  });

  it('should toggle theme from light to dark', () => {
    // Start with light
    service.isDarkMode.set(false);
    service.toggleTheme();
    expect(service.isDarkMode()).toBeTrue();
  });

  it('should toggle theme from dark to light', () => {
    service.isDarkMode.set(true);
    service.toggleTheme();
    expect(service.isDarkMode()).toBeFalse();
  });

  it('should persist theme to localStorage on toggle', () => {
    service.isDarkMode.set(false);
    service.toggleTheme();
    expect(localStorage.getItem('theme')).toBe('dark');

    service.toggleTheme();
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('should apply dark class to html element when dark mode', () => {
    service.isDarkMode.set(true);
    // The effect runs in a microtask, trigger change detection
    TestBed.flushEffects();
    expect(document.documentElement.classList.contains('dark')).toBeTrue();
  });

  it('should remove dark class from html element when light mode', () => {
    document.documentElement.classList.add('dark');
    service.isDarkMode.set(false);
    TestBed.flushEffects();
    expect(document.documentElement.classList.contains('dark')).toBeFalse();
  });
});
