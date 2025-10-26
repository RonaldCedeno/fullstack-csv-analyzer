import { useEffect, useRef, useCallback } from "react";
import { WS_BASE_URL } from "@/constants/config";
import type { WsNotification } from "@/types/api";

interface UseWebSocketOptions {
  onMessage?: (data: WsNotification) => void;
  onError?: (error: Event) => void;
  onOpen?: () => void;
  onClose?: () => void;
  reconnectInterval?: number;
}

// Custom WebSocket Hook with auto-reconnect
export const useWebSocket = ({
  onMessage,
  onError,
  onOpen,
  onClose,
  reconnectInterval = 3000,
}: UseWebSocketOptions = {}) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const shouldReconnectRef = useRef(true);
  const isConnectingRef = useRef(false);

  // Store callbacks in refs to avoid recreating the connect function
  const callbacksRef = useRef({
    onMessage,
    onError,
    onOpen,
    onClose,
  });

  // Update callbacks ref when they change
  useEffect(() => {
    callbacksRef.current = {
      onMessage,
      onError,
      onOpen,
      onClose,
    };
  }, [onMessage, onError, onOpen, onClose]);

  const connect = useCallback(() => {
    // Prevent multiple simultaneous connections
    if (isConnectingRef.current || wsRef.current?.readyState === WebSocket.CONNECTING) {
      return;
    }

    // Close existing connection if any
    if (wsRef.current) {
      wsRef.current.close();
    }

    try {
      isConnectingRef.current = true;
      const ws = new WebSocket(WS_BASE_URL);

      ws.onopen = () => {
        isConnectingRef.current = false;
        callbacksRef.current.onOpen?.();

        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };

      ws.onmessage = (event) => {
        try {
          const data: WsNotification = JSON.parse(event.data);
          // Log only important messages for debugging
          if (data.type === "csv_processing_complete" || data.type === "csv_processing_error") {
            console.log("[WebSocket] Processing message received:", data);
          }
          callbacksRef.current.onMessage?.(data);
        } catch (error) {
          console.error("[WebSocket] Failed to parse message:", error);
        }
      };

      ws.onerror = (error) => {
        console.error("[WebSocket] Error:", error);
        isConnectingRef.current = false;
        callbacksRef.current.onError?.(error);
      };

      ws.onclose = (event) => {
        isConnectingRef.current = false;
        callbacksRef.current.onClose?.();

        // Only attempt reconnection if we should reconnect and it wasn't a manual close
        if (shouldReconnectRef.current && event.code !== 1000) {
          reconnectTimeoutRef.current = window.setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("[WebSocket] Connection error:", error);
      isConnectingRef.current = false;
    }
  }, [reconnectInterval]);

  useEffect(() => {
    shouldReconnectRef.current = true;
    connect();

    return () => {
      shouldReconnectRef.current = false;

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      if (wsRef.current) {
        wsRef.current.close(1000, "Component unmounting");
        wsRef.current = null;
      }
    };
  }, [connect]); // Include connect as dependency

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  return {
    send,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
};
