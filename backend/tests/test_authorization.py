
def test_guest_can_read_players(guest_client):
    response = guest_client.get("/players/")
    assert response.status_code == 200


def test_guest_can_read_teams(guest_client):
    response = guest_client.get("/teams/")
    assert response.status_code == 200


def test_guest_can_read_matches(guest_client):
    response = guest_client.get("/matches/")
    assert response.status_code == 200


def test_guest_can_read_tournaments(guest_client):
    response = guest_client.get("/tournaments/")
    assert response.status_code == 200


def test_guest_cannot_delete_player(guest_client):
    response = guest_client.delete("/players/999999")
    assert response.status_code == 401


def test_regular_user_cannot_delete_player(regular_user_client):
    response = regular_user_client.delete("/players/999999")
    assert response.status_code == 403


def test_regular_user_cannot_delete_team(regular_user_client):
    response = regular_user_client.delete("/teams/999999")
    assert response.status_code == 403


def test_regular_user_cannot_delete_match(regular_user_client):
    response = regular_user_client.delete("/matches/999999")
    assert response.status_code == 403


def test_regular_user_cannot_delete_tournament(regular_user_client):
    response = regular_user_client.delete("/tournaments/999999")
    assert response.status_code == 403


def test_admin_can_access_user_management(client):
    response = client.get("/users/")
    assert response.status_code == 200
