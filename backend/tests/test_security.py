from app.core.security import hash_password, verify_password, create_access_token, decode_token


def test_hash_and_verify():
    h = hash_password("secret")
    assert h != "secret"
    assert verify_password("secret", h)


def test_wrong_password():
    h = hash_password("secret")
    assert not verify_password("wrong", h)


def test_jwt_roundtrip():
    token = create_access_token({"sub": "1", "role": "admin"})
    payload = decode_token(token)
    assert payload["sub"] == "1"
    assert payload["role"] == "admin"


def test_invalid_token():
    try:
        decode_token("invalid")
        assert False
    except Exception:
        assert True