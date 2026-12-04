"""merge heads

Revision ID: 20261120_01
Revises: 20261031_01, 20261115_01
"""
from typing import Sequence, Union

revision: str = "20261120_01"
down_revision: Union[str, Sequence[str], None] = ("20261031_01", "20261115_01")
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass