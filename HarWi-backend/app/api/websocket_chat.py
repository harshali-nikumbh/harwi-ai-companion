from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import logging

from orchestrator.orchestrator import HarWiOrchestrator

router = APIRouter()
orchestrator = HarWiOrchestrator()

@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    logging.info("WebSocket connected")

    try:
        while True:
            data = await websocket.receive_json()

            user_message = data.get("message")
            user_id = data.get("user_id", "anonymous")

            if not user_message:
                await websocket.send_json({
                    "error": "Message is required"
                })
                continue

            response = orchestrator.handle_message(
                user_message=user_message,
                user_id=user_id
            )

            await websocket.send_json(response)

    except WebSocketDisconnect:
        logging.info("WebSocket disconnected")


