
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
            "username": "new_user",
            "email": "new_user@example.com",
            "password": "secure_password",
        },
    )

    assert response.status_code == 201
    data = response.json()

    assert data["username"] == "new_user"
    assert data["email"] == "new_user@example.com"
    assert data["is_admin"] is False
    assert "password" not in data
    assert "hashed_password" not in data


def test_user_password_is_hashed(db_session, client):
    response = client.post(
        "/users/",
        json={
            "username": "password_user",
            "email": "password_user@example.com",
            "password": "my_password",
        },
    )

    assert response.status_code == 201

    user = (
        db_session.query(User)
        .filter(User.username == "password_user")
        .first()
    )

    assert user is not None
    assert user.hashed_password != "my_password"
    assert verify_password("my_password", user.hashed_password)


def test_create_user_duplicate_username(client):
    first_response = client.post(
        "/users/",
        json={
            "username": "duplicate_user",
            "email": "first@example.com",
            "password": "secure_password",
        },
    )

    second_response = client.post(
        "/users/",
        json={
            "username": "duplicate_user",
            "email": "second@example.com",
            "password": "secure_password",
        },
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_registration_cannot_create_admin(client):
    response = client.post(
        "/users/",
        json={
            "username": "fake_admin",
            "email": "fake_admin@example.com",
            "password": "secure_password",
            "is_admin": True,
        },
    )

    assert response.status_code == 201
    assert response.json()["is_admin"] is False


def test_guest_cannot_read_users(guest_client):
    response = guest_client.get("/users/")
    assert response.status_code == 401


def test_regular_user_cannot_read_users(regular_user_client):
    response = regular_user_client.get("/users/")
    assert response.status_code == 403


def test_regular_user_can_read_own_profile(regular_user_client):
    response = regular_user_client.get("/users/me")

    assert response.status_code == 200
    assert response.json()["username"] == "test_user"
    assert response.json()["is_admin"] is False


def test_admin_can_read_users(client):
    response = client.get("/users/")

    assert response.status_code == 200
    assert any(
        user["username"] == "test_admin"
        for user in response.json()
    )
