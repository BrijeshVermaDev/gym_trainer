# models/otp.py
import uuid
from sqlalchemy import Column, String, DateTime, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from core.database import Base
from enums.otp import OTPPurpose
from sqlalchemy import Enum as SqlEnum


class OTP(Base):
    __tablename__ = "otp_codes"

    id = Column("id", UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    user_id = Column(
        "user_id", UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=False
    )

    otp_code = Column("otp_code", String(255), nullable=False)

    expires_at = Column("expires_at", DateTime, nullable=False)

    purpose = Column("purpose", SqlEnum(OTPPurpose), nullable=False)

    is_used = Column("is_used", Boolean, default=False)
