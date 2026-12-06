from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="HUNTER MT5 Bridge")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

VALID_KEYS = {
    "HNT-OWN-7741-GOLD",
    "HNT-XAU-1042-PRO",
    "HNT-XAU-2189-PRO",
    "HNT-XAU-3354-PRO",
    "HNT-XAU-4710-PRO",
    "HNT-XAU-5823-PRO",
    "HNT-XAU-6491-PRO",
    "HNT-XAU-7305-PRO",
    "HNT-XAU-8162-PRO",
    "HNT-XAU-9248-PRO",
    "HNT-XAU-9917-PRO",
}

BOUND_DEVICES: dict[str, str] = {}
SESSIONS: dict[str, dict] = {}


class LicenseRequest(BaseModel):
    license_key: str
    device_id: str


class ConnectRequest(BaseModel):
    device_id: str
    login_id: str
    password: str
    server: str
    symbol: str = "XAUUSD"


class StartRequest(BaseModel):
    device_id: str
    timeframe: str = "M15"


@app.get("/")
def health():
    return {"status": "ok", "service": "HUNTER MT5 Bridge"}


@app.post("/license/verify")
def verify_license(req: LicenseRequest):
    key = req.license_key.strip().upper()
    if key not in VALID_KEYS:
        raise HTTPException(status_code=403, detail="Invalid license key")
    owner = BOUND_DEVICES.get(key)
    if owner and owner != req.device_id:
        raise HTTPException(status_code=403, detail="License already bound to another device")
    BOUND_DEVICES[key] = req.device_id
    return {"valid": True, "device_id": req.device_id}


@app.post("/mt5/connect")
def connect_mt5(req: ConnectRequest):
    SESSIONS[req.device_id] = {
        "login_id": req.login_id,
        "server": req.server,
        "symbol": req.symbol,
        "running": False,
        "timeframe": "M15",
    }
    return {"connected": True, "symbol": req.symbol}


@app.post("/bot/start")
def start_bot(req: StartRequest):
    sess = SESSIONS.get(req.device_id)
    if not sess:
        raise HTTPException(status_code=400, detail="Connect MT5 account first")
    sess["running"] = True
    sess["timeframe"] = req.timeframe
    return {"running": True, "timeframe": req.timeframe}


@app.post("/bot/stop")
def stop_bot(device_id: str):
    sess = SESSIONS.get(device_id)
    if sess:
        sess["running"] = False
    return {"running": False}
