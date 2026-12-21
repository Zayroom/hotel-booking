def login(client, email, password):
    r = client.post("/api/auth/login", data={"username": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["k"] == 11


def test_register_and_login(client):
    r = client.post("/api/auth/register", json={
        "email": "new@test.local", "password": "pass123", "full_name": "New User"
    })
    assert r.status_code == 200
    token = login(client, "new@test.local", "pass123")
    me = client.get("/api/auth/me", headers=auth(token))
    assert me.json()["email"] == "new@test.local"


def test_wrong_login_401(client, seed):
    r = client.post("/api/auth/login", data={"username": "user@test.local", "password": "wrong"})
    assert r.status_code == 401


def test_rooms_filter_and_list(client, seed):
    token = login(client, "user@test.local", "user123")
    r = client.get("/api/rooms", params={"minPrice": 550, "maxPrice": 1650}, headers=auth(token))
    assert r.status_code == 200
    data = r.json()
    assert len(data) == 1
    assert data[0]["base_price"] == 600


def test_room_crud_admin_only(client, seed):
    user_token = login(client, "user@test.local", "user123")
    admin_token = login(client, "admin@test.local", "admin123")
    payload = {"room_type_id": seed["room"].room_type_id, "number": "202", "floor": 2}
    assert client.post("/api/rooms", json=payload, headers=auth(user_token)).status_code == 403
    r = client.post("/api/rooms", json=payload, headers=auth(admin_token))
    assert r.status_code == 200


def test_create_booking_with_discount(client, seed):
    token = login(client, "user@test.local", "user123")
    r = client.post("/api/bookings", json={
        "room_id": seed["room"].id,
        "check_in": "2026-01-01",
        "check_out": "2026-01-03",
        "guests_count": 2,
        "services": [{"service_id": seed["service"].id, "quantity": 1}],
    }, headers=auth(token))
    assert r.status_code == 200, r.text
    b = r.json()
    assert b["subtotal"] == 1300.0
    assert b["discount_percent"] == 11
    assert b["total_price"] == 1157.0


def test_user_cannot_update_booking_403(client, seed):
    token = login(client, "user@test.local", "user123")
    r = client.post("/api/bookings", json={
        "room_id": seed["room"].id, "check_in": "2026-01-01", "check_out": "2026-01-02",
        "guests_count": 1, "services": [],
    }, headers=auth(token))
    bid = r.json()["id"]
    upd = client.put(f"/api/bookings/{bid}", json={"guests_count": 2}, headers=auth(token))
    assert upd.status_code == 403


def test_admin_can_update_booking(client, seed):
    user_token = login(client, "user@test.local", "user123")
    admin_token = login(client, "admin@test.local", "admin123")
    r = client.post("/api/bookings", json={
        "room_id": seed["room"].id, "check_in": "2026-01-01", "check_out": "2026-01-02",
        "guests_count": 1, "services": [],
    }, headers=auth(user_token))
    bid = r.json()["id"]
    upd = client.put(f"/api/bookings/{bid}", json={"status": "confirmed"}, headers=auth(admin_token))
    assert upd.status_code == 200
    assert upd.json()["status"] == "confirmed"


def test_report_admin_and_forbidden_user(client, seed):
    user_token = login(client, "user@test.local", "user123")
    admin_token = login(client, "admin@test.local", "admin123")
    assert client.get("/api/reports/bookings?days=11", headers=auth(user_token)).status_code == 403
    r = client.get("/api/reports/bookings?days=11", headers=auth(admin_token))
    assert r.status_code == 200
    assert r.json()["days"] == 11


def test_apply_discount_endpoint(client, seed):
    admin_token = login(client, "admin@test.local", "admin123")
    user_token = login(client, "user@test.local", "user123")
    r = client.post("/api/bookings", json={
        "room_id": seed["room"].id, "check_in": "2026-01-01", "check_out": "2026-01-03",
        "guests_count": 1, "services": [],
    }, headers=auth(user_token))
    bid = r.json()["id"]
    res = client.post(f"/api/bookings/{bid}/apply-discount", headers=auth(admin_token))
    assert res.status_code == 200
    assert res.json()["discount_percent"] == 11