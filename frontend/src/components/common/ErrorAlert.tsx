import { Alert } from "antd";

interface ErrorAlertProps {
  message?: string;
  description?: string;
  onRetry?: () => void;
}

export const ErrorAlert = ({
  message = "Error loading data",
  description = "Please try again later",
  onRetry,
}: ErrorAlertProps) => {
  return (
    <Alert
      message={message}
      description={description}
      type="error"
      showIcon
      style={{ margin: "20px 0" }}
      action={
        onRetry ? (
          <button
            onClick={onRetry}
            style={{
              padding: "4px 15px",
              cursor: "pointer",
              border: "1px solid #ff4d4f",
              borderRadius: "4px",
              background: "white",
              color: "#ff4d4f",
            }}
          >
            Retry
          </button>
        ) : undefined
      }
    />
  );
};
