import { ProjectFile } from '../types';

export const PROJECT_2_FILES: ProjectFile[] = [
  {
    path: 'app.py',
    name: 'app.py',
    language: 'python',
    description: 'Project 2 Application entry point, Flask app factory, session management, and blueprint registration.',
    content: `"""
Flask API Client Dashboard - Main Application Entry Point
Consumes Project 1 REST APIs with requests service and manages local user sessions.
"""
import os
from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy

from config import get_config
from models import db
from routes.auth import auth_bp
from routes.dashboard import dashboard_bp

def create_app(config_class=None):
    """Application factory pattern for API Client."""
    app = Flask(__name__)
    
    if config_class is None:
        config_class = get_config()
    app.config.from_object(config_class)
    
    # Initialize extensions
    db.init_app(app)
    
    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    
    # Custom error pages
    @app.errorhandler(404)
    def page_not_found(e):
        return render_template("base.html", error_title="404 - Page Not Found", error_message="The requested page does not exist."), 404

    @app.errorhandler(500)
    def internal_error(e):
        return render_template("base.html", error_title="500 - Internal Server Error", error_message="An unexpected system error occurred."), 500

    # Ensure database tables exist
    with app.app_context():
        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()

    return app

# Create production app instance
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=False)
`
  },
  {
    path: 'wsgi.py',
    name: 'wsgi.py',
    language: 'python',
    description: 'Universal WSGI entry point for Gunicorn, Render, and other production hosting platforms.',
    content: `"""
WSGI entry point for Flask API Consumer Client.
Exposes initialized app instance for Gunicorn / Render WSGI servers.
"""
from app import create_app

app = create_app()

if __name__ == "__main__":
    app.run()
`
  },
  {
    path: 'config.py',
    name: 'config.py',
    language: 'python',
    description: 'Configuration module for API Client with API_BASE_URL and local SQLite setup.',
    content: `"""
Configuration module for Flask API Client Application.
Reads Project 1 API Base URL and session keys from environment variables.
"""
import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    """Base Configuration."""
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-client-secret-key-change-in-prod-2026")
    
    # URL pointing to Project 1 (API Provider)
    # In local dev: http://127.0.0.1:5000
    # In Render production: https://your-api-provider.onrender.com
    API_BASE_URL = os.environ.get("API_BASE_URL", "http://127.0.0.1:5000").rstrip("/")
    
    # Local SQLite for Client user account sessions
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
        f"sqlite:///{os.path.join(BASE_DIR, 'instance', 'client.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Requests timeout setting (in seconds)
    API_TIMEOUT = int(os.environ.get("API_TIMEOUT", 10))

class DevelopmentConfig(Config):
    DEBUG = True

class ProductionConfig(Config):
    DEBUG = False

def get_config():
    env = os.environ.get("FLASK_ENV", "production").lower()
    if env == "development":
        return DevelopmentConfig
    return ProductionConfig
`
  },
  {
    path: 'requirements.txt',
    name: 'requirements.txt',
    language: 'text',
    description: 'Python package dependencies for Project 2 API Consumer Client.',
    content: `Flask==3.0.3
Flask-SQLAlchemy==3.1.1
requests==2.32.3
Werkzeug==3.0.3
gunicorn==22.0.0
python-dotenv==1.0.1
`
  },
  {
    path: 'runtime.txt',
    name: 'runtime.txt',
    language: 'text',
    description: 'Python runtime version specification for Render deployment.',
    content: `python-3.11.8
`
  },
  {
    path: 'Procfile',
    name: 'Procfile',
    language: 'text',
    description: 'Process file for production web server execution on Render.',
    content: `web: gunicorn --bind 0.0.0.0:$PORT "app:create_app()"
`
  },
  {
    path: '.gitignore',
    name: '.gitignore',
    language: 'text',
    description: 'Git ignore rules for Project 2 Client application.',
    content: `__pycache__/
*.py[cod]
*$py.class
venv/
.venv/
env/
.env
instance/client.db
*.sqlite3
*.db
.DS_Store
dist/
build/
`
  },
  {
    path: 'models/__init__.py',
    name: 'models/__init__.py',
    language: 'python',
    description: 'Client models initialization.',
    content: `"""Models package for API Client Dashboard."""
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

from models.user import ClientUser

__all__ = ["db", "ClientUser"]
`
  },
  {
    path: 'models/user.py',
    name: 'models/user.py',
    language: 'python',
    description: 'ClientUser model for local dashboard account management.',
    content: `"""
ClientUser model storing local accounts for dashboard access.
"""
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from models import db

class ClientUser(db.Model):
    __tablename__ = "client_users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<ClientUser {self.email}>"
`
  },
  {
    path: 'services/__init__.py',
    name: 'services/__init__.py',
    language: 'python',
    description: 'Services package initialization.',
    content: `"""Services package for API Client."""
from services.api_client import ApiClientService

__all__ = ["ApiClientService"]
`
  },
  {
    path: 'services/api_client.py',
    name: 'services/api_client.py',
    language: 'python',
    description: 'Reusable HTTP API client service encapsulating all requests to Project 1 with error handling.',
    content: `"""
API Client Service communicating with Project 1 (API Provider).
Handles Bearer token transmission, network timeouts, and JSON error parsing.
"""
import requests
from flask import current_app

class ApiClientService:
    @staticmethod
    def _get_base_url():
        return current_app.config.get("API_BASE_URL", "http://127.0.0.1:5000")

    @staticmethod
    def _get_timeout():
        return current_app.config.get("API_TIMEOUT", 10)

    @staticmethod
    def _get_auth_headers(token=None):
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }
        if token:
            headers["Authorization"] = f"Bearer {token}"
        return headers

    @classmethod
    def check_api_health(cls):
        """Pings Project 1 to verify connectivity."""
        url = f"{cls._get_base_url()}/api/features"
        try:
            response = requests.get(url, timeout=4)
            return {
                "online": response.status_code == 200,
                "status_code": response.status_code,
                "message": "Connected to API Provider" if response.status_code == 200 else f"HTTP {response.status_code}"
            }
        except requests.exceptions.RequestException as e:
            return {
                "online": False,
                "status_code": 0,
                "message": "Unable to connect to the API server. Please verify Project 1 is running."
            }

    @classmethod
    def register_api_user(cls, name: str, email: str, password: str):
        """Sends registration request to Project 1."""
        url = f"{cls._get_base_url()}/api/auth/register"
        payload = {"name": name, "email": email, "password": password}
        try:
            res = requests.post(url, json=payload, headers=cls._get_auth_headers(), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.Timeout:
            return {"success": False, "message": "API server request timed out.", "errors": ["Network timeout"]}, 504
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to reach API Provider server.", "errors": [str(e)]}, 503

    @classmethod
    def login_api_user(cls, email: str, password: str):
        """Authenticates with Project 1 and retrieves JWT access token."""
        url = f"{cls._get_base_url()}/api/auth/login"
        payload = {"email": email, "password": password}
        try:
            res = requests.post(url, json=payload, headers=cls._get_auth_headers(), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.Timeout:
            return {"success": False, "message": "API server request timed out.", "errors": ["Network timeout"]}, 504
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to reach API Provider server.", "errors": [str(e)]}, 503

    @classmethod
    def get_features(cls, category=None, status=None, search=None):
        """Fetches all features from Project 1."""
        url = f"{cls._get_base_url()}/api/features"
        params = {}
        if category:
            params["category"] = category
        if status:
            params["status"] = status
        if search:
            params["search"] = search

        try:
            res = requests.get(url, params=params, headers=cls._get_auth_headers(), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.Timeout:
            return {"success": False, "message": "API server request timed out.", "data": []}, 504
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to reach API Provider server.", "data": []}, 503

    @classmethod
    def get_feature_by_id(cls, feature_id: int):
        """Retrieves a single feature from Project 1."""
        url = f"{cls._get_base_url()}/api/features/{feature_id}"
        try:
            res = requests.get(url, headers=cls._get_auth_headers(), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to connect to API server.", "errors": [str(e)]}, 503

    @classmethod
    def create_feature(cls, token: str, title: str, description: str, category: str, status: str):
        """Creates a feature on Project 1 using JWT token."""
        url = f"{cls._get_base_url()}/api/features"
        payload = {
            "title": title,
            "description": description,
            "category": category,
            "status": status
        }
        try:
            res = requests.post(url, json=payload, headers=cls._get_auth_headers(token), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to connect to API server.", "errors": [str(e)]}, 503

    @classmethod
    def update_feature(cls, token: str, feature_id: int, title: str, description: str, category: str, status: str):
        """Updates a feature on Project 1 using JWT token."""
        url = f"{cls._get_base_url()}/api/features/{feature_id}"
        payload = {
            "title": title,
            "description": description,
            "category": category,
            "status": status
        }
        try:
            res = requests.put(url, json=payload, headers=cls._get_auth_headers(token), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to connect to API server.", "errors": [str(e)]}, 503

    @classmethod
    def delete_feature(cls, token: str, feature_id: int):
        """Deletes a feature on Project 1 using JWT token."""
        url = f"{cls._get_base_url()}/api/features/{feature_id}"
        try:
            res = requests.delete(url, headers=cls._get_auth_headers(token), timeout=cls._get_timeout())
            return res.json(), res.status_code
        except requests.exceptions.RequestException as e:
            return {"success": False, "message": "Unable to connect to API server.", "errors": [str(e)]}, 503
`
  },
  {
    path: 'routes/__init__.py',
    name: 'routes/__init__.py',
    language: 'python',
    description: 'Routes package initialization for Project 2.',
    content: `"""Routes package for API Client."""`
  },
  {
    path: 'routes/auth.py',
    name: 'routes/auth.py',
    language: 'python',
    description: 'Local and API provider authentication routes for client users.',
    content: `"""
Authentication routes for API Client application.
Manages both local dashboard session accounts and JWT token acquisition from Project 1.
"""
from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from models import db, ClientUser
from services.api_client import ApiClientService

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    """Register client user locally & auto-provision API account on Project 1."""
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        if not name or not email or not password:
            flash("All fields are required.", "danger")
            return render_template("register.html")

        # 1. Check local client database
        if ClientUser.query.filter_by(email=email).first():
            flash("An account with this email already exists locally.", "warning")
            return render_template("register.html")

        # 2. Create local client user
        local_user = ClientUser(name=name, email=email)
        local_user.set_password(password)
        db.session.add(local_user)
        db.session.commit()

        # 3. Synchronize account with Project 1 API Provider
        api_res, status = ApiClientService.register_api_user(name, email, password)
        if status in [200, 201] and api_res.get("success"):
            jwt_token = api_res.get("data", {}).get("access_token")
            session["jwt_token"] = jwt_token
            flash("Registration successful! Synced with Project 1 API.", "success")
        else:
            # If Project 1 fails or is offline, still let local user proceed with notification
            flash("Registered locally! Please authenticate with API Provider in Dashboard to enable write actions.", "info")

        session["client_user_id"] = local_user.id
        session["client_user_name"] = local_user.name
        session["client_user_email"] = local_user.email

        return redirect(url_for("dashboard.dashboard_view"))

    return render_template("register.html")

@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    """Sign in locally and acquire JWT token from Project 1."""
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        # 1. Authenticate against local client SQLite
        local_user = ClientUser.query.filter_by(email=email).first()
        if not local_user or not local_user.check_password(password):
            flash("Invalid local credentials.", "danger")
            return render_template("login.html")

        session["client_user_id"] = local_user.id
        session["client_user_name"] = local_user.name
        session["client_user_email"] = local_user.email

        # 2. Exchange credentials with Project 1 API Provider for JWT
        api_res, status = ApiClientService.login_api_user(email, password)
        if status == 200 and api_res.get("success"):
            session["jwt_token"] = api_res.get("data", {}).get("access_token")
            flash("Logged in successfully and authenticated with API Provider!", "success")
        else:
            session.pop("jwt_token", None)
            flash("Signed into client, but could not authenticate with Project 1. (API may be offline or password differs).", "warning")

        return redirect(url_for("dashboard.dashboard_view"))

    return render_template("login.html")

@auth_bp.route("/logout")
def logout():
    """Clear all session data and tokens."""
    session.clear()
    flash("You have been signed out.", "info")
    return redirect(url_for("auth.login"))
`
  },
  {
    path: 'routes/dashboard.py',
    name: 'routes/dashboard.py',
    language: 'python',
    description: 'Dashboard views and feature CRUD routes consuming Project 1 APIs.',
    content: `"""
Dashboard and Feature Management Routes.
Protected views executing CRUD operations via Project 1 REST APIs.
"""
from functools import wraps
from flask import Blueprint, render_template, request, redirect, url_for, session, flash, current_app
from services.api_client import ApiClientService

dashboard_bp = Blueprint("dashboard", __name__)

def login_required(f):
    """Decorator ensuring client user is signed in."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if "client_user_id" not in session:
            flash("Please sign in to access this page.", "warning")
            return redirect(url_for("auth.login"))
        return f(*args, **kwargs)
    return decorated_function

@dashboard_bp.route("/")
def index():
    """Landing redirect or public welcome."""
    if "client_user_id" in session:
        return redirect(url_for("dashboard.dashboard_view"))
    return render_template("index.html")

@dashboard_bp.route("/dashboard")
@login_required
def dashboard_view():
    """Main client dashboard displaying live API connection, metrics, and feature list."""
    api_health = ApiClientService.check_api_health()
    api_base_url = current_app.config.get("API_BASE_URL")
    
    # Fetch features from Project 1
    category = request.args.get("category")
    search = request.args.get("search")
    response_data, status_code = ApiClientService.get_features(category=category, search=search)
    
    features = response_data.get("data", []) if status_code == 200 else []
    total_records = len(features)
    has_jwt = bool(session.get("jwt_token"))

    return render_template(
        "dashboard.html",
        api_health=api_health,
        api_base_url=api_base_url,
        features=features,
        total_records=total_records,
        has_jwt=has_jwt
    )

@dashboard_bp.route("/features")
@login_required
def features_list():
    """Dedicated full table view for features."""
    response_data, status_code = ApiClientService.get_features()
    features = response_data.get("data", []) if status_code == 200 else []
    return render_template("features.html", features=features)

@dashboard_bp.route("/features/add", methods=["GET", "POST"])
@login_required
def add_feature():
    """Create a new feature on Project 1."""
    jwt_token = session.get("jwt_token")
    if not jwt_token:
        flash("You need an active API JWT token to create features. Please log in again to sync.", "warning")

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        description = request.form.get("description", "").strip()
        category = request.form.get("category", "General").strip()
        status = request.form.get("status", "active").strip()

        if not title or not description:
            flash("Title and description are required fields.", "danger")
            return render_template("add_feature.html")

        res_data, status_code = ApiClientService.create_feature(
            token=jwt_token,
            title=title,
            description=description,
            category=category,
            status=status
        )

        if status_code == 201 and res_data.get("success"):
            flash(f"Feature '{title}' created successfully on Project 1!", "success")
            return redirect(url_for("dashboard.dashboard_view"))
        elif status_code == 401:
            flash("Session token expired or unauthorized. Please re-login.", "danger")
            return redirect(url_for("auth.login"))
        else:
            err_msg = res_data.get("message") or "Failed to create feature."
            errors = res_data.get("errors", [])
            flash(f"{err_msg} {': '.join(errors) if errors else ''}", "danger")

    return render_template("add_feature.html")

@dashboard_bp.route("/features/edit/<int:feature_id>", methods=["GET", "POST"])
@login_required
def edit_feature(feature_id):
    """Edit an existing feature on Project 1."""
    jwt_token = session.get("jwt_token")

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        description = request.form.get("description", "").strip()
        category = request.form.get("category", "General").strip()
        status = request.form.get("status", "active").strip()

        res_data, status_code = ApiClientService.update_feature(
            token=jwt_token,
            feature_id=feature_id,
            title=title,
            description=description,
            category=category,
            status=status
        )

        if status_code == 200 and res_data.get("success"):
            flash(f"Feature #{feature_id} updated successfully!", "success")
            return redirect(url_for("dashboard.dashboard_view"))
        elif status_code == 401:
            flash("Unauthorized. Your JWT session expired. Please re-login.", "danger")
            return redirect(url_for("auth.login"))
        else:
            flash(res_data.get("message", "Update failed."), "danger")

    # GET request - fetch current data from Project 1
    res_data, status_code = ApiClientService.get_feature_by_id(feature_id)
    if status_code != 200 or not res_data.get("success"):
        flash("Feature not found on API Provider.", "danger")
        return redirect(url_for("dashboard.dashboard_view"))

    feature = res_data.get("data")
    return render_template("edit_feature.html", feature=feature)

@dashboard_bp.route("/features/delete/<int:feature_id>", methods=["POST"])
@login_required
def delete_feature(feature_id):
    """Delete a feature on Project 1."""
    jwt_token = session.get("jwt_token")
    res_data, status_code = ApiClientService.delete_feature(jwt_token, feature_id)

    if status_code == 200 and res_data.get("success"):
        flash(f"Feature #{feature_id} deleted successfully from API Provider.", "success")
    elif status_code == 401:
        flash("Unauthorized. Please log in again.", "danger")
    else:
        flash(res_data.get("message", "Unable to delete feature."), "danger")

    return redirect(url_for("dashboard.dashboard_view"))
`
  },
  {
    path: 'templates/base.html',
    name: 'templates/base.html',
    language: 'html',
    description: 'Base Jinja2 template for Project 2 Client with responsive navbar, badges, and alerts.',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}Flask API Client Dashboard{% endblock %}</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <!-- Custom CSS -->
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
</head>
<body class="bg-light d-flex flex-column min-vh-100">

    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary sticky-top shadow-sm">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="{{ url_for('dashboard.index') }}">
                <span class="badge bg-white text-primary p-2 rounded-circle"><i class="bi bi-display-fill"></i></span>
                <span>API Consumer Client</span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#clientNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="clientNav">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    {% if session.get('client_user_id') %}
                        <li class="nav-item">
                            <a class="nav-link" href="{{ url_for('dashboard.dashboard_view') }}"><i class="bi bi-grid-1x2-fill me-1"></i> Dashboard</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="{{ url_for('dashboard.add_feature') }}"><i class="bi bi-plus-circle-fill me-1"></i> Add Feature</a>
                        </li>
                    {% endif %}
                </ul>
                <div class="d-flex align-items-center gap-2">
                    {% if session.get('client_user_id') %}
                        <span class="badge bg-light text-dark py-2 px-3">
                            <i class="bi bi-person-fill text-primary me-1"></i> {{ session.get('client_user_name') }}
                        </span>
                        <a href="{{ url_for('auth.logout') }}" class="btn btn-outline-light btn-sm">Sign Out</a>
                    {% else %}
                        <a href="{{ url_for('auth.login') }}" class="btn btn-outline-light btn-sm">Sign In</a>
                        <a href="{{ url_for('auth.register') }}" class="btn btn-light text-primary btn-sm fw-semibold">Register</a>
                    {% endif %}
                </div>
            </div>
        </div>
    </nav>

    <!-- Flash Messages -->
    <div class="container mt-3">
        {% with messages = get_flashed_messages(with_categories=true) %}
            {% if messages %}
                {% for category, message in messages %}
                    <div class="alert alert-{{ category }} alert-dismissible fade show shadow-sm" role="alert">
                        <i class="bi bi-bell-fill me-2"></i> {{ message }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                    </div>
                {% endfor %}
            {% endif %}
        {% endwith %}
    </div>

    <!-- Main Body Container -->
    <main class="container my-4 flex-grow-1">
        {% if error_title %}
            <div class="card border-danger shadow-sm text-center py-5">
                <div class="card-body">
                    <h3 class="text-danger fw-bold">{{ error_title }}</h3>
                    <p class="text-muted">{{ error_message }}</p>
                    <a href="{{ url_for('dashboard.index') }}" class="btn btn-primary mt-2">Return Home</a>
                </div>
            </div>
        {% else %}
            {% block content %}{% endblock %}
        {% endif %}
    </main>

    <!-- Footer -->
    <footer class="bg-white border-top py-4 text-center text-muted mt-auto">
        <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
                <p class="mb-0 fw-semibold text-dark">Flask API Client &copy; 2026</p>
                <small>Consumes Project 1 REST APIs with Session Auth & Requests.</small>
            </div>
            <div class="small">
                <span>API Status: </span>
                <span class="badge bg-success-subtle text-success">Live Integration</span>
            </div>
        </div>
    </footer>

    <!-- Bootstrap 5 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="{{ url_for('static', filename='js/main.js') }}"></script>
</body>
</html>
`
  },
  {
    path: 'templates/index.html',
    name: 'templates/index.html',
    language: 'html',
    description: 'Project 2 Client welcome landing page.',
    content: `{% extends "base.html" %}

{% block title %}Flask API Client - Welcome{% endblock %}

{% block content %}
<div class="p-5 mb-4 bg-white rounded-3 shadow-sm border">
    <div class="container-fluid py-2">
        <span class="badge bg-primary mb-2">Client Application</span>
        <h1 class="display-6 fw-bold text-dark">API Consumer Dashboard</h1>
        <p class="col-md-8 fs-6 text-muted">
            A dedicated client web portal connecting to the Flask REST API Provider.
            Authenticate, view live data streams, and perform end-to-end CRUD operations securely with JWT.
        </p>
        <div class="d-flex flex-wrap gap-2 mt-4">
            <a href="{{ url_for('auth.login') }}" class="btn btn-primary btn-lg px-4">
                <i class="bi bi-box-arrow-in-right me-1"></i> Sign In to Dashboard
            </a>
            <a href="{{ url_for('auth.register') }}" class="btn btn-outline-primary btn-lg px-4">
                <i class="bi bi-person-plus me-1"></i> Create Client Account
            </a>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/login.html',
    name: 'templates/login.html',
    language: 'html',
    description: 'Client login form.',
    content: `{% extends "base.html" %}

{% block title %}Client Login - API Consumer{% endblock %}

{% block content %}
<div class="row justify-content-center py-4">
    <div class="col-md-5">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="text-center mb-4">
                    <span class="badge bg-primary-subtle text-primary p-3 rounded-circle mb-2">
                        <i class="bi bi-door-open fs-3"></i>
                    </span>
                    <h3 class="fw-bold">Client Sign In</h3>
                    <p class="text-muted small">Sign into your dashboard and authenticate with API Provider</p>
                </div>
                <form method="POST" action="{{ url_for('auth.login') }}">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Email address</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                            <input type="email" name="email" class="form-control" placeholder="user@example.com" required autofocus>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Password</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-key"></i></span>
                            <input type="password" name="password" class="form-control" placeholder="••••••••" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold">
                        <i class="bi bi-box-arrow-in-right me-1"></i> Sign In
                    </button>
                </form>
                <div class="text-center mt-4">
                    <p class="text-muted small mb-0">Need an account? <a href="{{ url_for('auth.register') }}" class="text-decoration-none">Register here</a></p>
                </div>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/register.html',
    name: 'templates/register.html',
    language: 'html',
    description: 'Client user registration form.',
    content: `{% extends "base.html" %}

{% block title %}Register - Flask API Client{% endblock %}

{% block content %}
<div class="row justify-content-center py-4">
    <div class="col-md-5">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="text-center mb-4">
                    <span class="badge bg-primary-subtle text-primary p-3 rounded-circle mb-2">
                        <i class="bi bi-person-plus fs-3"></i>
                    </span>
                    <h3 class="fw-bold">Create Client Account</h3>
                    <p class="text-muted small">Creates local dashboard session and syncs with API Provider</p>
                </div>
                <form method="POST" action="{{ url_for('auth.register') }}">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Full Name</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-person"></i></span>
                            <input type="text" name="name" class="form-control" placeholder="Jane Doe" required autofocus>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Email address</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                            <input type="email" name="email" class="form-control" placeholder="jane@example.com" required>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Password</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-key"></i></span>
                            <input type="password" name="password" class="form-control" placeholder="At least 6 characters" minlength="6" required>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold">
                        <i class="bi bi-check-circle me-1"></i> Register & Sync
                    </button>
                </form>
                <div class="text-center mt-4">
                    <p class="text-muted small mb-0">Already registered? <a href="{{ url_for('auth.login') }}" class="text-decoration-none">Sign in here</a></p>
                </div>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/dashboard.html',
    name: 'templates/dashboard.html',
    language: 'html',
    description: 'Main consumer dashboard with connection monitor, stats, feature management table, and action modals.',
    content: `{% extends "base.html" %}

{% block title %}Dashboard - Flask API Client{% endblock %}

{% block content %}
<!-- Top Header & Connection Bar -->
<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-1">Client Dashboard</h2>
        <p class="text-muted mb-0">Welcome back, <strong>{{ session.get('client_user_name') }}</strong>!</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ url_for('dashboard.dashboard_view') }}" class="btn btn-outline-secondary">
            <i class="bi bi-arrow-clockwise me-1"></i> Refresh Data
        </a>
        <a href="{{ url_for('dashboard.add_feature') }}" class="btn btn-primary">
            <i class="bi bi-plus-lg me-1"></i> Create New Record
        </a>
    </div>
</div>

<!-- API Provider Connection Status Card -->
<div class="card border-0 shadow-sm mb-4">
    <div class="card-body p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div class="d-flex align-items-center gap-3">
            <div class="p-2 rounded-circle {{ 'bg-success-subtle text-success' if api_health.online else 'bg-danger-subtle text-danger' }}">
                <i class="bi {{ 'bi-check-circle-fill' if api_health.online else 'bi-exclamation-triangle-fill' }} fs-4"></i>
            </div>
            <div>
                <h6 class="mb-0 fw-bold">API Provider Connection: 
                    {% if api_health.online %}
                        <span class="text-success">Connected</span>
                    {% else %}
                        <span class="text-danger">Offline / Unreachable</span>
                    {% endif %}
                </h6>
                <small class="text-muted font-monospace">Endpoint: {{ api_base_url }}</small>
            </div>
        </div>
        <div class="d-flex align-items-center gap-2">
            {% if has_jwt %}
                <span class="badge bg-success-subtle text-success border border-success-subtle py-2 px-3">
                    <i class="bi bi-shield-check me-1"></i> JWT Token Active
                </span>
            {% else %}
                <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle py-2 px-3">
                    <i class="bi bi-shield-x me-1"></i> No JWT Token (Read Only)
                </span>
            {% endif %}
        </div>
    </div>
</div>

<!-- Metrics Row -->
<div class="row g-3 mb-4">
    <div class="col-md-6">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-3 d-flex align-items-center justify-content-between">
                <div>
                    <span class="text-muted small text-uppercase fw-semibold">Records Fetched from API</span>
                    <h3 class="fw-bold mb-0 text-primary">{{ total_records }}</h3>
                </div>
                <div class="bg-primary-subtle text-primary p-3 rounded-3">
                    <i class="bi bi-cloud-download-fill fs-3"></i>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-6">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-3 d-flex align-items-center justify-content-between">
                <div>
                    <span class="text-muted small text-uppercase fw-semibold">Local Client User</span>
                    <h5 class="fw-bold mb-0 text-dark">{{ session.get('client_user_email') }}</h5>
                </div>
                <div class="bg-secondary-subtle text-secondary p-3 rounded-3">
                    <i class="bi bi-person-badge fs-3"></i>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Feature Records Table -->
<div class="card shadow-sm border-0">
    <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 class="mb-0 fw-bold"><i class="bi bi-table me-2 text-primary"></i> Live Feature Records (from Project 1)</h5>
        <span class="badge bg-light text-dark border">{{ total_records }} Record(s)</span>
    </div>
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th style="width: 70px;">ID</th>
                        <th>Title & Description</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Created At</th>
                        <th class="text-end" style="width: 160px;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {% if features %}
                        {% for item in features %}
                            <tr>
                                <td><span class="badge bg-secondary font-monospace">#{{ item.id }}</span></td>
                                <td>
                                    <div class="fw-bold text-dark">{{ item.title }}</div>
                                    <div class="text-muted small text-truncate" style="max-width: 380px;">{{ item.description }}</div>
                                </td>
                                <td><span class="badge bg-info-subtle text-info-emphasis">{{ item.category }}</span></td>
                                <td>
                                    {% if item.status == 'active' %}
                                        <span class="badge bg-success">Active</span>
                                    {% elif item.status == 'pending' %}
                                        <span class="badge bg-warning text-dark">Pending</span>
                                    {% else %}
                                        <span class="badge bg-secondary">{{ item.status }}</span>
                                    {% endif %}
                                </td>
                                <td class="text-muted small">{{ item.created_at[:16] if item.created_at else 'N/A' }}</td>
                                <td class="text-end">
                                    <div class="btn-group btn-group-sm">
                                        <a href="{{ url_for('dashboard.edit_feature', feature_id=item.id) }}" class="btn btn-outline-primary" title="Edit Record">
                                            <i class="bi bi-pencil"></i>
                                        </a>
                                        <button type="button" class="btn btn-outline-danger" data-bs-toggle="modal" data-bs-target="#deleteModal{{ item.id }}" title="Delete Record">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </div>

                                    <!-- Delete Confirmation Modal -->
                                    <div class="modal fade text-start" id="deleteModal{{ item.id }}" tabindex="-1">
                                        <div class="modal-dialog modal-dialog-centered">
                                            <div class="modal-content">
                                                <div class="modal-header">
                                                    <h5 class="modal-title fw-bold text-danger"><i class="bi bi-exclamation-triangle-fill me-2"></i> Confirm Delete</h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                                </div>
                                                <div class="modal-body">
                                                    <p>Are you sure you want to delete feature <strong>#{{ item.id }} - {{ item.title }}</strong>?</p>
                                                    <p class="text-muted small mb-0">This will send an authenticated <code>DELETE /api/features/{{ item.id }}</code> request to Project 1.</p>
                                                </div>
                                                <div class="modal-footer">
                                                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                                                    <form method="POST" action="{{ url_for('dashboard.delete_feature', feature_id=item.id) }}">
                                                        <button type="submit" class="btn btn-danger">Confirm Delete</button>
                                                    </form>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        {% endfor %}
                    {% else %}
                        <tr>
                            <td colspan="6" class="text-center py-5 text-muted">
                                <i class="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
                                <h6 class="fw-bold">No feature records found</h6>
                                <p class="small mb-3">Create your first record or ensure Project 1 API Provider is running.</p>
                                <a href="{{ url_for('dashboard.add_feature') }}" class="btn btn-primary btn-sm">
                                    <i class="bi bi-plus-lg me-1"></i> Add New Record
                                </a>
                            </td>
                        </tr>
                    {% endif %}
                </tbody>
            </table>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/add_feature.html',
    name: 'templates/add_feature.html',
    language: 'html',
    description: 'Add new feature form sending POST request to Project 1.',
    content: `{% extends "base.html" %}

{% block title %}Add Feature - Flask API Client{% endblock %}

{% block content %}
<div class="row justify-content-center">
    <div class="col-md-7">
        <div class="card border-0 shadow-sm">
            <div class="card-header bg-white py-3">
                <div class="d-flex align-items-center justify-content-between">
                    <h5 class="mb-0 fw-bold"><i class="bi bi-plus-circle text-primary me-2"></i> Add New Feature Record</h5>
                    <a href="{{ url_for('dashboard.dashboard_view') }}" class="btn btn-outline-secondary btn-sm">Back to Dashboard</a>
                </div>
            </div>
            <div class="card-body p-4">
                <p class="text-muted small mb-4">This form submits data via <code>POST /api/features</code> with your session JWT token.</p>
                <form method="POST" action="{{ url_for('dashboard.add_feature') }}">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Feature Title <span class="text-danger">*</span></label>
                        <input type="text" name="title" class="form-control" placeholder="e.g. Automated Email Alerts" required autofocus>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Description <span class="text-danger">*</span></label>
                        <textarea name="description" rows="3" class="form-control" placeholder="Detailed description of the feature..." required></textarea>
                    </div>
                    <div class="row g-3 mb-4">
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Category</label>
                            <select name="category" class="form-select">
                                <option value="General" selected>General</option>
                                <option value="Authentication">Authentication</option>
                                <option value="Security">Security</option>
                                <option value="Integrations">Integrations</option>
                                <option value="Analytics">Analytics</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Status</label>
                            <select name="status" class="form-select">
                                <option value="active" selected>Active</option>
                                <option value="pending">Pending</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                    </div>
                    <div class="d-flex justify-content-end gap-2">
                        <a href="{{ url_for('dashboard.dashboard_view') }}" class="btn btn-secondary">Cancel</a>
                        <button type="submit" class="btn btn-primary fw-semibold">
                            <i class="bi bi-check-lg me-1"></i> Submit to API Provider
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/edit_feature.html',
    name: 'templates/edit_feature.html',
    language: 'html',
    description: 'Edit feature form sending PUT request to Project 1.',
    content: `{% extends "base.html" %}

{% block title %}Edit Feature - Flask API Client{% endblock %}

{% block content %}
<div class="row justify-content-center">
    <div class="col-md-7">
        <div class="card border-0 shadow-sm">
            <div class="card-header bg-white py-3">
                <div class="d-flex align-items-center justify-content-between">
                    <h5 class="mb-0 fw-bold"><i class="bi bi-pencil-square text-primary me-2"></i> Edit Feature Record #{{ feature.id }}</h5>
                    <a href="{{ url_for('dashboard.dashboard_view') }}" class="btn btn-outline-secondary btn-sm">Back</a>
                </div>
            </div>
            <div class="card-body p-4">
                <p class="text-muted small mb-4">Updates will be dispatched to <code>PUT /api/features/{{ feature.id }}</code> with your JWT token.</p>
                <form method="POST" action="{{ url_for('dashboard.edit_feature', feature_id=feature.id) }}">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Feature Title</label>
                        <input type="text" name="title" class="form-control" value="{{ feature.title }}" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Description</label>
                        <textarea name="description" rows="3" class="form-control" required>{{ feature.description }}</textarea>
                    </div>
                    <div class="row g-3 mb-4">
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Category</label>
                            <select name="category" class="form-select">
                                <option value="General" {% if feature.category == 'General' %}selected{% endif %}>General</option>
                                <option value="Authentication" {% if feature.category == 'Authentication' %}selected{% endif %}>Authentication</option>
                                <option value="Security" {% if feature.category == 'Security' %}selected{% endif %}>Security</option>
                                <option value="Integrations" {% if feature.category == 'Integrations' %}selected{% endif %}>Integrations</option>
                                <option value="Analytics" {% if feature.category == 'Analytics' %}selected{% endif %}>Analytics</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Status</label>
                            <select name="status" class="form-select">
                                <option value="active" {% if feature.status == 'active' %}selected{% endif %}>Active</option>
                                <option value="pending" {% if feature.status == 'pending' %}selected{% endif %}>Pending</option>
                                <option value="archived" {% if feature.status == 'archived' %}selected{% endif %}>Archived</option>
                            </select>
                        </div>
                    </div>
                    <div class="d-flex justify-content-end gap-2">
                        <a href="{{ url_for('dashboard.dashboard_view') }}" class="btn btn-secondary">Cancel</a>
                        <button type="submit" class="btn btn-primary fw-semibold">
                            <i class="bi bi-save me-1"></i> Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'templates/features.html',
    name: 'templates/features.html',
    language: 'html',
    description: 'Dedicated features view.',
    content: `{% extends "base.html" %}

{% block title %}All Features - Flask API Client{% endblock %}

{% block content %}
<div class="d-flex justify-content-between align-items-center mb-4">
    <h2 class="fw-bold mb-0">Feature Catalog</h2>
    <a href="{{ url_for('dashboard.add_feature') }}" class="btn btn-primary btn-sm">
        <i class="bi bi-plus-lg me-1"></i> Add Feature
    </a>
</div>

<div class="card shadow-sm border-0">
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Created At</th>
                    </tr>
                </thead>
                <tbody>
                    {% for item in features %}
                    <tr>
                        <td>#{{ item.id }}</td>
                        <td class="fw-bold">{{ item.title }}</td>
                        <td><span class="badge bg-light text-dark border">{{ item.category }}</span></td>
                        <td><span class="badge bg-success">{{ item.status }}</span></td>
                        <td class="text-muted small">{{ item.created_at }}</td>
                    </tr>
                    {% else %}
                    <tr>
                        <td colspan="5" class="text-center py-4 text-muted">No features found.</td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    path: 'static/css/style.css',
    name: 'static/css/style.css',
    language: 'css',
    description: 'Custom styling for Project 2 Client application.',
    content: `/* Custom styling for Flask API Client */
:root {
    --bs-primary: #0d6efd;
}

body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.table th {
    font-weight: 600;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}

.card {
    transition: box-shadow 0.2s ease-in-out;
}
`
  },
  {
    path: 'static/js/main.js',
    name: 'static/js/main.js',
    language: 'javascript',
    description: 'JavaScript logic for Client alerts and interactive modal triggers.',
    content: `// Main JavaScript for Flask API Client
document.addEventListener("DOMContentLoaded", function() {
    // Auto-dismiss standard alerts
    const alerts = document.querySelectorAll('.alert:not(.alert-permanent)');
    alerts.forEach(function(alert) {
        setTimeout(function() {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });
});
`
  },
  {
    path: 'README.md',
    name: 'README.md',
    language: 'markdown',
    description: 'Full Project 2 documentation with local setup, API connection settings, and Render deployment.',
    content: `# Flask API Client Dashboard (Project 2)

A dedicated client web portal built with **Python, Flask, SQLite, Requests, and Bootstrap 5** that connects to and consumes **Flask REST API Provider (Project 1)**.

---

## Features
- **Local User Authentication**: Separate client user account registration and login.
- **Project 1 API Integration**: Sends HTTP requests with \`requests\` library and Bearer JWT tokens.
- **Complete Feature Management**: View, create, update, and delete records hosted on Project 1.
- **Connection Monitor**: Live indicator for Project 1 API availability.
- **Graceful Error Handling**: User-friendly alerts for timeouts, 404s, 401s, and network outages.
- **Render Ready**: Configured for instant deployment as a separate Web Service.

---

## Project Structure
\`\`\`text
api_client/
├── app.py
├── config.py
├── requirements.txt
├── runtime.txt
├── Procfile
├── .gitignore
├── README.md
├── instance/
│   └── client.db
├── models/
│   ├── __init__.py
│   └── user.py
├── routes/
│   ├── __init__.py
│   ├── auth.py
│   └── dashboard.py
├── services/
│   ├── __init__.py
│   └── api_client.py
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── features.html
│   ├── add_feature.html
│   └── edit_feature.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── main.js
\`\`\`

---

## Local Setup & Installation

### 1. Create and Activate Virtual Environment
\`\`\`bash
# macOS/Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\\Scripts\\activate
\`\`\`

### 2. Install Dependencies
\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 3. Configure API_BASE_URL (Points to Project 1)
\`\`\`bash
# For local testing when Project 1 runs on port 5000:
export API_BASE_URL="http://127.0.0.1:5000"
\`\`\`

### 4. Run the Client Application
\`\`\`bash
python app.py
\`\`\`
The client dashboard will start on \`http://127.0.0.1:5001\`.

---

## GitHub Push Commands
\`\`\`bash
git init
git add .
git commit -m "Initial commit - Flask API Client Dashboard"
git branch -M main
git remote add origin YOUR_CLIENT_GITHUB_REPOSITORY_URL
git push -u origin main
\`\`\`

---

## Render Deployment Instructions
1. Log in to [Render](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository (\`api_client\`).
4. Configure service settings:
   - **Name**: \`flask-api-client\`
   - **Runtime**: \`Python 3\`
   - **Build Command**: \`pip install -r requirements.txt\`
   - **Start Command**: \`gunicorn --bind 0.0.0.0:$PORT "app:create_app()"\`
5. Add Environment Variables:
   - \`SECRET_KEY\`: \`<your_random_secret_key>\`
   - \`API_BASE_URL\`: \`https://your-api-provider.onrender.com\` (URL from Project 1)
   - \`FLASK_ENV\`: \`production\`
6. Click **Deploy Web Service**.
`
  }
];
