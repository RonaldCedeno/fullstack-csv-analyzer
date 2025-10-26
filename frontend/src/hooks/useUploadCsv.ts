import { useUploadCsvMutation } from "@/api/csvApi";
import type { NotificationInstance } from "antd/es/notification/interface";

// Custom hook for CSV upload with error handling
export const useUploadCsv = (api?: NotificationInstance) => {
  const [uploadCsv, { isLoading, isSuccess, isError, error }] =
    useUploadCsvMutation();

  const handleUpload = async (file: File): Promise<void> => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await uploadCsv(formData).unwrap();

      if (api) {
        api.info({
          message: "Task Submitted",
          description: `Your CSV file "${response.file_name}" has been submitted for processing. You'll be notified when it's done.`,
          placement: "topRight",
          duration: 5,
        });
      }
      
      console.log("[Upload] Success:", response);
    } catch (err) {
      console.error("[Upload] Error:", err);
      if (api) {
        api.error({
          message: "Upload Failed",
          description: "Failed to upload CSV file. Please try again.",
          placement: "topRight",
          duration: 5,
        });
      }
    }
  };

  return {
    handleUpload,
    isLoading,
    isSuccess,
    isError,
    error,
  };
};
