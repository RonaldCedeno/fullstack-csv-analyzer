import { baseApi } from "./baseApi";
import type { CsvResult, PaginatedResponse } from "@/types/csvResult";
import type { UploadResponse, FilterParams } from "@/types/api";

export const csvApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Upload CSV File
    uploadCsv: builder.mutation<UploadResponse, FormData>({
      query: (formData) => ({
        url: "/upload-csv/",
        method: "POST",
        body: formData,
      }),
      // Don't invalidate cache - let WebSocket handle the refetch when processing completes
      // invalidatesTags: ["CsvResults"],
    }),

    // Get CSV Results with Pagination and Filters
    getCsvResults: builder.query<PaginatedResponse<CsvResult>, FilterParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.search) searchParams.append("search", params.search);
        if (params.page) searchParams.append("page", params.page.toString());

        return `/csv-results/?${searchParams.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.results.map(({ id }) => ({
                type: "CsvResults" as const,
                id,
              })),
              { type: "CsvResults", id: "LIST" },
            ]
          : [{ type: "CsvResults", id: "LIST" }],
      // Keep cached data for 60 seconds
      keepUnusedDataFor: 60,
    }),
  }),
});

// Export hooks for components
export const {
  useUploadCsvMutation,
  useGetCsvResultsQuery,
} = csvApi;
