FROM python:3.11-slim-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend

COPY backend/requirements.txt backend/requirements.docker.txt ./
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu \
    && pip install --no-cache-dir -r requirements.docker.txt

COPY backend/ ./
COPY aitraining/ /app/aitraining/

ENV MODEL_ARTIFACTS_ROOT=/app/aitraining
ENV PYTHONUNBUFFERED=1

EXPOSE 5000

# 1 worker: tránh vấn đề fork với TensorFlow; timeout dài cho lần load model đầu tiên
CMD ["gunicorn", "-b", "0.0.0.0:5000", "-w", "1", "--threads", "4", "--timeout", "120", "app:app"]
