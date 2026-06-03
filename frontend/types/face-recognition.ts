import { UserResponse } from "@/types/user";

export interface FaceRecognitionRequest {
  image: File;
  username: string;
}

export interface FaceRecognitionResponse {
  user: UserResponse;
  confidence: number;
}
