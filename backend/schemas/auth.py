from pydantic import BaseModel, Field, field_validator


class AuthRequest(BaseModel):
    username: str = Field(
        ..., min_length=1, max_length=255, description="The username of the user"
    )
    password: str = Field(
        ..., min_length=1, max_length=255, description="The password of the user"
    )

    @field_validator("username", mode="before")
    @classmethod
    def validate_username(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("username cannot be empty")
        return v

    @field_validator("password", mode="before")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("password cannot be empty")
        return v


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str


class RefreshTokenRequest(BaseModel):
    refresh_token: str

    @field_validator("refresh_token", mode="before")
    @classmethod
    def validate_refresh_token(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Refresh Token cannot be empty")
        return v


class LoginRequest(BaseModel):
    username: str
    password: str


class OTPRequest(BaseModel):
    username: str
    purpose: str


class VerifyOTPRequest(BaseModel):
    username: str
    otp: str
    purpose: str
