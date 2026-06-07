from app import db
from app.models import Stats, ActivityLog, Workout
from datetime import datetime, timedelta

class GameEngine:
    def __init__(self, user_id):
        self.user_id = user_id
        self.stats = Stats.query.filter_by(user_id=user_id).first()
        if not self.stats:
            self.stats = Stats(user_id=user_id)
            db.session.add(self.stats)
            db.session.commit()
    
    def process_choice(self, choice_type, value=1):
        """Process user choices and update stats based on game formulas"""
        
        # Game formulas
        if choice_type == 'junk_food':
            self.stats.fat += value * 2
            self.stats.health -= value
            description = f"Ate junk food ({value} servings)"
            xp_gain = -5
        
        elif choice_type == 'healthy_food':
            self.stats.health += value * 2
            self.stats.energy += value
            description = f"Ate healthy food ({value} servings)"
            xp_gain = 10
        
        elif choice_type == 'cardio':
            self.stats.fat -= value * 2
            self.stats.energy -= value
            description = f"Did cardio ({value} sessions)"
            xp_gain = 15
        
        elif choice_type == 'strength':
            self.stats.muscle += value * 3
            self.stats.energy -= value * 2
            description = f"Did strength training ({value} sessions)"
            xp_gain = 20
        
        elif choice_type == 'overtraining':
            self.stats.energy -= value * 5
            self.stats.health -= value
            description = f"Overtrained ({value} sessions)"
            xp_gain = -10
        
        elif choice_type == 'rest':
            self.stats.energy += value * 3
            self.stats.health += value
            description = f"Rested ({value} sessions)"
            xp_gain = 5
        
        else:
            return {'success': False, 'message': 'Invalid choice type'}
        
        # Clamp values between 0 and 100
        self.stats.fat = max(0, min(100, self.stats.fat))
        self.stats.muscle = max(0, min(100, self.stats.muscle))
        self.stats.energy = max(0, min(100, self.stats.energy))
        self.stats.health = max(0, min(100, self.stats.health))
        
        # Update XP and level
        self.stats.xp += xp_gain
        self.stats.xp = max(0, self.stats.xp)
        
        # Level up formula: level = floor(xp / 100) + 1
        new_level = (self.stats.xp // 100) + 1
        if new_level > self.stats.level:
            self.stats.level = new_level
        
        # Update streak
        self._update_streak()
        
        # Log activity
        self._log_activity(choice_type, value, description)
        
        # Save to database
        self.stats.updated_at = datetime.utcnow()
        db.session.commit()
        
        return {
            'success': True,
            'stats': {
                'fat': self.stats.fat,
                'muscle': self.stats.muscle,
                'energy': self.stats.energy,
                'health': self.stats.health,
                'xp': self.stats.xp,
                'level': self.stats.level,
                'streak': self.stats.streak
            },
            'xp_gained': xp_gain,
            'message': description
        }
    
    def log_workout(self, workout_type, duration, calories):
        """Log a workout session"""

        # Normalize workout types coming from UI
        workout_type = (workout_type or '').lower()
        workout_category = workout_type

        # Map additional types to supported categories/formulas
        if workout_type in ['legs', 'core', 'full_body', 'sports']:
            workout_category = 'strength'
        elif workout_type in ['yoga']:
            workout_category = 'cardio'
        
        # Calculate stat changes based on workout type
        if workout_category == 'cardio':
            fat_loss = min(duration // 10, 5)
            energy_loss = min(duration // 5, 10)
            self.stats.fat -= fat_loss
            self.stats.energy -= energy_loss
            xp_gain = duration * 2
        
        elif workout_category == 'strength':
            muscle_gain = min(duration // 15, 4)
            energy_loss = min(duration // 5, 15)
            self.stats.muscle += muscle_gain
            self.stats.energy -= energy_loss
            xp_gain = duration * 3
        
        elif workout_category == 'hiit':
            fat_loss = min(duration // 8, 6)
            energy_loss = min(duration // 3, 20)
            self.stats.fat -= fat_loss
            self.stats.energy -= energy_loss
            xp_gain = duration * 4
        
        else:
            return {'success': False, 'message': 'Invalid workout type'}
        
        # Clamp values
        self.stats.fat = max(0, min(100, self.stats.fat))
        self.stats.muscle = max(0, min(100, self.stats.muscle))
        self.stats.energy = max(0, min(100, self.stats.energy))
        
        # Update XP and level
        self.stats.xp += xp_gain
        new_level = (self.stats.xp // 100) + 1
        if new_level > self.stats.level:
            self.stats.level = new_level
        
        # Update streak
        self._update_streak()
        
        # Log workout
        workout = Workout(
            user_id=self.user_id,
            workout_type=workout_type,
            duration=duration,
            calories=calories
        )
        db.session.add(workout)
        
        # Log activity
        self._log_activity(workout_type, duration, f"Completed {workout_type} workout for {duration} minutes")
        
        # Save to database
        self.stats.updated_at = datetime.utcnow()
        db.session.commit()
        
        return {
            'success': True,
            'stats': {
                'fat': self.stats.fat,
                'muscle': self.stats.muscle,
                'energy': self.stats.energy,
                'health': self.stats.health,
                'xp': self.stats.xp,
                'level': self.stats.level,
                'streak': self.stats.streak
            },
            'xp_gained': xp_gain,
            'message': f"Logged {workout_type} workout"
        }
    
    def _update_streak(self):
        """Update daily streak"""
        today = datetime.utcnow().date()
        last_activity = self.stats.last_activity_date.date() if self.stats.last_activity_date else None
        
        if last_activity == today:
            # Already logged today, no change
            pass
        elif last_activity == today - timedelta(days=1):
            # Consecutive day, increment streak
            self.stats.streak += 1
        elif last_activity is None or last_activity < today - timedelta(days=1):
            # Streak broken or first time
            self.stats.streak = 1
        
        self.stats.last_activity_date = datetime.utcnow()
    
    def _log_activity(self, action_type, action_value, description):
        """Log activity to database"""
        log = ActivityLog(
            user_id=self.user_id,
            action_type=action_type,
            action_value=action_value,
            description=description
        )
        db.session.add(log)
    
    def get_recommendations(self, stats):
        """Get rule-based recommendations based on current stats"""
        recommendations = []
        
        if stats.fat > 70:
            recommendations.append({
                'type': 'warning',
                'message': 'Your fat level is high. Do more cardio!'
            })
        elif stats.fat > 50:
            recommendations.append({
                'type': 'info',
                'message': 'Consider adding cardio to reduce fat.'
            })
        
        if stats.muscle < 30:
            recommendations.append({
                'type': 'warning',
                'message': 'Your muscle level is low. Do strength training!'
            })
        elif stats.muscle < 50:
            recommendations.append({
                'type': 'info',
                'message': 'Build more muscle with strength exercises.'
            })
        
        if stats.energy < 30:
            recommendations.append({
                'type': 'warning',
                'message': 'You are exhausted. Rest and recover!'
            })
        elif stats.energy < 50:
            recommendations.append({
                'type': 'info',
                'message': 'Energy is low. Consider resting.'
            })
        
        if stats.health < 40:
            recommendations.append({
                'type': 'warning',
                'message': 'Your health is critical. Eat healthy food!'
            })
        elif stats.health < 60:
            recommendations.append({
                'type': 'info',
                'message': 'Focus on healthy eating to improve health.'
            })
        
        if stats.streak >= 7:
            recommendations.append({
                'type': 'success',
                'message': f'Amazing! You have a {stats.streak}-day streak!'
            })
        
        if not recommendations:
            recommendations.append({
                'type': 'success',
                'message': 'Great job! Keep up the good work!'
            })
        
        return recommendations
