from backend.app.models.user import User
from backend.app.core.security import verify_password


def test_get_users(client):
    response = client.get("/users/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_user_not_found(client):
    response = client.get("/users/999999")

    assert response.status_code == 404


def test_create_user(client):
    response = client.post(
        "/users/",
        json={
            "username": "test_user",
            "email": "test_user@example.com",
            "password": "StrongPassword123"
        }
    )

    assert response.status_code == 201
    assert response.json()["username"] == "test_user"
    assert "password" not in response.json()
    assert "hashed_password" not in response.json()


def test_user_password_is_hashed(db_session, client):
    response = client.post(
        "/users/",
        json={
            "username": "hash_test_user",
            "email": "hash_test@example.com",
            "password": "StrongPassword123"
        }
    )

    assert response.status_code == 201

    user = db_session.query(User).filter(
        User.username == "hash_test_user"
    ).first()

    assert user is not None
    assert user.hashed_password != "StrongPassword123"
    assert verify_password(
        "StrongPassword123",
        user.hashed_password
    )


def test_create_user_duplicate_username(client):
    user_data = {
        "username": "duplicate_user",
        "email": "duplicate1@example.com",
        "password": "StrongPassword123"
    }

    first_response = client.post("/users/", json=user_data)
    second_response = client.post(
        "/users/",
        json={
            **user_data,
            "email": "duplicate2@example.com"
        }
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409