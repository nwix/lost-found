from fastapi import FastAPI
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any
import re
import string
import os
import math
import hashlib

app = FastAPI()

class FeaturesRequest(BaseModel):
    image_url: str

class Embedding(BaseModel):
    model: str | None = None
    dim: int | None = None
    vector: list[float]
    l2_norm: float | None = None

class Candidate(BaseModel):
    candidate_id: int
    embedding: Embedding
    meta: dict | None = None

class MatchRequest(BaseModel):
    pivot_embedding: Embedding
    candidates: list[Candidate]
    pivot_meta: Optional[Dict[str, Any]] = None

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/features/extract")
def extract_features(req: FeaturesRequest):
    path = req.image_url
    if not os.path.exists(path) or not os.path.isfile(path):
        vec = [0.0] * 32
        l2 = 0.0
        return {"model": "SHA256-Feature32", "dim": len(vec), "vector": vec, "l2_norm": l2}
    try:
        with open(path, "rb") as f:
            data = f.read()
        h = hashlib.sha256(data).digest()  # 32 bytes
        # Map bytes to floats in [0,1]
        vec = [b / 255.0 for b in h]
        l2 = math.sqrt(sum(x * x for x in vec))
        return {"model": "SHA256-Feature32", "dim": len(vec), "vector": vec, "l2_norm": l2}
    except Exception:
        vec = [0.0] * 32
        return {"model": "SHA256-Feature32", "dim": len(vec), "vector": vec, "l2_norm": 0.0}

@app.post("/match/object")
def match_object(req: MatchRequest):
    pv = [float(x) for x in req.pivot_embedding.vector]
    norm_pv = math.sqrt(sum(x * x for x in pv))
    results = []
    
    def zone_score(z1, z2):
        if z1 is None or z2 is None:
            return 0.0
        return 1.0 if str(z1) == str(z2) else 0.0
    
    def parse_dt(s: Optional[str]) -> Optional[datetime]:
        if not s:
            return None
        # Try common formats
        for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M:%S.%f", "%Y-%m-%dT%H:%M:%S.%fZ"):
            try:
                return datetime.strptime(s, fmt)
            except Exception:
                continue
        try:
            return datetime.fromisoformat(s)
        except Exception:
            return None
    
    def time_score(t1s: Optional[str], t2s: Optional[str]) -> float:
        t1 = parse_dt(t1s)
        t2 = parse_dt(t2s)
        if not t1 or not t2:
            return 0.0
        diff_hours = abs((t1 - t2).total_seconds()) / 3600.0
        if diff_hours < 1.0:
            return 1.0
        max_hours = 24.0 * 7.0
        if diff_hours > max_hours:
            return 0.0
        return 1.0 - (diff_hours / max_hours)
    
    weights = {"image": 0.40, "text": 0.35, "zone": 0.15, "time": 0.10}
    pivot_desc = None
    pivot_zone = None
    pivot_time = None
    if req.pivot_meta:
        pivot_desc = req.pivot_meta.get("description")
        pivot_zone = req.pivot_meta.get("zone") or req.pivot_meta.get("zone_id")
        pivot_time = req.pivot_meta.get("heure") or req.pivot_meta.get("occurred_at")
    
    STOPWORDS = set([
        "le","la","les","un","une","des","du","de","d","et","est","a","il","elle",
        "pour","avec","sans","sur","sous","dans","ce","cette","ces","mon","ma","mes",
        "son","sa","ses","notre","votre","leur","qui","que","quoi","dont","ou","mais",
        "donc","or","ni","car","je","tu","nous","vous","ils","elles","au","aux"
    ])
    def clean_tokens(text: Optional[str]):
        if not text:
            return set()
        t = text.lower().translate(str.maketrans('', '', string.punctuation))
        toks = [w for w in re.split(r"\s+", t.strip()) if w and w not in STOPWORDS]
        return set(toks)
    def jaccard_similarity(t1: set, t2: set) -> float:
        if not t1 or not t2:
            return 0.0
        inter = t1.intersection(t2)
        union = t1.union(t2)
        if not union:
            return 0.0
        return len(inter) / len(union)
    
    for c in req.candidates:
        cv = [float(x) for x in c.embedding.vector]
        dot = sum(a * b for a, b in zip(pv, cv))
        norm_cv = math.sqrt(sum(x * x for x in cv))
        image_score = 0.0
        if norm_pv > 0 and norm_cv > 0:
            image_score = dot / (norm_pv * norm_cv)
        
        cand_meta = c.meta or {}
        cand_desc = cand_meta.get("description")
        cand_zone = cand_meta.get("zone") or cand_meta.get("zone_id")
        cand_time = cand_meta.get("heure") or cand_meta.get("occurred_at")
        
        text_score = 0.0
        if pivot_desc and cand_desc:
            t1 = clean_tokens(str(pivot_desc))
            t2 = clean_tokens(str(cand_desc))
            text_score = jaccard_similarity(t1, t2)
        
        z_score = zone_score(pivot_zone, cand_zone)
        t_score = time_score(pivot_time, cand_time)
        
        total = (
            weights["image"] * float(image_score) +
            weights["text"] * float(text_score) +
            weights["zone"] * float(z_score) +
            weights["time"] * float(t_score)
        )
        results.append({
            "candidate_id": c.candidate_id,
            "score": float(total),
            "explanation": {
                "image_score": float(image_score),
                "text_score": float(text_score),
                "zone_score": float(z_score),
                "time_score": float(t_score)
            }
        })
    results.sort(key=lambda x: x["score"], reverse=True)
    return {"topK": results[:20]}
