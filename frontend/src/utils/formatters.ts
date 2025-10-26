import dayjs from "dayjs";
import { DATE_FORMAT } from "@/constants/config";

// Format date string to human-readable format
export const formatDate = (dateString: string): string => {
  return dayjs(dateString).format(DATE_FORMAT);
};

// Format price string to currency format
export const formatCurrency = (value: string | number): string => {
  const numValue = typeof value === "string" ? parseFloat(value) : value;

  if (isNaN(numValue)) return "$0.00";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numValue);
};

// Format number with thousands separator
export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-US").format(value);
};

// Truncate file name if too long
export const truncateFileName = (fileName: string, maxLength = 30): string => {
  if (fileName.length <= maxLength) return fileName;

  const extension = fileName.split(".").pop();
  const nameWithoutExt = fileName.slice(0, fileName.lastIndexOf("."));
  const truncated = nameWithoutExt.slice(
    0,
    maxLength - (extension?.length || 0) - 4
  );

  return `${truncated}...${extension}`;
};

// Parse string to number safely
export const safeParseFloat = (value: string | number): number => {
  const parsed = typeof value === "string" ? parseFloat(value) : value;
  return isNaN(parsed) ? 0 : parsed;
};
