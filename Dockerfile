FROM node:22-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build
FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend /app/backend/static ./static
RUN python manage.py collectstatic --noinput
CMD ["sh","-c","python manage.py migrate && python manage.py seed_demo && gunicorn core.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]
