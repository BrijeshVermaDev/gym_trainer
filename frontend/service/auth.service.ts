import { apiRequest, apiRequestFormData } from "@/lib/api";
import { AuthResponse, LoginPayload, RegisterPayload } from "@/types/auth";
import { FaceRecognitionRequest } from "@/types/face-recognition";

export const AuthService = {
  login: (payload: LoginPayload) =>
    apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  register: (payload: RegisterPayload) => {
    const formData = new FormData();
    for (const [key, value] of Object.entries(payload)) {
      formData.append(key, value);
    }
    return apiRequestFormData<AuthResponse>(
      "/auth/register",
      { method: "POST" },
      formData,
    );
  },

  loginByFaceRecognition: (payload: FaceRecognitionRequest) => {
    try {
      const formData = new FormData();
      for (const [key, value] of Object.entries(payload)) {
        formData.append(key, value);
      }
      return apiRequestFormData<AuthResponse>(
        "/auth/login-by-face-recognition",
        {
          method: "POST",
        },
        formData,
      );
    } catch (error) {
      console.error(error);
      throw error;
    }
  },
};
