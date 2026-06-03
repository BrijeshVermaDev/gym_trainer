from sqlalchemy import Column, String, DateTime, Boolean
from sqlalchemy.dialects.postgresql import UUID, JSONB
from core.database import Base
import uuid
from datetime import datetime
from enums.user import UserRole
from sqlalchemy import Enum as SqlEnum

# create table public.users (
#   user_id uuid not null default gen_random_uuid (),
#   name character varying(255) null,
#   face_embedding jsonb null,
#   voice_embedding jsonb null,
#   username character varying(255) not null,
#   password character varying(255) not null,
#   constraint users_pkey primary key (user_id),
#   constraint users_username_key unique (username)
# ) TABLESPACE pg_default;


class User(Base):
    __tablename__ = "users"
    user_id = Column(
        "user_id", UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    stripe_customer_id = Column(
        "stripe_customer_id", String(255), nullable=False, unique=True
    )
    name = Column("name", String(255), nullable=False)
    face_embedding = Column("face_embedding", JSONB, nullable=False)
    username = Column("username", String(255), nullable=False, unique=True)
    password_hash = Column("password_hash", String(255), nullable=True)
    role = Column("role", SqlEnum(UserRole), nullable=False, default=UserRole.USER)
    is_active = Column("is_active", Boolean, nullable=False, default=True)
    is_verified = Column("is_verified", Boolean, nullable=False, default=False)
    created_at = Column("created_at", DateTime, nullable=False, default=datetime.now)
    updated_at = Column("updated_at", DateTime, nullable=False, default=datetime.now)
    deleted_at = Column("deleted_at", DateTime, nullable=True)
