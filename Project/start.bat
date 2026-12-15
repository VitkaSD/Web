@echo off
cd /d "%~dp0"
docker info >nul 2>&1 || docker desktop start
docker compose up -d --build --wait || (pause & exit /b 1)
start "" http://localhost:3000
