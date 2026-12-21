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

def test_delete_team_with_linked_player():
    team_data = {
        "name": f"Delete Test Team {uuid4().hex[:8]}",
        "tag": "DEL",
        "country": "Estonia"
    }

    team_response = client.post("/teams/", json=team_data)
    assert team_response.status_code == 201

    team_id = team_response.json()["id"]

    player_data = {
        "nickname": f"delete_test_player_{uuid4().hex[:8]}",
        "team_id": team_id
    }

    player_response = client.post("/players/", json=player_data)
    assert player_response.status_code == 201

    delete_response = client.delete(f"/teams/{team_id}")

    assert delete_response.status_code == 409
    assert delete_response.json()["detail"] == (
        "Cannot delete team because it is linked to players or matches"
    )