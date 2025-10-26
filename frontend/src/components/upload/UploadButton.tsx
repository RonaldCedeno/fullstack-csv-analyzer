import { Upload, Button, Card, Space } from "antd";
import { InboxOutlined, CheckOutlined, FileTextOutlined, CloseOutlined } from "@ant-design/icons";
import type { UploadProps } from "antd";
import type { NotificationInstance } from "antd/es/notification/interface";
import { useState } from "react";
import { useUploadCsv } from "@/hooks/useUploadCsv";
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from "@/constants/config";

interface UploadButtonProps {
  api?: NotificationInstance;
}

export const UploadButton = ({ api }: UploadButtonProps) => {
  const { handleUpload, isLoading } = useUploadCsv(api);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateFile = (file: File): { isValid: boolean; error?: string } => {
    // Validate file type
    const isCsv = file.type === "text/csv" || file.name.endsWith(".csv");
    if (!isCsv) {
      return { isValid: false, error: "Please upload a CSV file" };
    }

    // Validate size
    const isValidSize = file.size <= MAX_FILE_SIZE;
    if (!isValidSize) {
      return { isValid: false, error: `File must be smaller than ${MAX_FILE_SIZE / 1024 / 1024}MB` };
    }

    return { isValid: true };
  };

  const handleFileSelect = (file: File) => {
    const validation = validateFile(file);
    
    if (!validation.isValid) {
      api?.error({
        message: "Invalid File",
        description: validation.error,
        placement: "topRight",
      });
      return Upload.LIST_IGNORE;
    }

    setSelectedFile(file);
    return false; // Prevent automatic upload
  };

  const handleProcessFile = () => {
    if (!selectedFile) return;
    handleUpload(selectedFile);
    setSelectedFile(null); // Reset after upload
  };

  const handleCancelFile = () => {
    setSelectedFile(null);
  };

  const uploadProps: UploadProps = {
    name: "file",
    accept: ACCEPTED_FILE_TYPES,
    multiple: false,
    showUploadList: false,
    beforeUpload: handleFileSelect,
  };

  // If a file is selected, show summary
  if (selectedFile) {
    return (
      <>
        <Card style={{ padding: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* Left side: Icon + Info */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <FileTextOutlined style={{ fontSize: "28px", color: "#1890ff" }} />
            <div>
              <div style={{ fontWeight: 500, fontSize: "15px", marginBottom: "2px" }}>{selectedFile.name}</div>
              <div style={{ fontSize: "13px", color: "#8c8c8c" }}>{formatFileSize(selectedFile.size)}</div>
            </div>
          </div>

          {/* Right side: Buttons */}
          <Space size="middle">
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={handleProcessFile}
              loading={isLoading}
            >
              Process
            </Button>
            <Button
              danger
              icon={<CloseOutlined />}
              onClick={handleCancelFile}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </Space>
        </div>
      </Card>
      </>
    );
  }

  // Initial state - drag & drop
  return (
    <>
      <Upload.Dragger
      {...uploadProps}
      disabled={isLoading}
    >
      <p className="ant-upload-drag-icon">
        <InboxOutlined style={{ color: "#1890ff" }} />
      </p>
      <p className="ant-upload-text">Click or drag CSV file to upload</p>
      <p className="ant-upload-hint">
        Only .csv files are accepted. Max size: 10MB
      </p>
    </Upload.Dragger>
    </>
  );
};
