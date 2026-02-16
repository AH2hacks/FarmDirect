"""
Centralized extension instances.
Imported by the app factory and initialized with init_app().
"""
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_compress import Compress

db = SQLAlchemy()
migrate = Migrate()
cors = CORS()
compress = Compress()
