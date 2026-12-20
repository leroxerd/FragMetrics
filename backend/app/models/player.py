from sqlalchemy import String, Integer, Float, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.app.db.session import Base


class Player(Base):
    __tablename__ = "players"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    nickname: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    real_name: Mapped[str | None] = mapped_column(String(100), nullable=True)

    country: Mapped[str | None] = mapped_column(String(50), nullable=True)
    age: Mapped[int | None] = mapped_column(Integer, nullable=True)

    team: Mapped[str | None] = mapped_column(String(100), nullable=True)

    team_id: Mapped[int | None] = mapped_column(
        ForeignKey("teams.id"),
        nullable=True
    )

    team_info = relationship("Team", back_populates="players")

    photo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    rating: Mapped[float] = mapped_column(Float, default=0.0)
    kills: Mapped[int] = mapped_column(Integer, default=0)
    deaths: Mapped[int] = mapped_column(Integer, default=0)
    assists: Mapped[int] = mapped_column(Integer, default=0)