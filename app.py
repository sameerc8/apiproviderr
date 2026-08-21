"""
Flask Application Entry Point for Render & Gunicorn Deployment.
Provides both 'app' WSGI instance and 'create_app()' factory function.
"""
import os
import sys

# Ensure current directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from flask import Flask, jsonify, render_template_string

def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "prod-secret-key-render-deployment-32chars")
    app.config["JSON_SORT_KEYS"] = False

    @app.route("/")
    def index():
        return jsonify({
            "status": "online",
            "message": "Flask Application successfully running on Render with Gunicorn!",
            "framework": "Flask + Gunicorn",
            "python_version": sys.version.split()[0],
            "endpoints": {
                "health": "/health",
                "api": "/api"
            }
        })

    @app.route("/health")
    def health():
        return jsonify({"status": "healthy", "service": "live"}), 200

    @app.route("/api")
    def api_root():
        return jsonify({
            "message": "API Provider is live and accepting requests.",
            "version": "1.0.0"
        }), 200

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Endpoint not found", "status_code": 404}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Internal server error", "status_code": 500}), 500

    return app

# Top-level WSGI instance for 'gunicorn app:app'
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))
    app.run(host="0.0.0.0", port=port)
