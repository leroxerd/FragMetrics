from uuid import uuid4

from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def test_get_players():
    response = client.get("/players/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_player_not_found():
    response = client.get("/players/999999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Player not found"

def test_create_player():
    player_data = {
        "nickname": f"test_player_{uuid4().hex[:8]}",
        "real_name": "Test Player",
        "country": "Estonia",
        "age": 20,
        "team": "Test Team",
        "photo_url": None,
        "rating": 1.10,
        "kills": 100,
        "deaths": 80,
        "assists": 30
    }

    response = client.post("/players/", json=player_data)

    assert response.status_code == 201
    assert response.json()["nickname"] == player_data["nickname"]

def test_create_player_duplicate_nickname():
    player_data = {
        "nickname": f"test_player_{uuid4().hex[:8]}",
        "real_name": "Another Player",
        "country": "Estonia",
        "age": 22,
        "team": "Another Team",
        "photo_url": None,
        "rating": 1.20,
        "kills": 150,
        "deaths": 90,
        "assists": 40
    }

    first_response = client.post("/players/", json=player_data)
    assert first_response.status_code == 201

    second_response = client.post("/players/", json=player_data)
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Player with this nickname already exists"