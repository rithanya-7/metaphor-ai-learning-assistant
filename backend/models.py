from sqlalchemy import (

    Column,
    Integer,
    String,
    ForeignKey,
    Text,
    DateTime
)

from database import Base

# USER MODEL

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    email = Column(
        String,
        unique=True,
        index=True
    )

    password = Column(String)

    interest = Column(String)

# CHAT HISTORY MODEL

class ChatHistory(Base):

    __tablename__ = "chat_history"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    transcript = Column(Text)

    analogy = Column(Text)

    created_at = Column(DateTime)

    user_id = Column(

        Integer,

        ForeignKey("users.id")
    )