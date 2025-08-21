import base64, secrets, time
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

router = APIRouter()

# In-memory store for demo purposes only (replace with DB)
USERS = {}          # identifier -> {userId, credentials: [credentialId], last_login_at}
CHALLENGES = {}     # identifier -> {type, challenge, ts}

def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode().rstrip("=")

class BeginReq(BaseModel):
    identifier: str

class FinishRegReq(BaseModel):
    identifier: str
    attestationResponse: dict

class FinishAuthReq(BaseModel):
    identifier: str
    assertionResponse: dict

@router.post("/webauthn/registration/begin")
def begin_registration(payload: BeginReq):
    identifier = payload.identifier.strip().lower()
    if not identifier:
        raise HTTPException(status_code=400, detail="Identificador inválido")
    # create stub user if not exists
    if identifier not in USERS:
        USERS[identifier] = {"userId": b64url(secrets.token_bytes(16)), "credentials": [], "last_login_at": None}
    # challenge
    challenge = b64url(secrets.token_bytes(32))
    CHALLENGES[identifier] = {"type": "register", "challenge": challenge, "ts": time.time()}
    # Minimal creation options (client-side will fill rest using WebAuthn APIs)
    return {
        "challenge": challenge,
        "rp": {"name": "Passwordless MVP", "id": "localhost"},
        "user": {
            "id": USERS[identifier]["userId"],
            "name": identifier,
            "displayName": identifier,
        },
        "pubKeyCredParams": [{"type": "public-key", "alg": -7}],  # ES256
        "timeout": 60000,
        "attestation": "none",
        "authenticatorSelection": {"residentKey": "preferred", "userVerification": "required"},
        "excludeCredentials": [{"type": "public-key", "id": c_id} for c_id in USERS[identifier]["credentials"]],
        "extensions": {},
    }

@router.post("/webauthn/registration/finish")
def finish_registration(payload: FinishRegReq):
    identifier = payload.identifier.strip().lower()
    if identifier not in CHALLENGES or CHALLENGES[identifier]["type"] != "register":
        raise HTTPException(status_code=400, detail="Registro no iniciado")
    # NOTE: Here you would verify attestation (left as stub for MVP skeleton)
    credential_id = payload.attestationResponse.get("id") or b64url(secrets.token_bytes(16))
    USERS[identifier]["credentials"].append(credential_id)
    return {"userId": USERS[identifier]["userId"], "credentialId": credential_id}

@router.post("/webauthn/authentication/begin")
def begin_authentication(payload: BeginReq):
    identifier = payload.identifier.strip().lower()
    if identifier not in USERS:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if not USERS[identifier]["credentials"]:
        raise HTTPException(status_code=400, detail="Usuario sin credenciales. Registre primero.")
    challenge = b64url(secrets.token_bytes(32))
    CHALLENGES[identifier] = {"type": "auth", "challenge": challenge, "ts": time.time()}
    return {
        "challenge": challenge,
        "allowCredentials": [{"type": "public-key", "id": c_id} for c_id in USERS[identifier]["credentials"]],
        "timeout": 60000,
        "userVerification": "required",
    }

@router.post("/webauthn/authentication/finish")
def finish_authentication(payload: FinishAuthReq):
    identifier = payload.identifier.strip().lower()
    if identifier not in CHALLENGES or CHALLENGES[identifier]["type"] != "auth":
        raise HTTPException(status_code=400, detail="Autenticación no iniciada")
    # NOTE: Here you would verify assertion signature (stub for MVP skeleton)
    USERS[identifier]["last_login_at"] = int(time.time())
    # Return a fake access token for demo
    return {"access_token": b64url(secrets.token_bytes(24)), "token_type": "Bearer", "expires_in": 900}
