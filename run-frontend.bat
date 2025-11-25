@echo off
REM Frontend run script
cd /d "%~dp0client"
npm install
npm run dev
