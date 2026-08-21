"""
WSGI entry point for Gunicorn / Render production server.
Exposes 'app' callable directly.
"""
from app import app, create_app

if __name__ == "__main__":
    app.run()
