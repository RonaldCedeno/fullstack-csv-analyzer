import json
from channels.generic.websocket import AsyncWebsocketConsumer


class CsvProgressConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for CSV processing progress updates.
    Clients connect to receive real-time notifications when CSV processing completes.
    """

    async def connect(self):
        """
        Called when the websocket is handshaking as part of initial connection.
        """
        # Accept all connections for development
        # In production, you should validate the user here
        await self.accept()

        # Join a group for CSV processing notifications
        await self.channel_layer.group_add("csv_processing", self.channel_name)

        # Send a welcome message
        await self.send(
            text_data=json.dumps(
                {
                    "type": "connection_established",
                    "message": "WebSocket connection established successfully",
                }
            )
        )

    async def disconnect(self, close_code):
        """
        Called when the websocket closes for any reason.
        """
        # Leave the group
        await self.channel_layer.group_discard("csv_processing", self.channel_name)

    async def receive(self, text_data):
        """
        Called when we receive a message from the client.
        """
        try:
            data = json.loads(text_data)
            message_type = data.get("type", "unknown")

            # Echo back received message (optional)
            await self.send(
                text_data=json.dumps(
                    {"type": "ack", "message": f"Received {message_type}"}
                )
            )
        except json.JSONDecodeError:
            await self.send(
                text_data=json.dumps({"type": "error", "message": "Invalid JSON"})
            )

    async def csv_processing_complete(self, event):
        """
        Called when a CSV processing task completes.
        This method is triggered by channel_layer.group_send()
        """
        # Send message to WebSocket client
        await self.send(
            text_data=json.dumps(
                {
                    "type": "csv_processing_complete",
                    "task_id": event["task_id"],
                    "file_name": event["file_name"],
                    "results_created": event["results_created"],
                    "status": event["status"],
                    "message": event.get(
                        "message", "Processing completed successfully"
                    ),
                }
            )
        )

    async def csv_processing_error(self, event):
        """
        Called when a CSV processing task fails.
        """
        await self.send(
            text_data=json.dumps(
                {
                    "type": "csv_processing_error",
                    "task_id": event["task_id"],
                    "file_name": event["file_name"],
                    "error": event["error"],
                    "message": event.get("message", "Processing failed"),
                }
            )
        )
