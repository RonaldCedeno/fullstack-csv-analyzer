import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCsvResults } from '@/hooks/useCsvResults';
import { useGetCsvResultsQuery } from '@/api/csvApi';

// Mock the API hook
vi.mock('@/api/csvApi', () => ({
  useGetCsvResultsQuery: vi.fn(),
}));

const mockUseGetCsvResultsQuery = vi.mocked(useGetCsvResultsQuery);

// This hook manages CSV results, filters, and calculates AGGREGATE STATISTICS.
// Critical tests:
// - Stats calculation (total quotes, total price, average price)
// - Filter management (search, pagination)
// - Business logic around how stats are computed
describe('useCsvResults Hook - Business Logic', () => {
  const mockApiData = {
    results: [
      {
        id: 1,
        stock_code: 'ABC123',
        quotes_found: 2,
        total_price: '150.00',
        avg_price: '75.00',
        file_uploaded: 'test.csv',
        created_at: '2024-01-01T00:00:00Z',
      },
      {
        id: 2,
        stock_code: 'XYZ789',
        quotes_found: 3,
        total_price: '300.00',
        avg_price: '100.00',
        file_uploaded: 'test.csv',
        created_at: '2024-01-01T00:00:00Z',
      },
      {
        id: 3,
        stock_code: 'DEF456',
        quotes_found: 1,
        total_price: '50.00',
        avg_price: '50.00',
        file_uploaded: 'test2.csv',
        created_at: '2024-01-02T00:00:00Z',
      },
    ],
    count: 3,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Stats Calculation', () => {
    it('should calculate total quotes correctly', () => {
      mockUseGetCsvResultsQuery.mockReturnValue({
        data: mockApiData,
        isLoading: false,
        isFetching: false,
        error: null,
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGetCsvResultsQuery>);

      const { result } = renderHook(() => useCsvResults());

      expect(result.current.stats.totalQuotes).toBe(6); // Sum of all quotes_found: 2 + 3 + 1
    });

    it('should calculate total price correctly', () => {
      mockUseGetCsvResultsQuery.mockReturnValue({
        data: mockApiData,
        isLoading: false,
        isFetching: false,
        error: null,
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGetCsvResultsQuery>);

      const { result } = renderHook(() => useCsvResults());

      expect(result.current.stats.totalPrice).toBe(500); // Sum: 150 + 300 + 50
    });

    it('should calculate average price correctly', () => {
      mockUseGetCsvResultsQuery.mockReturnValue({
        data: mockApiData,
        isLoading: false,
        isFetching: false,
        error: null,
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGetCsvResultsQuery>);

      const { result } = renderHook(() => useCsvResults());

      expect(result.current.stats.avgPrice).toBeCloseTo(166.67); // 500 / 3 ≈ 166.67
    });

    it('should calculate unique files processed', () => {
      mockUseGetCsvResultsQuery.mockReturnValue({
        data: mockApiData,
        isLoading: false,
        isFetching: false,
        error: null,
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGetCsvResultsQuery>);

      const { result } = renderHook(() => useCsvResults());

      expect(result.current.stats.filesProcessed).toBe(2); // test.csv, test2.csv
    });
  });

  describe('Filter Management', () => {
    it('should update search filter and reset to page 1', () => {
      mockUseGetCsvResultsQuery.mockReturnValue({
        data: mockApiData,
        isLoading: false,
        isFetching: false,
        error: null,
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGetCsvResultsQuery>);

      const { result } = renderHook(() => useCsvResults());
      
      act(() => {
        result.current.updateFilters({ search: 'ABC' });
      });

      expect(result.current.filters.search).toBe('ABC');
      expect(result.current.filters.page).toBe(1);
    });

    it('should update page without resetting search', () => {
      mockUseGetCsvResultsQuery.mockReturnValue({
        data: mockApiData,
        isLoading: false,
        isFetching: false,
        error: null,
        refetch: vi.fn(),
      } as unknown as ReturnType<typeof useGetCsvResultsQuery>);

      const { result } = renderHook(() => useCsvResults());
      
      act(() => {
        result.current.updateFilters({ search: 'ABC' });
      });
      
      act(() => {
        result.current.updateFilters({ page: 2 });
      });

      expect(result.current.filters.search).toBe('ABC');
      expect(result.current.filters.page).toBe(2);
    });
  });
});
