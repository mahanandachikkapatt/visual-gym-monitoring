from datetime import datetime
from app import db
from flask_login import UserMixin

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # User Profile Data
    height = db.Column(db.Float)  # in cm
    weight = db.Column(db.Float)  # in kg
    gender = db.Column(db.String(10))  # 'male', 'female', 'other'
    age = db.Column(db.Integer)
    
    # Fitness Goals
    fitness_goal = db.Column(db.String(50))  # 'weight_loss', 'weight_gain', 'muscle_building', 'six_pack', 'biceps_strength'
    target_weight = db.Column(db.Float)
    target_date = db.Column(db.DateTime)
    
    # Relationships
    stats = db.relationship('Stats', backref='user', lazy=True, uselist=False)
    activity_logs = db.relationship('ActivityLog', backref='user', lazy=True)
    workouts = db.relationship('Workout', backref='user', lazy=True)
    fitness_goals = db.relationship('FitnessGoal', backref='user', lazy=True)
    diet_plans = db.relationship('DietPlan', backref='user', lazy=True)
    progress_reports = db.relationship('ProgressReport', backref='user', lazy=True)
    smartwatch_data = db.relationship('SmartwatchData', backref='user', lazy=True)
    user_challenges = db.relationship('UserChallenge', backref='user', lazy=True)
    user_groups = db.relationship('UserGroup', backref='user', lazy=True)
    group_messages = db.relationship('GroupMessage', backref='user', lazy=True)
    admin_groups = db.relationship('Group', backref='admin', lazy=True)

class Stats(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    fat = db.Column(db.Integer, default=50)
    muscle = db.Column(db.Integer, default=50)
    energy = db.Column(db.Integer, default=100)
    health = db.Column(db.Integer, default=100)
    xp = db.Column(db.Integer, default=0)
    level = db.Column(db.Integer, default=1)
    streak = db.Column(db.Integer, default=0)
    last_activity_date = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ActivityLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    action_type = db.Column(db.String(50), nullable=False)
    action_value = db.Column(db.Integer, default=0)
    description = db.Column(db.String(200))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class Workout(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    workout_type = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.Integer, nullable=False)
    calories = db.Column(db.Integer, default=0)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class FitnessGoal(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    goal_type = db.Column(db.String(50), nullable=False)  # 'weight_loss', 'weight_gain', 'muscle_building', etc.
    target_value = db.Column(db.Float, nullable=False)
    current_value = db.Column(db.Float, default=0)
    start_date = db.Column(db.DateTime, default=datetime.utcnow)
    target_date = db.Column(db.DateTime)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class DietPlan(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    goal_type = db.Column(db.String(50), nullable=False)
    meal_type = db.Column(db.String(20), nullable=False)  # 'breakfast', 'lunch', 'dinner', 'snack'
    food_name = db.Column(db.String(100), nullable=False)
    calories = db.Column(db.Integer, nullable=False)
    protein = db.Column(db.Float, default=0)
    carbs = db.Column(db.Float, default=0)
    fat = db.Column(db.Float, default=0)
    is_recommended = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class ProgressReport(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    report_date = db.Column(db.DateTime, default=datetime.utcnow)
    weight = db.Column(db.Float)
    body_fat_percentage = db.Column(db.Float)
    muscle_mass = db.Column(db.Float)
    measurements = db.Column(db.Text)  # JSON string for various measurements
    progress_notes = db.Column(db.Text)
    achievement_badges = db.Column(db.Text)  # JSON string for earned badges
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class SmartwatchData(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    device_type = db.Column(db.String(50))  # 'fitbit', 'apple_watch', 'garmin', etc.
    steps = db.Column(db.Integer, default=0)
    calories_burned = db.Column(db.Integer, default=0)
    active_minutes = db.Column(db.Integer, default=0)
    heart_rate_zones = db.Column(db.Text)  # JSON string for heart rate zone data
    sleep_hours = db.Column(db.Float, default=0)
    distance_km = db.Column(db.Float, default=0)
    floors_climbed = db.Column(db.Integer, default=0)
    recorded_at = db.Column(db.DateTime, default=datetime.utcnow)
    sync_date = db.Column(db.DateTime, default=datetime.utcnow)

class Leaderboard(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    weekly_points = db.Column(db.Integer, default=0)
    monthly_points = db.Column(db.Integer, default=0)
    all_time_points = db.Column(db.Integer, default=0)
    current_rank = db.Column(db.Integer)
    badges_earned = db.Column(db.Text)  # JSON string for badges
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Challenge(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(50), nullable=False)  # 'strength', 'cardio', 'endurance', 'weight_loss', 'general'
    duration = db.Column(db.Integer, nullable=False)  # in days
    difficulty = db.Column(db.String(20), nullable=False)  # 'beginner', 'intermediate', 'advanced'
    points = db.Column(db.Integer, nullable=False)
    participants = db.Column(db.Integer, default=0)
    requirements = db.Column(db.Text)  # JSON string for requirements
    rewards = db.Column(db.Text)  # JSON string for rewards
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class UserChallenge(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    challenge_id = db.Column(db.Integer, db.ForeignKey('challenge.id'), nullable=False)
    status = db.Column(db.String(20), default='active')  # 'active', 'completed', 'abandoned'
    progress = db.Column(db.Integer, default=0)
    total = db.Column(db.Integer, nullable=False)
    start_date = db.Column(db.DateTime, default=datetime.utcnow)
    end_date = db.Column(db.DateTime)
    completed_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Group(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(50), nullable=False)  # 'beginner', 'intermediate', 'advanced', 'weight_loss', 'strength', 'cardio', 'general'
    privacy = db.Column(db.String(20), default='public')  # 'public', 'private'
    members = db.Column(db.Integer, default=0)
    activity_level = db.Column(db.String(20), default='low')  # 'low', 'medium', 'high', 'very_high'
    admin_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    tags = db.Column(db.Text)  # JSON string for tags
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class UserGroup(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    group_id = db.Column(db.Integer, db.ForeignKey('group.id'), nullable=False)
    role = db.Column(db.String(20), default='member')  # 'admin', 'member'
    joined_date = db.Column(db.DateTime, default=datetime.utcnow)
    unread_messages = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class GroupMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    group_id = db.Column(db.Integer, db.ForeignKey('group.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
