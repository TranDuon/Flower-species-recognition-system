"""Gemini-backed flower encyclopedia JSON (server-side key only)."""

from __future__ import annotations

import json
import logging
import os
import re

logger = logging.getLogger(__name__)

try:
    import google.generativeai as genai
except ImportError:  # pragma: no cover
    genai = None


DEFAULT_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.0-flash")


def build_prompt(flower_name: str) -> str:
    # Prompt yêu cầu Gemini trả về 100% tiếng Việt + chỉ JSON (không markdown/text khác).
    return f"""Viết thông tin chi tiết về loài hoa: {flower_name}.

Yêu cầu:
- Trả về hoàn toàn bằng tiếng Việt
- Văn phong tự nhiên, dễ hiểu
- Ngắn gọn nhưng đầy đủ thông tin

Trả về đúng định dạng JSON sau:

{{
  "common_name": "",
  "scientific_name": "",
  "description": "",
  "habitat": "",
  "care": {{
    "watering": "",
    "sunlight": "",
    "soil": ""
  }},
  "meaning": ""
}}

Không được thêm bất kỳ text nào ngoài JSON."""


def strip_code_fence(text: str) -> str:
    t = text.strip()
    if t.startswith("```"):
        t = re.sub(r"^```(?:json)?\s*", "", t, flags=re.IGNORECASE)
        t = re.sub(r"\s*```\s*$", "", t)
    return t.strip()


def normalize_flower_dict(data: dict, query_name: str) -> dict:
    care_in = data.get("care") if isinstance(data.get("care"), dict) else {}
    return {
        "common_name": str(data.get("common_name") or query_name).strip(),
        "scientific_name": str(data.get("scientific_name") or "").strip(),
        "description": str(data.get("description") or "").strip(),
        "habitat": str(data.get("habitat") or "").strip(),
        "care": {
            "watering": str(care_in.get("watering") or "").strip(),
            "sunlight": str(care_in.get("sunlight") or "").strip(),
            "soil": str(care_in.get("soil") or "").strip(),
        },
        "meaning": str(data.get("meaning") or "").strip(),
    }


def fetch_flower_from_gemini(flower_name: str) -> dict:
    if genai is None:
        raise RuntimeError("google-generativeai is not installed")

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(DEFAULT_MODEL)

    response = model.generate_content(
        build_prompt(flower_name),
        generation_config={
            "temperature": 0.35,
            "max_output_tokens": 2048,
        },
    )

    try:
        raw_text = response.text
    except ValueError as e:
        raise ValueError("Blocked or empty Gemini response") from e

    if not raw_text:
        raise ValueError("Empty response from Gemini")

    cleaned = strip_code_fence(raw_text)
    try:
        raw = json.loads(cleaned)
    except json.JSONDecodeError as e:
        logger.warning("Gemini JSON parse failed: %s | snippet=%s", e, cleaned[:300])
        raise ValueError("Model returned invalid JSON") from e

    if not isinstance(raw, dict):
        raise ValueError("Expected JSON object")

    return normalize_flower_dict(raw, flower_name)
