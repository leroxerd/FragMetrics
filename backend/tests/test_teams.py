from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def test_get_teams():
    response = client.get("/teams/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_team_not_found():
    response = client.get("/teams/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Team not found"


def test_create_team():
    team_data = {
        "name": f"Test Team {uuid4().hex[:8]}",
        "tag": "TEST",
        "country": "Estonia",
        "logo_url": None,
        "description": "Test CS2 team"
    }

    response = client.post("/teams/", json=team_data)

    assert response.status_code == 201
    assert response.json()["name"] == team_data["name"]


def test_create_team_duplicate_name():
    team_data = {
        "name": f"Duplicate Team {uuid4().hex[:8]}",
        "tag": "DUP",
        "country": "Estonia",
        "logo_url": None,
        "description": "Duplicate test team"
    }

    first_response = client.post("/teams/", json=team_data)
    assert first_response.status_code == 201

    second_response = client.post("/teams/", json=team_data)
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Team with this name already exists"