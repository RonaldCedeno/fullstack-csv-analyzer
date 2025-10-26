// CSV Result
export interface CsvResult {
  id: number;
  stock_code: string;
  quotes_found: number;
  total_price: string; // Django DecimalField returns string
  avg_price: string;
  file_uploaded: string;
  created_at: string; // ISO 8601 format
}

// Paginated API Response
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Stats for Dashboard Cards
export interface CsvStats {
  totalResults: number;
  totalQuotes: number;
  totalPrice: number;
  avgPrice: number;
  filesProcessed: number;
}
