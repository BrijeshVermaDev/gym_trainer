from enum import Enum


class OTPPurpose(str, Enum):
    LOGIN = "login"
    RESET_PASSWORD = "reset_password"
    VERIFY_EMAIL = "verify_email"
