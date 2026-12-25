
import pytest

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.db.session import Base, get_db
from backend.app.models.user import User
from backend.app.core.security import hash_password, create_access_token


SQLALCHEMY_DATABASE_URL = "sqlite://"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


@pytest.fixture
def db_session():
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


def create_test_client(db_session, token=None):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    test_client = TestClient(app)

    if token:
        test_client.headers.update({
            "Authorization": f"Bearer {token}"
        })

    return test_client


@pytest.fixture
def client(db_session):
    admin = User(
        username="test_admin",
        email="admin@example.com",
        hashed_password=hash_password("test_admin_password"),
        is_active=True,
        is_admin=True,
    )

    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)

    token = create_access_token(data={"sub": str(admin.id)})
    test_client = create_test_client(db_session, token)

    try:
        yield test_client
    finally:
        test_client.close()
        app.dependency_overrides.clear()


@pytest.fixture
def guest_client(db_session):
    test_client = create_test_client(db_session)

    try:
        yield test_client
    finally:
        test_client.close()
        app.dependency_overrides.clear()


@pytest.fixture
def regular_user_client(db_session):
    user = User(
        username="test_user",
        email="user@example.com",
        hashed_password=hash_password("test_user_password"),
        is_active=True,
        is_admin=False,
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    token = create_access_token(data={"sub": str(user.id)})
    test_client = create_test_client(db_session, token)

    try:
        yield test_client
    finally:
        test_client.close()
        app.dependency_overrides.clear()
