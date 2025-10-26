import { useState, useMemo } from "react";
import { useGetCsvResultsQuery } from "@/api/csvApi";
import type { FilterParams } from "@/types/api";
import type { CsvStats } from "@/types/csvResult";
import { DEFAULT_PAGE } from "@/constants/config";
import { safeParseFloat } from "@/utils/formatters";

// Custom hook for CSV results with filters and stats
export const useCsvResults = () => {
  const [filters, setFilters] = useState<FilterParams>({
    page: DEFAULT_PAGE,
  });

  const { data, isLoading, isFetching, error, refetch } =
    useGetCsvResultsQuery(filters);

  // Calculate stats from results
  const stats: CsvStats = useMemo(() => {
    if (!data?.results) {
      return {
        totalResults: 0,
        totalQuotes: 0,
        totalPrice: 0,
        avgPrice: 0,
        filesProcessed: 0,
      };
    }

    const totalQuotes = data.results.reduce(
      (sum, item) => sum + item.quotes_found,
      0
    );
    const totalPrice = data.results.reduce(
      (sum, item) => sum + safeParseFloat(item.total_price),
      0
    );
    const avgPrice =
      data.results.length > 0 ? totalPrice / data.results.length : 0;
    const uniqueFiles = new Set(data.results.map((r) => r.file_uploaded));

    return {
      totalResults: data.count,
      totalQuotes,
      totalPrice,
      avgPrice,
      filesProcessed: uniqueFiles.size,
    };
  }, [data]);

  const updateFilters = (newFilters: Partial<FilterParams>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      // Reset to page 1 when search changes, keep current page for pagination
      page: newFilters.search !== undefined ? DEFAULT_PAGE : (newFilters.page || prev.page),
    }));
  };

  const resetFilters = () => {
    setFilters({
      page: DEFAULT_PAGE,
    });
  };

  return {
    data: data?.results || [],
    pagination: {
      current: filters.page || DEFAULT_PAGE,
      total: data?.count || 0,
    },
    filters,
    stats,
    isLoading,
    isFetching,
    error,
    updateFilters,
    resetFilters,
    refetch,
  };
};
