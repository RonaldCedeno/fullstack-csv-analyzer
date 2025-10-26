// Upload Response from POST /api/upload-csv/
export interface UploadResponse {
  message: string;
  task_id: string;
  file_name: string;
}

// WebSocket Notification
export interface WsNotification {
  type: "task_complete" | "csv_processing_complete" | "csv_processing_error" | "connection_established" | "ack" | "error";
  task_id?: string;
  status?: "success" | "error" | "completed" | "failed";
  message?: string;
  file_name?: string;
  results_created?: number;
  error?: string;
}

// Filter Parameters for GET /api/csv-results/
export interface FilterParams {
  search?: string;
  page?: number;
}

// Table Filter State (UI)
export interface TableFilters {
  searchText: string;
}
