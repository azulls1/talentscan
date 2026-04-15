import { jest } from '@jest/globals';

// Mock modules before importing
const mockSearchSerpAPI = jest.fn();
const mockGenerateIdealProfile = jest.fn();
const mockCompareCandidate = jest.fn();

jest.unstable_mockModule('../../src/services/serpapi.js', () => ({
  searchSerpAPI: mockSearchSerpAPI,
}));

jest.unstable_mockModule('../../src/services/openai.js', () => ({
  generateIdealProfile: mockGenerateIdealProfile,
  compareCandidate: mockCompareCandidate,
  setClient: jest.fn(),
}));

const { executeSearch } = await import('../../src/services/search.js');

describe('executeSearch', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns combined results with scores', async () => {
    const candidates = [
      { nombre: 'Alice', url: 'https://linkedin.com/in/alice', snippet: 'Dev at Google' },
      { nombre: 'Bob', url: 'https://linkedin.com/in/bob', snippet: 'Dev at Meta' },
    ];

    const perfilIdeal = {
      titulo: 'Senior Developer',
      experiencia: '5-8 years',
      habilidades: ['JavaScript', 'React'],
      herramientas: ['VS Code'],
      descripcion: 'Full-stack developer',
    };

    const comparisons = [
      { i: 0, s: 70, c: ['JavaScript'], nc: ['React'], r: 'Good fit' },
      { i: 1, s: 60, c: ['Meta experience'], nc: ['Frontend'], r: 'Decent fit' },
    ];

    mockSearchSerpAPI.mockResolvedValue(candidates);
    mockGenerateIdealProfile.mockResolvedValue(perfilIdeal);
    mockCompareCandidate.mockResolvedValue(comparisons);

    const result = await executeSearch('Developer', 'Madrid', 'req-123');

    expect(result.success).toBe(true);
    expect(result.profiles).toHaveLength(2);
    expect(result.profiles[0].score).toBe(70); // sorted by score desc
    expect(result.profiles[1].score).toBe(60);
    expect(result.analysis.perfilIdeal).toEqual(perfilIdeal);
    expect(mockSearchSerpAPI).toHaveBeenCalledWith('Developer', 'Madrid', expect.any(AbortSignal));
    expect(mockGenerateIdealProfile).toHaveBeenCalledWith('Developer');
  });

  test('returns profiles without scores when ideal profile fails', async () => {
    const candidates = [
      { nombre: 'Alice', url: 'https://linkedin.com/in/alice', snippet: 'Dev' },
    ];

    mockSearchSerpAPI.mockResolvedValue(candidates);
    mockGenerateIdealProfile.mockRejectedValue(new Error('OpenAI down'));

    const result = await executeSearch('Developer', 'Madrid', 'req-456');

    expect(result.success).toBe(true);
    expect(result.profiles).toHaveLength(1);
    expect(result.profiles[0].score).toBeNull();
    expect(result.analysis).toBeNull();
  });

  test('returns empty result when no candidates found', async () => {
    mockSearchSerpAPI.mockResolvedValue([]);
    mockGenerateIdealProfile.mockResolvedValue({ titulo: 'Dev', habilidades: [] });

    const result = await executeSearch('Unicorn', 'Nowhere', 'req-789');

    expect(result.success).toBe(true);
    expect(result.profiles).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  test('returns profiles without scores when comparison fails', async () => {
    const candidates = [
      { nombre: 'Alice', url: 'https://linkedin.com/in/alice', snippet: 'Dev' },
    ];

    const perfilIdeal = {
      titulo: 'Developer',
      habilidades: ['JS'],
      herramientas: [],
      experiencia: '3y',
      descripcion: 'dev',
    };

    mockSearchSerpAPI.mockResolvedValue(candidates);
    mockGenerateIdealProfile.mockResolvedValue(perfilIdeal);
    mockCompareCandidate.mockRejectedValue(new Error('comparison failed'));

    const result = await executeSearch('Developer', 'Madrid', 'req-101');

    expect(result.success).toBe(true);
    expect(result.profiles[0].score).toBeNull();
    expect(result.analysis.perfilIdeal).toEqual(perfilIdeal);
  });

  test('handles ideal profile failure with non-Error object (String(err) fallback)', async () => {
    const candidates = [
      { nombre: 'Alice', url: 'https://linkedin.com/in/alice', snippet: 'Dev' },
    ];

    mockSearchSerpAPI.mockResolvedValue(candidates);
    // Reject with a non-Error (no .message property) to hit String(err) branch
    mockGenerateIdealProfile.mockRejectedValue('string error');

    const result = await executeSearch('Developer', 'Madrid', 'req-string-err');

    expect(result.success).toBe(true);
    expect(result.profiles).toHaveLength(1);
    expect(result.profiles[0].score).toBeNull();
    expect(result.analysis).toBeNull();
  });

  test('returns null analysis when no candidates and no ideal profile', async () => {
    mockSearchSerpAPI.mockResolvedValue([]);
    mockGenerateIdealProfile.mockRejectedValue(new Error('fail'));

    const result = await executeSearch('Unicorn', 'Nowhere', 'req-no-analysis');

    expect(result.success).toBe(true);
    expect(result.profiles).toHaveLength(0);
    expect(result.total).toBe(0);
    expect(result.analysis).toBeNull();
  });

  test('handles comparison failure with non-Error object (String(e) fallback)', async () => {
    const candidates = [
      { nombre: 'Alice', url: 'https://linkedin.com/in/alice', snippet: 'Dev' },
    ];

    const perfilIdeal = { titulo: 'Dev', habilidades: [], herramientas: [], experiencia: '', descripcion: '' };

    mockSearchSerpAPI.mockResolvedValue(candidates);
    mockGenerateIdealProfile.mockResolvedValue(perfilIdeal);
    // Reject with a non-Error to hit String(e) branch on line 55
    mockCompareCandidate.mockRejectedValue('non-error comparison failure');

    const result = await executeSearch('Developer', 'Madrid', 'req-non-error-comp');

    expect(result.success).toBe(true);
    expect(result.profiles[0].score).toBeNull();
  });

  test('sorts profiles with mixed null and numeric scores correctly', async () => {
    const candidates = [
      { nombre: 'Alice', url: 'https://linkedin.com/in/alice', snippet: 'Dev' },
      { nombre: 'Bob', url: 'https://linkedin.com/in/bob', snippet: 'Dev' },
      { nombre: 'Carol', url: 'https://linkedin.com/in/carol', snippet: 'Dev' },
    ];

    const perfilIdeal = { titulo: 'Dev', habilidades: [], herramientas: [], experiencia: '', descripcion: '' };

    // Only provide comparison for index 1 (Bob) -- Alice and Carol get null scores
    const comparisons = [
      { i: 1, s: 80, c: ['JS'], nc: [], r: 'Great' },
    ];

    mockSearchSerpAPI.mockResolvedValue(candidates);
    mockGenerateIdealProfile.mockResolvedValue(perfilIdeal);
    mockCompareCandidate.mockResolvedValue(comparisons);

    const result = await executeSearch('Developer', 'Madrid', 'req-sort');

    expect(result.profiles[0].nombre).toBe('Bob');
    expect(result.profiles[0].score).toBe(80);
    // The other two should have null scores and be sorted after Bob
    expect(result.profiles[1].score).toBeNull();
    expect(result.profiles[2].score).toBeNull();
  });
});
