// API Configuration
export const API_BASE_URL = "http://localhost:8000/api";
export const WS_BASE_URL = "ws://localhost:8000/ws/csv-progress/";

// Pagination Defaults
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE = 1;

// Date Format
export const DATE_FORMAT = "YYYY-MM-DD HH:mm:ss";
export const DATE_PICKER_FORMAT = "YYYY-MM-DD";

// Table Configuration
export const TABLE_SCROLL = { x: 1200 };

// Upload Configuration
export const ACCEPTED_FILE_TYPES = ".csv";
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Messages
export const MESSAGES = {
  UPLOAD_SUCCESS: "CSV file uploaded successfully!",
  UPLOAD_ERROR: "Failed to upload CSV file",
  WEBSOCKET_CONNECTED: "Real-time updates connected",
  WEBSOCKET_ERROR: "Real-time updates disconnected",
  TASK_COMPLETE: "CSV processing completed!",
};
