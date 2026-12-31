import pytest

PUBLIC_URL = "/api/v1/profile/"
ADMIN_PROFILE = "/api/v1/admin/profile/"
ADMIN_EXPERIENCES = "/api/v1/admin/experiences/"
ADMIN_EDUCATIONS = "/api/v1/admin/educations/"

SKILL_GROUP = {"key": "backend", "title": "Backend", "description": "API", "skills": ["Python", "FastAPI"]}
CERTIFICATE = {"name": "Intro to Cybersecurity", "issuer": "Cisco", "date": "Nov 2024",
               "url": "https://example.com/cert"}

# (admin adresi, public cevaptaki liste, örnek kayıt, metin alanları)
EXPERIENCE = (ADMIN_EXPERIENCES, "experiences",
              {"company": "Acme", "role": "Developer", "description": "API geliştirme", "startDate": "2025-01-01"},
              ("company", "role", "description"))
EDUCATION = (ADMIN_EDUCATIONS, "educations",
             {"school": "Test Üniversitesi", "degree": "Lisans", "description": "Bilgisayar",
              "startDate": "2025-01-01"},
             ("school", "degree", "description"))
both = pytest.mark.parametrize("url,key,sample,text_fields", [EXPERIENCE, EDUCATION],
                               ids=["experience", "education"])


def make_profile(**overrides):
    data = {"name": "Ayşe Yılmaz", "role": "Developer", "tagline": "Kod yazar", "bio": "Kısa tanıtım",
            "email": "ayse@example.com", "location": "Ankara", "availability": "Open to opportunities"}
    data.update(overrides)
    return data


async def put_profile(client, **overrides):
    return await client.put(ADMIN_PROFILE, json=make_profile(**overrides))


async def create(client, url, sample, **overrides) -> dict:
    r = await client.post(url, json={**sample, **overrides})
    assert r.status_code == 200
    return r.json()


async def get_public(client) -> dict:
    r = await client.get(PUBLIC_URL)
    assert r.status_code == 200
    return r.json()


# ================================================================ PUBLIC: GET /profile

async def test_profile_missing_404(anon_client):
    r = await anon_client.get(PUBLIC_URL)
    assert r.status_code == 404
    assert r.json()["detail"] == "Profile is not found"      # "böyle bir adres yok" 404'ü değil


async def test_public_profile_needs_no_token(anon_client, client):
    await put_profile(client)
    assert (await get_public(anon_client))["name"] == "Ayşe Yılmaz"


async def test_public_profile_shape(client):
    await put_profile(client, skillGroups=[SKILL_GROUP], certificates=[CERTIFICATE])
    assert await get_public(client) == {
        **make_profile(),
        "availableForHire": True,
        "githubUrl": None, "linkedinUrl": None, "profileImage": None, "resumeUrl": None,
        "skillGroups": [SKILL_GROUP], "certificates": [CERTIFICATE],
        "educations": [], "experiences": [],
    }


async def test_public_profile_is_read_only(client):
    assert (await client.put(PUBLIC_URL, json=make_profile())).status_code == 405


# ================================================================ ADMIN: koruma

@pytest.mark.parametrize("method,url,body", [
    ("PUT", ADMIN_PROFILE, make_profile()),
    ("POST", ADMIN_EXPERIENCES, EXPERIENCE[2]),
    ("PATCH", f"{ADMIN_EXPERIENCES}1", {"company": "X"}),
    ("DELETE", f"{ADMIN_EXPERIENCES}1", None),
    ("POST", ADMIN_EDUCATIONS, EDUCATION[2]),
    ("PATCH", f"{ADMIN_EDUCATIONS}1", {"school": "X"}),
    ("DELETE", f"{ADMIN_EDUCATIONS}1", None),
])
async def test_writes_require_token(anon_client, method, url, body):
    assert (await anon_client.request(method, url, json=body)).status_code == 401


# ================================================================ ADMIN: PUT /admin/profile

async def test_put_creates_then_updates_the_same_profile(client):
    assert (await put_profile(client, name="İlk")).status_code == 200
    r = await put_profile(client, name="Son")
    assert r.status_code == 200
    assert r.json()["name"] == "Son"
    # İkinci satır oluşsaydı get_profile "birden fazla satır" hatası verirdi
    assert (await get_public(client))["name"] == "Son"


async def test_put_replaces_the_whole_profile(client):
    await put_profile(client, githubUrl="https://github.com/x", skillGroups=[SKILL_GROUP], availableForHire=False)
    await put_profile(client)
    data = await get_public(client)
    assert data["githubUrl"] is None
    assert data["skillGroups"] == []
    assert data["availableForHire"] is True


async def test_put_updates_json_columns(client):
    await put_profile(client, skillGroups=[SKILL_GROUP])
    await put_profile(client, skillGroups=[{**SKILL_GROUP, "skills": ["Go"]}])
    assert (await get_public(client))["skillGroups"][0]["skills"] == ["Go"]


async def test_certificate_url_is_optional(client):
    r = await put_profile(client, certificates=[{k: v for k, v in CERTIFICATE.items() if k != "url"}])
    assert r.status_code == 200
    assert r.json()["certificates"][0]["url"] is None


@pytest.mark.parametrize("field", list(make_profile()))
async def test_put_missing_field_422(client, field):
    body = make_profile()
    del body[field]
    assert (await client.put(ADMIN_PROFILE, json=body)).status_code == 422


@pytest.mark.parametrize("overrides", [
    {"email": "merhaba"},
    {"name": "   "},
    {"bio": "a" * 4097},
    {"foo": "bar"},
    {"skillGroups": [{"title": "eksik"}]},
    {"certificates": [{**CERTIFICATE, "nmae": "yazım hatası"}]},
])
async def test_put_invalid_profile_422(client, overrides):
    assert (await put_profile(client, **overrides)).status_code == 422


# ================================================================ ADMIN: deneyim ve eğitim

@both
async def test_create_returns_record(client, url, key, sample, text_fields):
    item = await create(client, url, sample, endDate="2025-06-01")
    assert isinstance(item["id"], int)
    assert item["startDate"] == "2025-01-01"
    assert item["endDate"] == "2025-06-01"
    for field in text_fields:
        assert item[field] == sample[field]


@both
async def test_end_date_empty_means_ongoing(client, url, key, sample, text_fields):
    assert (await create(client, url, sample))["endDate"] is None


@both
async def test_record_goes_only_to_its_own_list(client, url, key, sample, text_fields):
    await put_profile(client)
    item = await create(client, url, sample)
    data = await get_public(client)
    other = "educations" if key == "experiences" else "experiences"
    assert [i["id"] for i in data[key]] == [item["id"]]
    assert data[other] == []


@both
async def test_public_list_is_newest_first(client, url, key, sample, text_fields):
    await put_profile(client)
    for start in ("2024-01-01", "2026-10-01", "2025-01-01"):
        await create(client, url, sample, startDate=start)
    data = await get_public(client)
    assert [i["startDate"] for i in data[key]] == ["2026-10-01", "2025-01-01", "2024-01-01"]


@both
async def test_patch_changes_only_sent_field(client, url, key, sample, text_fields):
    item = await create(client, url, sample)
    r = await client.patch(f"{url}{item['id']}", json={"endDate": "2025-12-01"})
    assert r.status_code == 200
    changed = r.json()
    assert changed.pop("updatedAt") >= item.pop("updatedAt")
    assert changed == {**item, "endDate": "2025-12-01"}


@both
async def test_patch_can_clear_end_date(client, url, key, sample, text_fields):
    item = await create(client, url, sample, endDate="2025-12-01")
    r = await client.patch(f"{url}{item['id']}", json={"endDate": None})
    assert r.status_code == 200
    assert r.json()["endDate"] is None


@both
async def test_patch_blank_text_422_and_keeps_record(client, url, key, sample, text_fields):
    """Boş metin kaydedilirse Read şeması onu okuyamaz ve public profil 500 verirdi."""
    await put_profile(client)
    item = await create(client, url, sample)
    for field in text_fields:
        for value in ("", "   "):
            r = await client.patch(f"{url}{item['id']}", json={field: value})
            assert r.status_code == 422, f"{field}={value!r}"
    assert (await get_public(client))[key] == [item]


@both
async def test_patch_not_found_404(client, url, key, sample, text_fields):
    assert (await client.patch(f"{url}999", json={"endDate": None})).status_code == 404


@both
async def test_delete_then_404(client, url, key, sample, text_fields):
    await put_profile(client)
    item = await create(client, url, sample)
    assert (await client.delete(f"{url}{item['id']}")).status_code == 204
    assert (await client.delete(f"{url}{item['id']}")).status_code == 404
    assert (await get_public(client))[key] == []


@both
async def test_create_invalid_422(client, url, key, sample, text_fields):
    for field in (*text_fields, "startDate"):
        missing = {k: v for k, v in sample.items() if k != field}
        assert (await client.post(url, json=missing)).status_code == 422, f"{field} eksik"
    for field in text_fields:
        assert (await client.post(url, json={**sample, field: "  "})).status_code == 422, f"{field} boş"
    assert (await client.post(url, json={**sample, "startDate": "Ekim 2026"})).status_code == 422
