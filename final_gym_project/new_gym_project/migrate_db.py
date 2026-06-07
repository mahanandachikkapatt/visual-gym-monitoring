#!/usr/bin/env python3
"""
Database Migration Script
Adds new columns to existing User table and creates new tables for the gym application.
"""

import sqlite3
import os
from datetime import datetime

def migrate_database():
    """Migrate the database to add new columns and tables"""
    
    db_path = os.path.join(os.path.dirname(__file__), 'gym.db')
    
    if not os.path.exists(db_path):
        print("Database not found. Creating new database...")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        print("Starting database migration...")
        
        # Check if columns already exist
        cursor.execute("PRAGMA table_info(user)")
        columns = [row[1] for row in cursor.fetchall()]
        
        # Add new columns to user table if they don't exist
        new_user_columns = {
            'height': 'REAL',
            'weight': 'REAL', 
            'gender': 'VARCHAR(10)',
            'age': 'INTEGER',
            'fitness_goal': 'VARCHAR(50)',
            'target_weight': 'REAL',
            'target_date': 'DATETIME'
        }
        
        for column, column_type in new_user_columns.items():
            if column not in columns:
                print(f"Adding column {column} to user table...")
                cursor.execute(f"ALTER TABLE user ADD COLUMN {column} {column_type}")
            else:
                print(f"Column {column} already exists in user table")
        
        # Create new tables if they don't exist
        new_tables = {
            'fitness_goal': '''
                CREATE TABLE IF NOT EXISTS fitness_goal (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    goal_type VARCHAR(50) NOT NULL,
                    target_value REAL NOT NULL,
                    current_value REAL DEFAULT 0,
                    start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    target_date DATETIME,
                    is_active BOOLEAN DEFAULT 1,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES user (id)
                )
            ''',
            'diet_plan': '''
                CREATE TABLE IF NOT EXISTS diet_plan (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    goal_type VARCHAR(50) NOT NULL,
                    meal_type VARCHAR(20) NOT NULL,
                    food_name VARCHAR(100) NOT NULL,
                    calories INTEGER NOT NULL,
                    protein REAL DEFAULT 0,
                    carbs REAL DEFAULT 0,
                    fat REAL DEFAULT 0,
                    is_recommended BOOLEAN DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES user (id)
                )
            ''',
            'progress_report': '''
                CREATE TABLE IF NOT EXISTS progress_report (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    report_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    weight REAL,
                    body_fat_percentage REAL,
                    muscle_mass REAL,
                    measurements TEXT,
                    progress_notes TEXT,
                    achievement_badges TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES user (id)
                )
            ''',
            'smartwatch_data': '''
                CREATE TABLE IF NOT EXISTS smartwatch_data (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    device_type VARCHAR(50),
                    steps INTEGER DEFAULT 0,
                    calories_burned INTEGER DEFAULT 0,
                    active_minutes INTEGER DEFAULT 0,
                    heart_rate_zones TEXT,
                    sleep_hours REAL DEFAULT 0,
                    distance_km REAL DEFAULT 0,
                    floors_climbed INTEGER DEFAULT 0,
                    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    sync_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES user (id)
                )
            ''',
            'leaderboard': '''
                CREATE TABLE IF NOT EXISTS leaderboard (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    weekly_points INTEGER DEFAULT 0,
                    monthly_points INTEGER DEFAULT 0,
                    all_time_points INTEGER DEFAULT 0,
                    current_rank INTEGER,
                    badges_earned TEXT,
                    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES user (id)
                )
            '''
        }
        
        for table_name, create_sql in new_tables.items():
            print(f"Creating table {table_name} if it doesn't exist...")
            cursor.execute(create_sql)
        
        # Initialize leaderboard entries for existing users
        cursor.execute('''
            INSERT OR IGNORE INTO leaderboard (user_id, weekly_points, monthly_points, all_time_points)
            SELECT id, 0, 0, 0 FROM user
        ''')
        
        conn.commit()
        print("Database migration completed successfully!")
        
        # Print current database schema
        print("\nCurrent database schema:")
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = cursor.fetchall()
        for table in tables:
            print(f"\nTable: {table[0]}")
            cursor.execute(f"PRAGMA table_info({table[0]})")
            columns = cursor.fetchall()
            for col in columns:
                print(f"  {col[1]} ({col[2]})")
        
    except Exception as e:
        print(f"Error during migration: {e}")
        conn.rollback()
        raise
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_database()
