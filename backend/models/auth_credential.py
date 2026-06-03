# models/auth_credential.py
import uuid
from enums.auth import AuthProvider
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy import Enum as SqlEnum
from sqlalchemy.dialects.postgresql import UUID
from core.database import Base
from datetime import datetime


class AuthCredential(Base):
    __tablename__ = "auth_credentials"

    id = Column("id", UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(
        "user_id", UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=False
    )
    provider = Column(
        "provider", SqlEnum(AuthProvider), nullable=False, default=AuthProvider.LOCAL
    )
    provider_user_id = Column("provider_user_id", String(255), nullable=False)
    created_at = Column("created_at", DateTime, nullable=False, default=datetime.now)
    updated_at = Column("updated_at", DateTime, nullable=False, default=datetime.now)
    deleted_at = Column("deleted_at", DateTime, nullable=True)
