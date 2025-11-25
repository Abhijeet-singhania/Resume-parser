@echo off
REM Backend run script
cd /d "%~dp0server"
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations candidates
python manage.py migrate
python manage.py runserver
