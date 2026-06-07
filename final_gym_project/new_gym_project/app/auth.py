from werkzeug.security import generate_password_hash, check_password_hash
from app import db
from app.models import User, Stats
from flask_login import login_user, logout_user, current_user
from datetime import datetime

def register_user(username, password):
    """Register a new user with hashed password"""
    if User.query.filter_by(username=username).first():
        return False, "Username already exists"
    
    password_hash = generate_password_hash(password)
    user = User(username=username, password_hash=password_hash)
    db.session.add(user)
    db.session.commit()
    
    # Create initial stats for the user
    stats = Stats(user_id=user.id)
    db.session.add(stats)
    db.session.commit()
    
    return True, "Registration successful"

def login_user_auth(username, password):
    """Authenticate and login user"""
    user = User.query.filter_by(username=username).first()
    
    if not user or not check_password_hash(user.password_hash, password):
        return False, "Invalid username or password"
    
    login_user(user, remember=True)
    return True, "Login successful"

def logout_user_auth():
    """Logout current user"""
    logout_user()
    return True, "Logout successful"
