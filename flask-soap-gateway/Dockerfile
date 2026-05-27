FROM python:3.11-slim

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

COPY requirements.txt .

RUN uv pip install --system --no-cache -r requirements.txt

COPY . .

EXPOSE 8001

# En Flask, usamos el servidor de desarrollo para este entorno local
CMD ["flask", "run", "--host=0.0.0.0", "--port=8001"]