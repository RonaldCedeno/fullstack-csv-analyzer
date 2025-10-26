import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_BASE_URL } from "@/constants/config";

// Base API configuration for RTK Query
// No authentication needed per requirements
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
  }),
  tagTypes: ["CsvResults"],
  endpoints: () => ({}), // Endpoints injected in csvApi.ts
});
