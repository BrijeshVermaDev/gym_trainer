from pydantic import BaseModel
from schemas import UserResponse


class FaceRecognitionResponse(BaseModel):
    user: UserResponse
    confidence: float
