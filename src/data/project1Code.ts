import { ProjectFile } from '../types';

export const PROJECT_1_FILES: ProjectFile[] = [
  {
    path: 'app.py',
    name: 'app.py',
    language: 'python',
    description: 'Application entry point, Flask app factory, extension initialization, blueprint registration, and global error handlers.',
    content: `"""
Flask REST API Provider - Main Application Entry Point
Production-ready API system with Flask-SQLAlchemy, Flask-JWT-Extended, and Flask-CORS.
"""
import os
from flask import Flask, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from config import get_config
from models import db
from routes.auth import auth_bp
from routes.api import api_bp
from routes.dashboard import dashboard_bp

def create_app(config_class=None):
    """Application factory pattern."""
    app = Flask(__name__)
    
    # Load configuration
    if config_class is None:
        config_class = get_config()
    app.config.from_object(config_class)
    
    # Initialize extensions
    db.init_app(app)
    jwt = JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Register blueprints
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(api_bp, url_prefix="/api")
    
    # JWT error handlers
    @jwt.unauthorized_loader
    def unauthorized_callback(callback):
        return jsonify({
            "success": False,
            "message": "Authorization token is missing or unauthorized.",
            "errors": ["Authorization header missing or token format invalid."]
        }), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(callback):
        return jsonify({
            "success": False,
            "message": "Signature verification failed or token is malformed.",
            "errors": [callback]
        }), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            "success": False,
            "message": "The token has expired. Please log in again.",
            "errors": ["Token expired."]
        }), 401

    # Global HTTP error handlers
    @app.errorhandler(400)
    def bad_request_error(error):
        return jsonify({
            "success": False,
            "message": "Bad Request. Please check your input data.",
            "errors": [str(error.description) if hasattr(error, 'description') else "Invalid request"]
        }), 400

    @app.errorhandler(404)
    def not_found_error(error):
        return jsonify({
            "success": False,
            "message": "Resource or endpoint not found.",
            "errors": ["The requested URL was not found on this server."]
        }), 404

    @app.errorhandler(405)
    def method_not_allowed_error(error):
        return jsonify({
            "success": False,
            "message": "HTTP Method not allowed for this endpoint.",
            "errors": ["Method not allowed"]
        }), 405

    @app.errorhandler(500)
    def internal_server_error(error):
        return jsonify({
            "success": False,
            "message": "Internal server error occurred.",
            "errors": ["An unexpected error occurred on the server."]
        }), 500

    # Ensure database tables exist
    with app.app_context():
        # Ensure instance directory exists
        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()

    return app

# Create production app instance
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
`
  },
  {
    path: 'wsgi.py',
    name: 'wsgi.py',
    language: 'python',
    description: 'Universal WSGI entry point for Gunicorn, Render, and other production hosting platforms.',
    content: `"""
WSGI entry point for Flask REST API Provider.
Exposes the initialized app instance for Gunicorn / Render WSGI servers.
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
    description: 'Centralized environment and configuration settings for development, testing, and production.',
    content: `"""
Configuration module for Flask REST API Provider.
Loads secrets safely from environment variables with sensible defaults.
"""
import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    """Base Configuration."""
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-api-provider-secret-key-change-in-prod-2026")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "dev-jwt-secret-key-change-in-prod-2026")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.environ.get("JWT_EXPIRES_HOURS", 24)))
    
    # SQLite Database configuration
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
        f"sqlite:///{os.path.join(BASE_DIR, 'instance', 'database.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JSON formatting
    JSON_SORT_KEYS = False

class DevelopmentConfig(Config):
    """Development configuration."""
    DEBUG = True

class ProductionConfig(Config):
    """Production configuration for Render."""
    DEBUG = False

def get_config():
    """Returns appropriate config class based on FLASK_ENV."""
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
    description: 'Python package dependencies for Project 1 API Provider.',
    content: `Flask==3.0.3
Flask-SQLAlchemy==3.1.1
Flask-JWT-Extended==4.6.0
Flask-CORS==4.0.1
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
    description: 'Git ignore rules for Python, SQLite databases, and virtual environments.',
    content: `__pycache__/
*.py[cod]
*$py.class
venv/
.venv/
env/
.env
instance/database.db
*.sqlite3
*.db
.DS_Store
dist/
build/
*.egg-info/
`
  },
  {
    path: 'models/__init__.py',
    name: 'models/__init__.py',
    language: 'python',
    description: 'Database initialization and model exports.',
    content: `"""
Models package initialization for Flask REST API Provider.
"""
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

from models.user import User
from models.api_data import Feature

__all__ = ["db", "User", "Feature"]
`
  },
  {
    path: 'models/user.py',
    name: 'models/user.py',
    language: 'python',
    description: 'User SQLAlchemy model with secure password hashing and verification.',
    content: `"""
User model representing API accounts and administrators.
"""
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from models import db

class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    features = db.relationship("Feature", backref="creator", lazy=True, cascade="all, delete-orphan")

    def set_password(self, password: str) -> None:
        """Hashes password using Werkzeug generate_password_hash."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        """Verifies candidate password against stored hash."""
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        """Serializes user for API responses (never exposes password_hash)."""
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

    def __repr__(self):
        return f"<User {self.email}>"
`
  },
  {
    path: 'models/api_data.py',
    name: 'models/api_data.py',
    language: 'python',
    description: 'Main business data model (Feature) representing CRUD entity records.',
    content: `"""
Feature model representing primary business domain entities managed by the API.
"""
from datetime import datetime
from models import db

class Feature(db.Model):
    __tablename__ = "features"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(80), nullable=False, default="General")
    status = db.Column(db.String(50), nullable=False, default="active")
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    def to_dict(self):
        """Standard JSON dictionary representation."""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "status": self.status,
            "user_id": self.user_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

    def __repr__(self):
        return f"<Feature id={self.id} title='{self.title}'>"
`
  },
  {
    path: 'services/__init__.py',
    name: 'services/__init__.py',
    language: 'python',
    description: 'Services package initialization.',
    content: `"""Services package for API Provider."""
from services.api_service import FeatureService, UserService

__all__ = ["FeatureService", "UserService"]
`
  },
  {
    path: 'services/api_service.py',
    name: 'services/api_service.py',
    language: 'python',
    description: 'Business logic layer encapsulating database queries, validations, and model mutations.',
    content: `"""
Business logic service layer separating routes from database operations.
"""
import re
from datetime import datetime
from models import db, User, Feature

EMAIL_REGEX = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'

class UserService:
    @staticmethod
    def validate_email(email: str) -> bool:
        if not email or not isinstance(email, str):
            return False
        return bool(re.match(EMAIL_REGEX, email.strip()))

    @staticmethod
    def create_user(name: str, email: str, password: str):
        name = name.strip() if name else ""
        email = email.strip().lower() if email else ""

        if not name:
            return None, ["Name is required."]
        if not email or not UserService.validate_email(email):
            return None, ["A valid email address is required."]
        if not password or len(password) < 6:
            return None, ["Password must be at least 6 characters long."]

        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            return None, ["An account with this email already exists."]

        user = User(name=name, email=email)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        return user, None

    @staticmethod
    def authenticate_user(email: str, password: str):
        email = email.strip().lower() if email else ""
        if not email or not password:
            return None, ["Email and password are required."]

        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password):
            return None, ["Invalid email or password."]

        return user, None

    @staticmethod
    def get_user_by_id(user_id: int):
        return User.query.get(user_id)

class FeatureService:
    @staticmethod
    def list_features(category=None, status=None, search=None):
        query = Feature.query
        if category:
            query = query.filter(Feature.category.ilike(f"%{category}%"))
        if status:
            query = query.filter_by(status=status)
        if search:
            query = query.filter(
                (Feature.title.ilike(f"%{search}%")) |
                (Feature.description.ilike(f"%{search}%"))
            )
        return query.order_by(Feature.id.desc()).all()

    @staticmethod
    def get_by_id(feature_id: int):
        return Feature.query.get(feature_id)

    @staticmethod
    def create_feature(title: str, description: str, category="General", status="active", user_id=None):
        title = title.strip() if title else ""
        description = description.strip() if description else ""
        category = category.strip() if category else "General"
        status = status.strip() if status else "active"

        errors = []
        if not title:
            errors.append("Title is required.")
        if not description:
            errors.append("Description is required.")

        if errors:
            return None, errors

        feature = Feature(
            title=title,
            description=description,
            category=category,
            status=status,
            user_id=user_id
        )
        db.session.add(feature)
        db.session.commit()
        return feature, None

    @staticmethod
    def update_feature(feature_id: int, title=None, description=None, category=None, status=None):
        feature = Feature.query.get(feature_id)
        if not feature:
            return None, ["Feature not found."]

        if title is not None:
            title_clean = title.strip()
            if not title_clean:
                return None, ["Title cannot be empty."]
            feature.title = title_clean

        if description is not None:
            desc_clean = description.strip()
            if not desc_clean:
                return None, ["Description cannot be empty."]
            feature.description = desc_clean

        if category is not None:
            feature.category = category.strip()

        if status is not None:
            feature.status = status.strip()

        feature.updated_at = datetime.utcnow()
        db.session.commit()
        return feature, None

    @staticmethod
    def delete_feature(feature_id: int):
        feature = Feature.query.get(feature_id)
        if not feature:
            return False, ["Feature not found."]

        db.session.delete(feature)
        db.session.commit()
        return True, None
`
  },
  {
    path: 'routes/__init__.py',
    name: 'routes/__init__.py',
    language: 'python',
    description: 'Routes package initialization.',
    content: `"""Routes package for API Provider."""`
  },
  {
    path: 'routes/auth.py',
    name: 'routes/auth.py',
    language: 'python',
    description: 'Authentication API routes for registration, login, and token generation.',
    content: `"""
Authentication API endpoints handling user registration and JWT token creation.
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from services.api_service import UserService

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    """
    Register a new user account.
    Expects JSON: { "name": "...", "email": "...", "password": "..." }
    """
    if not request.is_json:
        return jsonify({
            "success": False,
            "message": "Invalid payload format. Content-Type must be application/json.",
            "errors": ["Expected JSON payload."]
        }), 400

    data = request.get_json() or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    user, errors = UserService.create_user(name, email, password)
    if errors:
        return jsonify({
            "success": False,
            "message": "User registration failed.",
            "errors": errors
        }), 400

    # Issue JWT token immediately upon registration
    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "success": true,
        "message": "User registered successfully.",
        "data": {
            "user": user.to_dict(),
            "access_token": access_token,
            "token_type": "Bearer"
        }
    }), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    """
    Authenticate user credentials and issue JWT access token.
    Expects JSON: { "email": "...", "password": "..." }
    """
    if not request.is_json:
        return jsonify({
            "success": False,
            "message": "Invalid payload format. Content-Type must be application/json.",
            "errors": ["Expected JSON payload."]
        }), 400

    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")

    user, errors = UserService.authenticate_user(email, password)
    if errors:
        return jsonify({
            "success": False,
            "message": "Authentication failed.",
            "errors": errors
        }), 401

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "success": True,
        "message": "Authentication successful.",
        "data": {
            "user": user.to_dict(),
            "access_token": access_token,
            "token_type": "Bearer"
        }
    }), 200

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    """Get current authenticated user profile."""
    current_user_id = get_jwt_identity()
    user = UserService.get_user_by_id(int(current_user_id))
    if not user:
        return jsonify({
            "success": False,
            "message": "User not found.",
            "errors": ["User associated with token does not exist."]
        }), 404

    return jsonify({
        "success": True,
        "message": "User profile retrieved successfully.",
        "data": user.to_dict()
    }), 200
`
  },
  {
    path: 'routes/api.py',
    name: 'routes/api.py',
    language: 'python',
    description: 'Complete CRUD REST API endpoints for business features with JWT protection.',
    content: `"""
CRUD REST API routes for features.
Returns consistent JSON responses with HTTP status codes.
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from services.api_service import FeatureService

api_bp = Blueprint("api", __name__)

@api_bp.route("/features", methods=["GET"])
def get_features():
    """
    Retrieve all features with optional category, status, and search filters.
    Publicly accessible or viewable by authenticated client.
    """
    category = request.args.get("category")
    status = request.args.get("status")
    search = request.args.get("search")

    features = FeatureService.list_features(category=category, status=status, search=search)
    return jsonify({
        "success": True,
        "message": f"Successfully retrieved {len(features)} feature(s).",
        "data": [f.to_dict() for f in features]
    }), 200

@api_bp.route("/features/<int:feature_id>", methods=["GET"])
def get_feature(feature_id):
    """Retrieve single feature by its ID."""
    feature = FeatureService.get_by_id(feature_id)
    if not feature:
        return jsonify({
            "success": False,
            "message": f"Feature with ID {feature_id} not found.",
            "errors": ["Record not found."]
        }), 404

    return jsonify({
        "success": True,
        "message": "Feature retrieved successfully.",
        "data": feature.to_dict()
    }), 200

@api_bp.route("/features", methods=["POST"])
@jwt_required()
def create_feature():
    """
    Create a new feature (Requires JWT Bearer token).
    Expects JSON: { "title": "...", "description": "...", "category": "...", "status": "..." }
    """
    if not request.is_json:
        return jsonify({
            "success": False,
            "message": "Content-Type must be application/json.",
            "errors": ["Expected JSON payload."]
        }), 400

    data = request.get_json() or {}
    title = data.get("title")
    description = data.get("description")
    category = data.get("category", "General")
    status = data.get("status", "active")
    
    current_user_id = get_jwt_identity()
    user_id = int(current_user_id) if current_user_id else None

    feature, errors = FeatureService.create_feature(
        title=title,
        description=description,
        category=category,
        status=status,
        user_id=user_id
    )

    if errors:
        return jsonify({
            "success": False,
            "message": "Failed to create feature.",
            "errors": errors
        }), 400

    return jsonify({
        "success": True,
        "message": "Feature created successfully.",
        "data": feature.to_dict()
    }), 201

@api_bp.route("/features/<int:feature_id>", methods=["PUT"])
@jwt_required()
def update_feature(feature_id):
    """
    Update an existing feature (Requires JWT Bearer token).
    Expects JSON with partial or complete fields.
    """
    if not request.is_json:
        return jsonify({
            "success": False,
            "message": "Content-Type must be application/json.",
            "errors": ["Expected JSON payload."]
        }), 400

    data = request.get_json() or {}
    title = data.get("title")
    description = data.get("description")
    category = data.get("category")
    status = data.get("status")

    feature, errors = FeatureService.update_feature(
        feature_id=feature_id,
        title=title,
        description=description,
        category=category,
        status=status
    )

    if errors:
        status_code = 404 if "not found" in errors[0].lower() else 400
        return jsonify({
            "success": False,
            "message": "Failed to update feature.",
            "errors": errors
        }), status_code

    return jsonify({
        "success": True,
        "message": "Feature updated successfully.",
        "data": feature.to_dict()
    }), 200

@api_bp.route("/features/<int:feature_id>", methods=["DELETE"])
@jwt_required()
def delete_feature(feature_id):
    """
    Delete a feature by ID (Requires JWT Bearer token).
    """
    success, errors = FeatureService.delete_feature(feature_id)
    if not success:
        return jsonify({
            "success": False,
            "message": f"Failed to delete feature with ID {feature_id}.",
            "errors": errors
        }), 404

    return jsonify({
        "success": True,
        "message": f"Feature with ID {feature_id} deleted successfully.",
        "data": {"id": feature_id}
    }), 200
`
  },
  {
    path: 'routes/dashboard.py',
    name: 'routes/dashboard.py',
    language: 'python',
    description: 'Web dashboard and interactive documentation views using Bootstrap 5.',
    content: `"""
Dashboard and Web Views Blueprint for API Provider.
Renders Bootstrap 5 administration interface and API documentation page.
"""
from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from models import User, Feature
from services.api_service import UserService, FeatureService

dashboard_bp = Blueprint("dashboard", __name__)

@dashboard_bp.route("/")
def index():
    """Landing page with API overview and server status."""
    total_users = User.query.count()
    total_features = Feature.query.count()
    return render_template("index.html", total_users=total_users, total_features=total_features)

@dashboard_bp.route("/dashboard")
def dashboard():
    """Admin dashboard showing metrics, recent records, and quick actions."""
    total_users = User.query.count()
    total_features = Feature.query.count()
    active_features = Feature.query.filter_by(status="active").count()
    recent_features = Feature.query.order_by(Feature.id.desc()).limit(5).all()
    recent_users = User.query.order_by(User.id.desc()).limit(5).all()

    return render_template(
        "dashboard.html",
        total_users=total_users,
        total_features=total_features,
        active_features=active_features,
        recent_features=recent_features,
        recent_users=recent_users
    )

@dashboard_bp.route("/api-docs")
def api_docs():
    """Interactive API Documentation page."""
    return render_template("api_docs.html")

@dashboard_bp.route("/admin/login", methods=["GET", "POST"])
def admin_login():
    """Web admin session login."""
    if request.method == "POST":
        email = request.form.get("email")
        password = request.form.get("password")
        user, errors = UserService.authenticate_user(email, password)
        if user:
            session["user_id"] = user.id
            session["user_name"] = user.name
            session["user_email"] = user.email
            flash("Logged in successfully!", "success")
            return redirect(url_for("dashboard.dashboard"))
        flash(errors[0] if errors else "Invalid credentials", "danger")
    return render_template("login.html")

@dashboard_bp.route("/admin/register", methods=["GET", "POST"])
def admin_register():
    """Web admin session registration."""
    if request.method == "POST":
        name = request.form.get("name")
        email = request.form.get("email")
        password = request.form.get("password")
        user, errors = UserService.create_user(name, email, password)
        if user:
            session["user_id"] = user.id
            session["user_name"] = user.name
            session["user_email"] = user.email
            flash("Registration successful! Welcome to the dashboard.", "success")
            return redirect(url_for("dashboard.dashboard"))
        flash(errors[0] if errors else "Registration failed", "danger")
    return render_template("register.html")

@dashboard_bp.route("/admin/logout")
def admin_logout():
    """Clear web session."""
    session.clear()
    flash("You have been logged out.", "info")
    return redirect(url_for("dashboard.index"))
`
  },
  {
    path: 'templates/base.html',
    name: 'templates/base.html',
    language: 'html',
    description: 'Base Jinja2 template with Bootstrap 5 CDN, responsive navbar, flash alerts, and footer.',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}Flask REST API Provider{% endblock %}</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <!-- Custom CSS -->
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
</head>
<body class="bg-light d-flex flex-column min-vh-100">

    <!-- Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top shadow-sm">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="{{ url_for('dashboard.index') }}">
                <span class="badge bg-primary text-white p-2 rounded-circle"><i class="bi bi-hdd-network-fill"></i></span>
                <span>Flask API Provider</span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navContent">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navContent">
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link" href="{{ url_for('dashboard.dashboard') }}"><i class="bi bi-speedometer2 me-1"></i> Dashboard</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="{{ url_for('dashboard.api_docs') }}"><i class="bi bi-journal-code me-1"></i> API Docs</a>
                    </li>
                </ul>
                <div class="d-flex align-items-center gap-2">
                    {% if session.get('user_id') %}
                        <span class="text-light me-2"><i class="bi bi-person-circle me-1"></i> {{ session.get('user_name') }}</span>
                        <a href="{{ url_for('dashboard.admin_logout') }}" class="btn btn-outline-danger btn-sm">Logout</a>
                    {% else %}
                        <a href="{{ url_for('dashboard.admin_login') }}" class="btn btn-outline-light btn-sm">Admin Login</a>
                        <a href="{{ url_for('dashboard.admin_register') }}" class="btn btn-primary btn-sm">Register</a>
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
                        <i class="bi bi-info-circle-fill me-2"></i> {{ message }}
                        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                    </div>
                {% endfor %}
            {% endif %}
        {% endwith %}
    </div>

    <!-- Main Content -->
    <main class="container my-4 flex-grow-1">
        {% block content %}{% endblock %}
    </main>

    <!-- Footer -->
    <footer class="bg-dark text-secondary py-4 border-top border-secondary mt-auto">
        <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
                <p class="mb-0 text-white fw-semibold">Flask REST API Provider &copy; 2026</p>
                <small class="text-muted">Built with Python, Flask, SQLAlchemy, JWT, and Render.</small>
            </div>
            <div class="d-flex gap-3">
                <a href="{{ url_for('dashboard.api_docs') }}" class="text-secondary text-decoration-none hover-white">API Reference</a>
                <a href="{{ url_for('dashboard.dashboard') }}" class="text-secondary text-decoration-none hover-white">Dashboard</a>
            </div>
        </div>
    </footer>

    <!-- Bootstrap 5 JS Bundle -->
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
    description: 'Landing overview page displaying live server statistics, endpoints, and quick links.',
    content: `{% extends "base.html" %}

{% block title %}Flask REST API Provider - Overview{% endblock %}

{% block content %}
<div class="p-5 mb-4 bg-white rounded-3 shadow-sm border">
    <div class="container-fluid py-2">
        <div class="d-flex align-items-center gap-2 mb-2">
            <span class="badge bg-success"><i class="bi bi-check-circle-fill me-1"></i> API Service Online</span>
            <span class="badge bg-primary">v1.0.0</span>
        </div>
        <h1 class="display-6 fw-bold text-dark">Flask REST API Provider</h1>
        <p class="col-md-9 fs-6 text-muted">
            High-performance, secure backend API engine equipped with JWT token authentication, 
            SQLite persistence, standard JSON responses, and complete CRUD capabilities for business features.
        </p>
        <div class="d-flex flex-wrap gap-2 mt-4">
            <a href="{{ url_for('dashboard.api_docs') }}" class="btn btn-primary btn-lg px-4 gap-3">
                <i class="bi bi-book-half me-2"></i> View API Documentation
            </a>
            <a href="{{ url_for('dashboard.dashboard') }}" class="btn btn-outline-secondary btn-lg px-4">
                <i class="bi bi-speedometer2 me-2"></i> Open Admin Dashboard
            </a>
        </div>
    </div>
</div>

<div class="row g-4 mb-4">
    <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="badge bg-primary-subtle text-primary p-3 rounded-circle"><i class="bi bi-shield-lock-fill fs-4"></i></span>
                    <span class="badge bg-light text-dark border">JWT Auth</span>
                </div>
                <h5 class="card-title fw-bold">JWT Authentication</h5>
                <p class="card-text text-muted">Stateless Bearer token validation with configurable expiry and secure payload signing.</p>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="badge bg-success-subtle text-success p-3 rounded-circle"><i class="bi bi-database-fill-check fs-4"></i></span>
                    <span class="badge bg-light text-dark border">SQLite + ORM</span>
                </div>
                <h5 class="card-title fw-bold">SQLAlchemy Persistence</h5>
                <p class="card-text text-muted">Database models with clean migrations, relations, and sanitized CRUD queries.</p>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <span class="badge bg-info-subtle text-info p-3 rounded-circle"><i class="bi bi-cloud-arrow-up-fill fs-4"></i></span>
                    <span class="badge bg-light text-dark border">Render Ready</span>
                </div>
                <h5 class="card-title fw-bold">Production Ready</h5>
                <p class="card-text text-muted">Pre-configured with Gunicorn, dynamic PORT bindings, and CORS middleware for instant deployment.</p>
            </div>
        </div>
    </div>
</div>

<div class="card shadow-sm border-0">
    <div class="card-header bg-white py-3">
        <h5 class="mb-0 fw-bold"><i class="bi bi-link-45deg me-2 text-primary"></i> Core API Endpoints</h5>
    </div>
    <div class="card-body p-0">
        <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                    <tr>
                        <th>Method</th>
                        <th>Endpoint</th>
                        <th>Access</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><span class="badge bg-success">POST</span></td>
                        <td><code>/api/auth/register</code></td>
                        <td><span class="badge bg-secondary">Public</span></td>
                        <td>Register a new user account & get JWT token</td>
                    </tr>
                    <tr>
                        <td><span class="badge bg-success">POST</span></td>
                        <td><code>/api/auth/login</code></td>
                        <td><span class="badge bg-secondary">Public</span></td>
                        <td>Authenticate user & obtain JWT Bearer access token</td>
                    </tr>
                    <tr>
                        <td><span class="badge bg-primary">GET</span></td>
                        <td><code>/api/features</code></td>
                        <td><span class="badge bg-secondary">Public</span></td>
                        <td>List all features with optional category/status filters</td>
                    </tr>
                    <tr>
                        <td><span class="badge bg-primary">GET</span></td>
                        <td><code>/api/features/&lt;id&gt;</code></td>
                        <td><span class="badge bg-secondary">Public</span></td>
                        <td>Retrieve details of a single feature by ID</td>
                    </tr>
                    <tr>
                        <td><span class="badge bg-success">POST</span></td>
                        <td><code>/api/features</code></td>
                        <td><span class="badge bg-warning text-dark"><i class="bi bi-lock-fill"></i> JWT Bearer</span></td>
                        <td>Create a new feature entity</td>
                    </tr>
                    <tr>
                        <td><span class="badge bg-warning text-dark">PUT</span></td>
                        <td><code>/api/features/&lt;id&gt;</code></td>
                        <td><span class="badge bg-warning text-dark"><i class="bi bi-lock-fill"></i> JWT Bearer</span></td>
                        <td>Update an existing feature entity</td>
                    </tr>
                    <tr>
                        <td><span class="badge bg-danger">DELETE</span></td>
                        <td><code>/api/features/&lt;id&gt;</code></td>
                        <td><span class="badge bg-warning text-dark"><i class="bi bi-lock-fill"></i> JWT Bearer</span></td>
                        <td>Delete a feature entity by ID</td>
                    </tr>
                </tbody>
            </table>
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
    description: 'Admin login form with email and password fields.',
    content: `{% extends "base.html" %}

{% block title %}Admin Login - Flask API Provider{% endblock %}

{% block content %}
<div class="row justify-content-center py-4">
    <div class="col-md-5">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="text-center mb-4">
                    <span class="badge bg-primary-subtle text-primary p-3 rounded-circle mb-2">
                        <i class="bi bi-person-lock fs-3"></i>
                    </span>
                    <h3 class="fw-bold">Admin Sign In</h3>
                    <p class="text-muted small">Access the API Provider administrator dashboard</p>
                </div>
                <form method="POST" action="{{ url_for('dashboard.admin_login') }}">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Email address</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-envelope"></i></span>
                            <input type="email" name="email" class="form-control" placeholder="name@example.com" required autofocus>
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
                    <p class="text-muted small mb-0">Don't have an account? <a href="{{ url_for('dashboard.admin_register') }}" class="text-decoration-none">Register here</a></p>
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
    description: 'Admin user registration form.',
    content: `{% extends "base.html" %}

{% block title %}Register Account - Flask API Provider{% endblock %}

{% block content %}
<div class="row justify-content-center py-4">
    <div class="col-md-5">
        <div class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <div class="text-center mb-4">
                    <span class="badge bg-success-subtle text-success p-3 rounded-circle mb-2">
                        <i class="bi bi-person-plus fs-3"></i>
                    </span>
                    <h3 class="fw-bold">Create Account</h3>
                    <p class="text-muted small">Register for an API Provider admin profile</p>
                </div>
                <form method="POST" action="{{ url_for('dashboard.admin_register') }}">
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
                    <button type="submit" class="btn btn-success w-100 py-2 fw-semibold">
                        <i class="bi bi-check2-circle me-1"></i> Register Account
                    </button>
                </form>
                <div class="text-center mt-4">
                    <p class="text-muted small mb-0">Already registered? <a href="{{ url_for('dashboard.admin_login') }}" class="text-decoration-none">Sign in here</a></p>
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
    description: 'Admin dashboard view with metric counters, recent records table, and quick actions.',
    content: `{% extends "base.html" %}

{% block title %}Dashboard - Flask REST API Provider{% endblock %}

{% block content %}
<div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
    <div>
        <h2 class="fw-bold mb-1">API Provider Dashboard</h2>
        <p class="text-muted mb-0">Live backend metrics, database records, and active endpoints.</p>
    </div>
    <div class="d-flex gap-2">
        <a href="{{ url_for('dashboard.api_docs') }}" class="btn btn-outline-primary">
            <i class="bi bi-journal-code me-1"></i> API Documentation
        </a>
    </div>
</div>

<!-- Metrics Cards -->
<div class="row g-3 mb-4">
    <div class="col-md-4">
        <div class="card border-0 shadow-sm bg-primary text-white">
            <div class="card-body p-3 d-flex align-items-center justify-content-between">
                <div>
                    <h6 class="text-white-50 text-uppercase mb-1 small fw-semibold">Total Registered Users</h6>
                    <h2 class="fw-bold mb-0">{{ total_users }}</h2>
                </div>
                <div class="bg-white bg-opacity-25 p-3 rounded-3">
                    <i class="bi bi-people-fill fs-2 text-white"></i>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card border-0 shadow-sm bg-success text-white">
            <div class="card-body p-3 d-flex align-items-center justify-content-between">
                <div>
                    <h6 class="text-white-50 text-uppercase mb-1 small fw-semibold">Total Feature Records</h6>
                    <h2 class="fw-bold mb-0">{{ total_features }}</h2>
                </div>
                <div class="bg-white bg-opacity-25 p-3 rounded-3">
                    <i class="bi bi-layers-fill fs-2 text-white"></i>
                </div>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card border-0 shadow-sm bg-dark text-white">
            <div class="card-body p-3 d-flex align-items-center justify-content-between">
                <div>
                    <h6 class="text-white-50 text-uppercase mb-1 small fw-semibold">Active Features</h6>
                    <h2 class="fw-bold mb-0">{{ active_features }}</h2>
                </div>
                <div class="bg-white bg-opacity-25 p-3 rounded-3">
                    <i class="bi bi-check-circle-fill fs-2 text-white"></i>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Recent Records Table -->
<div class="card shadow-sm border-0 mb-4">
    <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
        <h5 class="mb-0 fw-bold"><i class="bi bi-list-stars me-2 text-primary"></i> Recent Feature Records in Database</h5>
        <span class="badge bg-light text-dark border">SQLite Table: <code>features</code></span>
    </div>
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
                    {% if recent_features %}
                        {% for item in recent_features %}
                            <tr>
                                <td><span class="badge bg-secondary">#{{ item.id }}</span></td>
                                <td class="fw-semibold">{{ item.title }}</td>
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
                                <td class="text-muted small">{{ item.created_at.strftime('%Y-%m-%d %H:%M') if item.created_at else 'N/A' }}</td>
                            </tr>
                        {% endfor %}
                    {% else %}
                        <tr>
                            <td colspan="5" class="text-center py-4 text-muted">
                                <i class="bi bi-inbox fs-2 d-block mb-1"></i>
                                No feature records created yet. Use Project 2 or API tester to create records.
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
    path: 'templates/api_docs.html',
    name: 'templates/api_docs.html',
    language: 'html',
    description: 'Bootstrap 5 API documentation page showing endpoints, HTTP methods, authentication, request bodies, and JSON responses.',
    content: `{% extends "base.html" %}

{% block title %}API Documentation - Flask REST API Provider{% endblock %}

{% block content %}
<div class="mb-4">
    <div class="d-flex align-items-center gap-2 mb-1">
        <span class="badge bg-primary">REST API v1</span>
        <span class="badge bg-success">Standard JSON Response</span>
    </div>
    <h2 class="fw-bold">API Documentation & Endpoints Reference</h2>
    <p class="text-muted">Explore every API route with HTTP methods, request payloads, authorization requirements, and sample JSON responses.</p>
</div>

<!-- Response Format Standard Card -->
<div class="card border-0 shadow-sm mb-4 bg-white">
    <div class="card-header bg-dark text-white py-3">
        <h5 class="mb-0 fw-bold"><i class="bi bi-code-square me-2"></i> Standard JSON Response Structure</h5>
    </div>
    <div class="card-body">
        <div class="row g-3">
            <div class="col-md-6">
                <h6 class="fw-bold text-success"><i class="bi bi-check-circle-fill me-1"></i> Success Response Schema</h6>
                <pre class="bg-light p-3 rounded border text-dark font-monospace small"><code>{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}</code></pre>
            </div>
            <div class="col-md-6">
                <h6 class="fw-bold text-danger"><i class="bi bi-x-circle-fill me-1"></i> Error Response Schema</h6>
                <pre class="bg-light p-3 rounded border text-dark font-monospace small"><code>{
  "success": false,
  "message": "Error description message",
  "errors": ["Specific validation or server error detail"]
}</code></pre>
            </div>
        </div>
    </div>
</div>

<!-- API Endpoints List -->
<div class="d-flex flex-column gap-4">

    <!-- Endpoint: POST /api/auth/register -->
    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-success fs-6">POST</span>
                <span class="font-monospace fw-bold fs-6">/api/auth/register</span>
            </div>
            <span class="badge bg-secondary">Public</span>
        </div>
        <div class="card-body">
            <p class="text-muted">Registers a new user account, creates password hash, and immediately returns a valid JWT Bearer access token.</p>
            <h6 class="fw-bold small text-uppercase text-secondary">Request Body (JSON)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "securepassword123"
}</code></pre>
            <h6 class="fw-bold small text-uppercase text-secondary mt-3">Success Response (201 Created)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "success": true,
  "message": "User registered successfully.",
  "data": {
    "user": { "id": 1, "name": "Jane Doe", "email": "jane@example.com", "created_at": "2026-08-21T00:00:00" },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer"
  }
}</code></pre>
        </div>
    </div>

    <!-- Endpoint: POST /api/auth/login -->
    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-success fs-6">POST</span>
                <span class="font-monospace fw-bold fs-6">/api/auth/login</span>
            </div>
            <span class="badge bg-secondary">Public</span>
        </div>
        <div class="card-body">
            <p class="text-muted">Authenticates user credentials against the database and returns a JWT access token for subsequent API calls.</p>
            <h6 class="fw-bold small text-uppercase text-secondary">Request Body (JSON)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "email": "jane@example.com",
  "password": "securepassword123"
}</code></pre>
            <h6 class="fw-bold small text-uppercase text-secondary mt-3">Success Response (200 OK)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "success": true,
  "message": "Authentication successful.",
  "data": {
    "user": { "id": 1, "name": "Jane Doe", "email": "jane@example.com" },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "Bearer"
  }
}</code></pre>
        </div>
    </div>

    <!-- Endpoint: GET /api/features -->
    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-primary fs-6">GET</span>
                <span class="font-monospace fw-bold fs-6">/api/features</span>
            </div>
            <span class="badge bg-secondary">Public / Read</span>
        </div>
        <div class="card-body">
            <p class="text-muted">Returns a list of all features in the database. Supports optional URL query parameters (<code>?category=</code>, <code>?status=</code>, <code>?search=</code>).</p>
            <h6 class="fw-bold small text-uppercase text-secondary">Success Response (200 OK)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "success": true,
  "message": "Successfully retrieved 2 feature(s).",
  "data": [
    {
      "id": 1,
      "title": "OAuth 2.0 Integration",
      "description": "Enables third-party single sign-on authentication.",
      "category": "Security",
      "status": "active",
      "user_id": 1,
      "created_at": "2026-08-21T00:00:00",
      "updated_at": "2026-08-21T00:00:00"
    }
  ]
}</code></pre>
        </div>
    </div>

    <!-- Endpoint: POST /api/features -->
    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-success fs-6">POST</span>
                <span class="font-monospace fw-bold fs-6">/api/features</span>
            </div>
            <span class="badge bg-warning text-dark"><i class="bi bi-lock-fill"></i> Requires JWT Bearer</span>
        </div>
        <div class="card-body">
            <p class="text-muted">Creates a new feature record. Must include header <code>Authorization: Bearer &lt;token&gt;</code>.</p>
            <h6 class="fw-bold small text-uppercase text-secondary">Request Body (JSON)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "title": "Automated Webhook Dispatcher",
  "description": "Sends instant JSON events to configured external endpoints.",
  "category": "Integrations",
  "status": "active"
}</code></pre>
            <h6 class="fw-bold small text-uppercase text-secondary mt-3">Success Response (201 Created)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "success": true,
  "message": "Feature created successfully.",
  "data": {
    "id": 2,
    "title": "Automated Webhook Dispatcher",
    "description": "Sends instant JSON events to configured external endpoints.",
    "category": "Integrations",
    "status": "active",
    "created_at": "2026-08-21T02:00:00"
  }
}</code></pre>
        </div>
    </div>

    <!-- Endpoint: PUT /api/features/<id> -->
    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-warning text-dark fs-6">PUT</span>
                <span class="font-monospace fw-bold fs-6">/api/features/&lt;id&gt;</span>
            </div>
            <span class="badge bg-warning text-dark"><i class="bi bi-lock-fill"></i> Requires JWT Bearer</span>
        </div>
        <div class="card-body">
            <p class="text-muted">Updates an existing feature by ID. Must include header <code>Authorization: Bearer &lt;token&gt;</code>.</p>
            <h6 class="fw-bold small text-uppercase text-secondary">Success Response (200 OK)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "success": true,
  "message": "Feature updated successfully.",
  "data": {
    "id": 2,
    "title": "Automated Webhook Dispatcher (Updated)",
    "description": "Updated feature description.",
    "category": "Integrations",
    "status": "active"
  }
}</code></pre>
        </div>
    </div>

    <!-- Endpoint: DELETE /api/features/<id> -->
    <div class="card border-0 shadow-sm">
        <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-danger fs-6">DELETE</span>
                <span class="font-monospace fw-bold fs-6">/api/features/&lt;id&gt;</span>
            </div>
            <span class="badge bg-warning text-dark"><i class="bi bi-lock-fill"></i> Requires JWT Bearer</span>
        </div>
        <div class="card-body">
            <p class="text-muted">Deletes a feature by ID. Must include header <code>Authorization: Bearer &lt;token&gt;</code>.</p>
            <h6 class="fw-bold small text-uppercase text-secondary">Success Response (200 OK)</h6>
            <pre class="bg-light p-2 rounded border small font-monospace"><code>{
  "success": true,
  "message": "Feature with ID 2 deleted successfully.",
  "data": { "id": 2 }
}</code></pre>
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
    description: 'Custom styling for Project 1 API Provider Bootstrap views.',
    content: `/* Custom Styling for Flask REST API Provider */
:root {
    --primary-color: #0d6efd;
    --primary-hover: #0b5ed7;
}

body {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #212529;
}

.hover-white:hover {
    color: #ffffff !important;
}

pre code {
    color: #1e293b;
}

.card {
    transition: transform 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.card:hover {
    box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.08) !important;
}

.badge {
    font-weight: 500;
    letter-spacing: 0.02em;
}
`
  },
  {
    path: 'static/js/main.js',
    name: 'static/js/main.js',
    language: 'javascript',
    description: 'Client-side utility scripts for notifications and interactive UI.',
    content: `// Main JavaScript for Flask REST API Provider
document.addEventListener("DOMContentLoaded", function() {
    // Auto-dismiss alerts after 5 seconds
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
    description: 'Full Project 1 documentation with local run instructions, Git commands, and Render deployment steps.',
    content: `# Flask REST API Provider (Project 1)

A complete, production-ready REST API backend built with **Python, Flask, Flask-SQLAlchemy, SQLite, and Flask-JWT-Extended**.

---

## Features
- **User Authentication**: Registration and Login with Werkzeug password hashing and JWT access tokens.
- **Protected CRUD APIs**: Secure endpoints for Feature entities with token validation.
- **Consistent Response Format**: Standardized \`{ success, message, data, errors }\` JSON structure.
- **Built-in Web Interface**: Bootstrap 5 Admin Dashboard and interactive \`/api-docs\` page.
- **Render Ready**: Gunicorn web server binding to dynamic \`$PORT\` environment variable.

---

## Project Structure
\`\`\`text
api_provider/
├── app.py
├── config.py
├── requirements.txt
├── runtime.txt
├── Procfile
├── .gitignore
├── README.md
├── instance/
│   └── database.db
├── models/
│   ├── __init__.py
│   ├── user.py
│   └── api_data.py
├── routes/
│   ├── __init__.py
│   ├── auth.py
│   ├── api.py
│   └── dashboard.py
├── services/
│   ├── __init__.py
│   └── api_service.py
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   └── api_docs.html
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

### 3. Run the Application Locally
\`\`\`bash
python app.py
\`\`\`
The application will start on \`http://127.0.0.1:5000\`.

---

## API Endpoints Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| \`POST\` | \`/api/auth/register\` | Public | Register new user & get JWT |
| \`POST\` | \`/api/auth/login\` | Public | Authenticate user & get JWT |
| \`GET\` | \`/api/features\` | Public | List all features |
| \`GET\` | \`/api/features/<id>\` | Public | Get single feature by ID |
| \`POST\` | \`/api/features\` | JWT Bearer | Create a new feature |
| \`PUT\` | \`/api/features/<id>\` | JWT Bearer | Update an existing feature |
| \`DELETE\` | \`/api/features/<id>\` | JWT Bearer | Delete a feature |

---

## GitHub Push Commands
\`\`\`bash
git init
git add .
git commit -m "Initial commit - Flask REST API Provider"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
\`\`\`

---

## Render Deployment Instructions
1. Log in to [Render](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository (\`api_provider\`).
4. Configure service settings:
   - **Name**: \`flask-api-provider\`
   - **Runtime**: \`Python 3\`
   - **Build Command**: \`pip install -r requirements.txt\`
   - **Start Command**: \`gunicorn --bind 0.0.0.0:$PORT "app:create_app()"\`
5. Add Environment Variables:
   - \`SECRET_KEY\`: \`<your_random_secret_key>\`
   - \`JWT_SECRET_KEY\`: \`<your_jwt_secret_key>\`
   - \`FLASK_ENV\`: \`production\`
6. Click **Deploy Web Service**.
7. Copy your live Render URL (e.g., \`https://your-api-provider.onrender.com\`) to connect with Project 2.
`
  }
];
