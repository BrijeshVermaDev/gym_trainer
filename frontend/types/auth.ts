export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  password: string;
  name: string;
  face_embedding: File;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export type AuthError =
  | "UserAlreadyExists"
  | "EmptyDisplayName"
  | "TokenNotFound"
  | "WeakPassword"
  | "OTPExpired"
  | "InvalidOTP"
  | "TokenRevoked"
  | "TokenExpired"
  | "InvalidCredentials"
  | "Unauthorized"
  | "RateLimited"
  | "InvalidEmail"
  | "UserNotFound";
