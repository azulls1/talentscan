import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThemeToggleComponent } from './theme-toggle.component';
import { ThemeService } from '../../../core/services/theme.service';
import { signal } from '@angular/core';

describe('ThemeToggleComponent', () => {
  let component: ThemeToggleComponent;
  let fixture: ComponentFixture<ThemeToggleComponent>;
  let mockThemeService: jasmine.SpyObj<ThemeService> & { isDarkMode: ReturnType<typeof signal<boolean>> };

  beforeEach(async () => {
    const isDarkModeSignal = signal(false);
    mockThemeService = {
      ...jasmine.createSpyObj('ThemeService', ['toggleTheme']),
      isDarkMode: isDarkModeSignal
    } as any;

    await TestBed.configureTestingModule({
      imports: [ThemeToggleComponent],
      providers: [
        { provide: ThemeService, useValue: mockThemeService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeToggleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should inject ThemeService', () => {
    expect(component.themeService).toBeTruthy();
  });

  it('should call toggleTheme on onToggle()', () => {
    component.onToggle();
    expect(mockThemeService.toggleTheme).toHaveBeenCalled();
  });

  it('should call toggleTheme when button is clicked', () => {
    const button = fixture.nativeElement.querySelector('button');
    expect(button).toBeTruthy();
    button.click();
    expect(mockThemeService.toggleTheme).toHaveBeenCalled();
  });

  it('should display correct aria-label for light mode', () => {
    mockThemeService.isDarkMode.set(false);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Cambiar a modo oscuro');
  });

  it('should display correct aria-label for dark mode', () => {
    mockThemeService.isDarkMode.set(true);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Cambiar a modo claro');
  });
});
