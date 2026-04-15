import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { SearchFormComponent } from './search-form.component';
import { LinkedinService, SearchResult } from '../../../core/http/linkedin.service';
import { FooterComponent } from '../../../shared/ui/footer/footer.component';

describe('SearchFormComponent', () => {
  let component: SearchFormComponent;
  let fixture: ComponentFixture<SearchFormComponent>;
  let mockLinkedinService: jasmine.SpyObj<LinkedinService>;

  const mockSearchResult: SearchResult = {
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
    analysis: {
      perfilIdeal: {
        titulo: 'Frontend Dev',
        experiencia: '3 years',
        habilidades: ['Angular'],
        herramientas: ['VS Code'],
        descripcion: 'Senior dev'
      },
      disclaimer: 'AI generated'
    }
  };

  const emptySearchResult: SearchResult = {
    profiles: [],
    analysis: null
  };

  beforeEach(async () => {
    mockLinkedinService = jasmine.createSpyObj('LinkedinService', ['search']);

    await TestBed.configureTestingModule({
      imports: [SearchFormComponent, ReactiveFormsModule, FooterComponent],
      providers: [
        { provide: LinkedinService, useValue: mockLinkedinService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.searchForm.get('perfil')?.value).toBe('');
    expect(component.searchForm.get('lugar')?.value).toBe('');
  });

  it('should mark form as invalid when fields are empty', () => {
    expect(component.searchForm.valid).toBeFalse();
  });

  it('should mark form as invalid when only whitespace', () => {
    component.searchForm.setValue({ perfil: '   ', lugar: '   ' });
    expect(component.searchForm.valid).toBeFalse();
    expect(component.searchForm.get('perfil')?.errors).toBeTruthy();
    expect(component.searchForm.get('lugar')?.errors).toBeTruthy();
  });

  it('should validate maxLength(100)', () => {
    const longString = 'a'.repeat(101);
    component.searchForm.setValue({ perfil: longString, lugar: 'Mexico' });
    expect(component.searchForm.get('perfil')?.errors?.['maxlength']).toBeTruthy();
  });

  it('should mark form as valid with valid inputs', () => {
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    expect(component.searchForm.valid).toBeTrue();
  });

  it('should not submit when form is invalid', () => {
    component.onSubmit();
    expect(mockLinkedinService.search).not.toHaveBeenCalled();
  });

  it('should set formSubmitted to true on submit', () => {
    expect(component.formSubmitted).toBeFalse();
    component.onSubmit();
    expect(component.formSubmitted).toBeTrue();
  });

  it('should call linkedinService.search on valid submit', () => {
    mockLinkedinService.search.and.returnValue(of(mockSearchResult));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();
    expect(mockLinkedinService.search).toHaveBeenCalledWith('Developer', 'Mexico');
  });

  it('should set state to loading during search', () => {
    mockLinkedinService.search.and.returnValue(of(mockSearchResult));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    // Before subscribe resolves, state should be loading
    // Since we use synchronous of(), check that it was set
    component.state = 'idle';
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });

    // We need to verify loading state is set before the observable resolves
    let stateWhenCalled: string | undefined;
    mockLinkedinService.search.and.callFake(() => {
      stateWhenCalled = component.state;
      return of(mockSearchResult);
    });

    component.onSubmit();
    expect(stateWhenCalled).toBe('loading');
  });

  it('should set state to success with results', () => {
    mockLinkedinService.search.and.returnValue(of(mockSearchResult));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();

    expect(component.state).toBe('success');
    expect(component.results.length).toBe(1);
    expect(component.analysis).toBeTruthy();
  });

  it('should set state to empty when no results', () => {
    mockLinkedinService.search.and.returnValue(of(emptySearchResult));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();

    expect(component.state).toBe('empty');
    expect(component.results.length).toBe(0);
  });

  it('should set state to error on service error', () => {
    const error = new Error('Server error');
    (error as any).code = 'INTERNAL_ERROR';
    mockLinkedinService.search.and.returnValue(throwError(() => error));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();

    expect(component.state).toBe('error');
    expect(component.errorMessage).toBe('Server error');
    expect(component.errorCode).toBe('INTERNAL_ERROR');
  });

  it('should set errorCode to UNKNOWN when error has no code', () => {
    const error = new Error('Some error');
    mockLinkedinService.search.and.returnValue(throwError(() => error));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();

    expect(component.errorCode).toBe('UNKNOWN');
  });

  it('should store lastSearch values on submit', () => {
    mockLinkedinService.search.and.returnValue(of(mockSearchResult));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();

    expect(component.lastSearch).toEqual({ perfil: 'Developer', lugar: 'Mexico' });
  });

  it('should retry using lastSearch values', () => {
    mockLinkedinService.search.and.returnValue(of(mockSearchResult));
    component.lastSearch = { perfil: 'Developer', lugar: 'Mexico' };
    component.retry();

    expect(mockLinkedinService.search).toHaveBeenCalledWith('Developer', 'Mexico');
    expect(component.state).toBe('success');
  });

  it('should not retry when lastSearch is null', () => {
    component.lastSearch = null;
    component.retry();
    expect(mockLinkedinService.search).not.toHaveBeenCalled();
  });

  it('should reset form and formSubmitted after successful search', () => {
    mockLinkedinService.search.and.returnValue(of(mockSearchResult));
    component.searchForm.setValue({ perfil: 'Developer', lugar: 'Mexico' });
    component.onSubmit();

    expect(component.formSubmitted).toBeFalse();
  });

  describe('getScoreColor()', () => {
    it('should return bg-green-500 for score >= 70', () => {
      expect(component.getScoreColor(70)).toBe('bg-green-500');
      expect(component.getScoreColor(100)).toBe('bg-green-500');
    });

    it('should return bg-yellow-500 for score >= 40 and < 70', () => {
      expect(component.getScoreColor(40)).toBe('bg-yellow-500');
      expect(component.getScoreColor(69)).toBe('bg-yellow-500');
    });

    it('should return bg-red-400 for score < 40', () => {
      expect(component.getScoreColor(0)).toBe('bg-red-400');
      expect(component.getScoreColor(39)).toBe('bg-red-400');
    });

    it('should return bg-gray-400 for null score', () => {
      expect(component.getScoreColor(null)).toBe('bg-gray-400');
    });
  });

  describe('getScoreLabel()', () => {
    it('should return Alto for score >= 70', () => {
      expect(component.getScoreLabel(70)).toBe('Alto');
      expect(component.getScoreLabel(100)).toBe('Alto');
    });

    it('should return Medio for score >= 40 and < 70', () => {
      expect(component.getScoreLabel(40)).toBe('Medio');
      expect(component.getScoreLabel(69)).toBe('Medio');
    });

    it('should return Bajo for score < 40', () => {
      expect(component.getScoreLabel(0)).toBe('Bajo');
      expect(component.getScoreLabel(39)).toBe('Bajo');
    });

    it('should return Sin datos for null score', () => {
      expect(component.getScoreLabel(null)).toBe('Sin datos');
    });
  });

  describe('errorType', () => {
    it('should return warning for RATE_LIMIT', () => {
      component.errorCode = 'RATE_LIMIT';
      expect(component.errorType).toBe('warning');
    });

    it('should return warning for SERPAPI_RATE_LIMIT', () => {
      component.errorCode = 'SERPAPI_RATE_LIMIT';
      expect(component.errorType).toBe('warning');
    });

    it('should return warning for TIMEOUT', () => {
      component.errorCode = 'TIMEOUT';
      expect(component.errorType).toBe('warning');
    });

    it('should return danger for CONNECTION_ERROR', () => {
      component.errorCode = 'CONNECTION_ERROR';
      expect(component.errorType).toBe('danger');
    });

    it('should return danger for INTERNAL_ERROR', () => {
      component.errorCode = 'INTERNAL_ERROR';
      expect(component.errorType).toBe('danger');
    });

    it('should return danger for SERPAPI_AUTH_ERROR', () => {
      component.errorCode = 'SERPAPI_AUTH_ERROR';
      expect(component.errorType).toBe('danger');
    });

    it('should return danger for SERPAPI_ERROR', () => {
      component.errorCode = 'SERPAPI_ERROR';
      expect(component.errorType).toBe('danger');
    });

    it('should return info for UNKNOWN', () => {
      component.errorCode = 'UNKNOWN';
      expect(component.errorType).toBe('info');
    });

    it('should return info for INVALID_BODY', () => {
      component.errorCode = 'INVALID_BODY';
      expect(component.errorType).toBe('info');
    });
  });

  describe('isRetryable', () => {
    it('should return true for TIMEOUT', () => {
      component.errorCode = 'TIMEOUT';
      expect(component.isRetryable).toBeTrue();
    });

    it('should return true for CONNECTION_ERROR', () => {
      component.errorCode = 'CONNECTION_ERROR';
      expect(component.isRetryable).toBeTrue();
    });

    it('should return true for INTERNAL_ERROR', () => {
      component.errorCode = 'INTERNAL_ERROR';
      expect(component.isRetryable).toBeTrue();
    });

    it('should return true for SERPAPI_ERROR', () => {
      component.errorCode = 'SERPAPI_ERROR';
      expect(component.isRetryable).toBeTrue();
    });

    it('should return false for RATE_LIMIT', () => {
      component.errorCode = 'RATE_LIMIT';
      expect(component.isRetryable).toBeFalse();
    });

    it('should return false for INVALID_BODY', () => {
      component.errorCode = 'INVALID_BODY';
      expect(component.isRetryable).toBeFalse();
    });

    it('should return false for UNKNOWN', () => {
      component.errorCode = 'UNKNOWN';
      expect(component.isRetryable).toBeFalse();
    });

    it('should return false for null errorCode', () => {
      component.errorCode = null;
      expect(component.isRetryable).toBeFalse();
    });
  });

  describe('isLoading', () => {
    it('should return true when state is loading', () => {
      component.state = 'loading';
      expect(component.isLoading).toBeTrue();
    });

    it('should return false when state is not loading', () => {
      component.state = 'idle';
      expect(component.isLoading).toBeFalse();
    });
  });
});
