import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { LinkedinService, CandidateProfile, Analysis, SearchResult, ErrorCode } from '../../../core/http/linkedin.service';
import { FooterComponent } from '../../../shared/ui/footer/footer.component';

type SearchState = 'idle' | 'loading' | 'success' | 'empty' | 'error';

@Component({
  selector: 'app-search-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FooterComponent],
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.css'
})
export class SearchFormComponent implements OnInit {
  searchForm!: FormGroup;
  state: SearchState = 'idle';
  lastSearch: { perfil: string, lugar: string } | null = null;

  // Happy path
  results: CandidateProfile[] = [];
  analysis: Analysis | null = null;

  // Bad path
  errorMessage: string | null = null;
  errorCode: ErrorCode | null = null;

  formSubmitted = false;

  constructor(
    private fb: FormBuilder,
    private linkedinService: LinkedinService
  ) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      perfil: ['', [Validators.required, Validators.maxLength(100), this.noWhitespaceValidator]],
      lugar: ['', [Validators.required, Validators.maxLength(100), this.noWhitespaceValidator]]
    });
  }

  private noWhitespaceValidator(control: any) {
    const isWhitespace = (control.value || '').trim().length === 0;
    return isWhitespace ? { 'whitespace': true } : null;
  }

  get isLoading(): boolean {
    return this.state === 'loading';
  }

  onSubmit(): void {
    this.formSubmitted = true;
    if (this.searchForm.invalid) return;

    const { perfil, lugar } = this.searchForm.value;
    this.lastSearch = { perfil, lugar };

    this.state = 'loading';
    this.errorMessage = null;
    this.errorCode = null;
    this.results = [];
    this.analysis = null;

    this.linkedinService.search(perfil, lugar).subscribe({
      next: (data: SearchResult) => {
        this.results = data.profiles;
        this.analysis = data.analysis;
        this.state = data.profiles.length > 0 ? 'success' : 'empty';

        this.searchForm.reset();
        this.formSubmitted = false;
        setTimeout(() => document.getElementById('perfil')?.focus(), 100);
      },
      error: (error: Error & { code?: ErrorCode }) => {
        this.errorMessage = error.message;
        this.errorCode = error.code || 'UNKNOWN';
        this.state = 'error';
      }
    });
  }

  get errorType(): 'warning' | 'danger' | 'info' {
    switch (this.errorCode) {
      case 'RATE_LIMIT':
      case 'SERPAPI_RATE_LIMIT':
      case 'TIMEOUT':
        return 'warning';
      case 'CONNECTION_ERROR':
      case 'INTERNAL_ERROR':
      case 'SERPAPI_AUTH_ERROR':
      case 'SERPAPI_ERROR':
        return 'danger';
      default:
        return 'info';
    }
  }

  get isRetryable(): boolean {
    return ['TIMEOUT', 'CONNECTION_ERROR', 'INTERNAL_ERROR', 'SERPAPI_ERROR'].includes(this.errorCode || '');
  }

  retry(): void {
    if (this.lastSearch) {
      this.state = 'loading';
      this.errorMessage = null;
      this.errorCode = null;
      this.results = [];
      this.analysis = null;

      this.linkedinService.search(this.lastSearch.perfil, this.lastSearch.lugar).subscribe({
        next: (data) => {
          this.results = data.profiles;
          this.analysis = data.analysis;
          this.state = data.profiles.length > 0 ? 'success' : 'empty';
          this.searchForm.reset();
          this.formSubmitted = false;
          setTimeout(() => document.getElementById('perfil')?.focus(), 100);
        },
        error: (error) => {
          this.errorMessage = error.message;
          this.errorCode = error.code || 'UNKNOWN';
          this.state = 'error';
        }
      });
    }
  }

  getScoreColor(score: number | null): string {
    if (score === null) return 'bg-gray-400';
    if (score >= 70) return 'bg-green-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-400';
  }

  getScoreLabel(score: number | null): string {
    if (score === null) return 'Sin datos';
    if (score >= 70) return 'Alto';
    if (score >= 40) return 'Medio';
    return 'Bajo';
  }
}
