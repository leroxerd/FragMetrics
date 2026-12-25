
"""add admin role to users

Revision ID: 1d4d792b2648
Revises: b7c4e74f7b4f
Create Date: 2026-12-24 08:01:41.629449
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "1d4d792b2648"
down_revision: Union[str, Sequence[str], None] = "b7c4e74f7b4f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "is_admin",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )

    op.alter_column(
        "users",
        "is_admin",
        server_default=None,
    )


def downgrade() -> None:
    op.drop_column("users", "is_admin")
