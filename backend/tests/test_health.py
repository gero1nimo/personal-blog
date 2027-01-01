import pytest

from app.db import db_dependency
from app.main import app

URL = "/api/health"


class BrokenSession:
    """Veritabanına ulaşılamıyormuş gibi davranır."""

    async def execute(self, *args, **kwargs):
        raise ConnectionRefusedError("db:5432 gizli-sunucu-bilgisi")


@pytest.fixture
def broken_db(anon_client):
    async def override_db():
        yield BrokenSession()

    app.dependency_overrides[db_dependency] = override_db


async def test_health_ok_without_login(anon_client):
    r = await anon_client.get(URL)
    # Yönlendirme (307) de olmamalı: `curl --fail` onu başarılı sayar
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


async def test_health_returns_503_when_db_is_down(anon_client, broken_db):
    r = await anon_client.get(URL)
    assert r.status_code == 503


async def test_health_does_not_leak_error_details(anon_client, broken_db):
    r = await anon_client.get(URL)
    assert r.status_code == 503
    assert "gizli-sunucu-bilgisi" not in r.text
