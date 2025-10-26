import { useState, useRef } from "react";
import { Space, Typography, notification } from "antd";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { UploadButton } from "@/components/upload/UploadButton";
import { StatsCards } from "@/components/results/StatsCards";
import { TableFilters } from "@/components/results/TableFilters";
import { BadgerTable } from "@/components/results/BadgerTable";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { useCsvResults } from "@/hooks/useCsvResults";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { WsNotification } from "@/types/api";
import { CloseCircleOutlined } from "@ant-design/icons";

const { Title } = Typography;

export const Dashboard = () => {
  const [api, contextHolder] = notification.useNotification();
  const [wsConnected, setWsConnected] = useState(false);
  const connectingNotificationKey = useRef<string | null>(null);

  const {
    data,
    pagination,
    stats,
    isLoading,
    isFetching,
    error,
    updateFilters,
    refetch,
  } = useCsvResults();

  // WebSocket for real-time notifications
  useWebSocket({
    onOpen: () => {
      setWsConnected(true);
      
      // Close the connecting notification if it exists
      if (connectingNotificationKey.current) {
        api.destroy(connectingNotificationKey.current);
        connectingNotificationKey.current = null;
      }
      
      api.success({
        message: "Real-time Updates Active",
        description: "You will be notified when CSV processing completes.",
        placement: "bottomRight",
        duration: 3,
      });
      
      // Auto-refresh data when WebSocket connects (simulates Retry button)
      console.log("[Dashboard] WebSocket connected, auto-refreshing data");
      refetch();
    },
    onClose: () => {
      setWsConnected(false);
    },
    onMessage: (data: WsNotification) => {
      // Handle different message types from backend
      if (data.type === "csv_processing_complete" || data.type === "task_complete") {
        if ((data.status as string) === "completed" || (data.status as string) === "success") {
          api.success({
            message: "Processing Complete!",
            description: `Successfully processed ${data.results_created || 0} stock codes from "${data.file_name || 'file'}". The table has been updated.`,
            placement: "topRight",
            duration: 5,
          });

          // Auto-refresh data only when processing is complete
          // Small delay to ensure data is fully committed to database
          setTimeout(() => {
            refetch();
          }, 500);
        } else {
          api.error({
            message: "CSV Processing Failed",
            description:
              data.message || "An error occurred while processing your CSV.",
            icon: <CloseCircleOutlined style={{ color: "#ff4d4f" }} />,
            placement: "topRight",
            duration: 5,
          });
        }
      } else if (data.type === "csv_processing_error") {
        api.error({
          message: "CSV Processing Failed",
          description:
            data.message || "An error occurred while processing your CSV.",
          icon: <CloseCircleOutlined style={{ color: "#ff4d4f" }} />,
          placement: "topRight",
          duration: 5,
        });
      }
    },
    onError: () => {
      // Only show notification if we don't already have one
      if (!connectingNotificationKey.current) {
        const key = `connecting-${Date.now()}`;
        connectingNotificationKey.current = key;
        api.info({
          key,
          message: "Real-time Connection",
          description: "Connecting...",
          placement: "bottomRight",
          duration: 0, // Persistent until manually closed
        });
      }
    },
  });

  const handleFilterChange = (filters: {
    search?: string;
  }) => {
    updateFilters(filters);
  };

  const handlePaginationChange = (page: number) => {
    updateFilters({ page });
  };

  return (
    <>
      {contextHolder}
      <DashboardLayout wsConnected={wsConnected}>
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          {/* Header */}
          <div>
            <Title level={2}>CSV Analyzer Dashboard</Title>
            <p style={{ color: "#666" }}>
              Upload CSV files to analyze stock quotes and pricing data in
              real-time.
            </p>
          </div>

          {/* Upload Section */}
          <UploadButton api={api} />

          {/* Stats Cards */}
          <StatsCards stats={stats} loading={isFetching} />

          {/* Results Table with integrated filter */}
          {error ? (
            <ErrorAlert
              message="Failed to load CSV results"
              description="There was an error fetching the data. Please try again."
              onRetry={refetch}
            />
          ) : isLoading ? (
            <LoadingSpinner tip="Loading CSV results..." />
          ) : (
            <div style={{ background: "#fff", borderRadius: "8px", padding: "20px" }}>
              <TableFilters
                onFilterChange={handleFilterChange}
              />
              <BadgerTable
                data={data}
                loading={isFetching}
                pagination={pagination}
                onPaginationChange={handlePaginationChange}
              />
            </div>
          )}
        </Space>
      </DashboardLayout>
    </>
  );
};
