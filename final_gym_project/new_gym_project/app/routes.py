from flask import render_template, request, jsonify, session
from flask_login import login_required, current_user
from app import db
from app.models import User, Stats, ActivityLog, Workout, FitnessGoal, DietPlan, ProgressReport, SmartwatchData, Leaderboard
from app.auth import register_user, login_user_auth, logout_user_auth
from app.game_engine import GameEngine
from datetime import datetime, timedelta

def init_routes(app):
    
    @app.route('/')
    def index():
        return render_template('index.html')
    
    @app.route('/register', methods=['GET', 'POST'])
    def register():
        if request.method == 'POST':
            data = request.get_json()
            username = data.get('username')
            password = data.get('password')
            
            success, message = register_user(username, password)
            if success:
                return jsonify({'success': True, 'message': message})
            else:
                return jsonify({'success': False, 'message': message}), 400
        
        return render_template('register.html')
    
    @app.route('/login', methods=['GET', 'POST'])
    def login():
        if request.method == 'POST':
            try:
                data = request.get_json()
                username = data.get('username')
                password = data.get('password')
                
                success, message = login_user_auth(username, password)
                if success:
                    return jsonify({'success': True, 'message': message, 'redirect': '/dashboard'})
                else:
                    return jsonify({'success': False, 'message': message}), 400
            except Exception as e:
                print(f"Login error: {e}")
                return jsonify({'success': False, 'message': str(e)}), 500
        
        return render_template('login.html')
    
    @app.route('/logout', methods=['POST'])
    @login_required
    def logout():
        success, message = logout_user_auth()
        return jsonify({'success': success, 'message': message})
    
    @app.route('/dashboard')
    @login_required
    def dashboard():
        return render_template('dashboard.html')
    
    @app.route('/update-choice', methods=['POST'])
    @login_required
    def update_choice():
        data = request.get_json()
        choice_type = data.get('choice_type')
        value = data.get('value', 1)
        
        game_engine = GameEngine(current_user.id)
        result = game_engine.process_choice(choice_type, value)
        
        return jsonify(result)
    
    @app.route('/log-workout', methods=['POST'])
    @login_required
    def log_workout():
        data = request.get_json()
        workout_type = data.get('workout_type')
        duration = data.get('duration')
        calories = data.get('calories', 0)

        try:
            duration = int(duration) if duration is not None else None
        except (TypeError, ValueError):
            duration = None

        try:
            calories = int(calories) if calories is not None else 0
        except (TypeError, ValueError):
            calories = 0

        if not workout_type or duration is None:
            return jsonify({'success': False, 'message': 'workout_type and duration are required'}), 400
        
        game_engine = GameEngine(current_user.id)
        result = game_engine.log_workout(workout_type, duration, calories)
        
        return jsonify(result)

    @app.route('/api/workouts', methods=['GET'])
    @login_required
    def get_workouts():
        workouts = Workout.query.filter_by(user_id=current_user.id).order_by(Workout.timestamp.desc()).limit(20).all()
        workouts_data = []
        for workout in workouts:
            workouts_data.append({
                'id': workout.id,
                'workout_type': workout.workout_type,
                'duration': workout.duration,
                'calories': workout.calories,
                'timestamp': workout.timestamp.isoformat() if workout.timestamp else None
            })
        return jsonify({'workouts': workouts_data})
    
    @app.route('/get-avatar-state')
    @login_required
    def get_avatar_state():
        stats = Stats.query.filter_by(user_id=current_user.id).first()
        if not stats:
            return jsonify({'error': 'Stats not found'}), 404
        
        return jsonify({
            'fat': stats.fat,
            'muscle': stats.muscle,
            'energy': stats.energy,
            'health': stats.health
        })
    
    @app.route('/recommendations')
    @login_required
    def recommendations():
        stats = Stats.query.filter_by(user_id=current_user.id).first()
        if not stats:
            return jsonify({'recommendations': []})
        
        game_engine = GameEngine(current_user.id)
        recommendations = game_engine.get_recommendations(stats)
        
        return jsonify({'recommendations': recommendations})
    
    @app.route('/admin/users')
    @login_required
    def admin_users():
        if not current_user.is_admin:
            return jsonify({'error': 'Unauthorized'}), 403
        
        users = User.query.all()
        users_data = []
        for user in users:
            stats = Stats.query.filter_by(user_id=user.id).first()
            users_data.append({
                'id': user.id,
                'username': user.username,
                'is_admin': user.is_admin,
                'created_at': user.created_at.isoformat() if user.created_at else None,
                'stats': {
                    'fat': stats.fat if stats else 0,
                    'muscle': stats.muscle if stats else 0,
                    'energy': stats.energy if stats else 0,
                    'health': stats.health if stats else 0,
                    'xp': stats.xp if stats else 0,
                    'level': stats.level if stats else 1,
                    'streak': stats.streak if stats else 0
                } if stats else None
            })
        
        return jsonify({'users': users_data})
    
    # Profile Management Routes
    @app.route('/profile')
    @login_required
    def profile():
        return render_template('profile.html')
    
    @app.route('/api/user/profile', methods=['GET', 'POST'])
    @login_required
    def user_profile():
        if request.method == 'GET':
            # Return existing profile data
            profile_data = {
                'height': current_user.height,
                'weight': current_user.weight,
                'gender': current_user.gender,
                'age': current_user.age,
                'fitness_goal': current_user.fitness_goal,
                'target_weight': current_user.target_weight,
                'target_date': current_user.target_date.isoformat() if current_user.target_date else None
            }
            return jsonify({'profile': profile_data})
        
        elif request.method == 'POST':
            # Update profile data
            try:
                data = request.get_json()
                
                # Update user profile
                current_user.height = float(data.get('height')) if data.get('height') else None
                current_user.weight = float(data.get('weight')) if data.get('weight') else None
                current_user.gender = data.get('gender')
                current_user.age = int(data.get('age')) if data.get('age') else None
                current_user.fitness_goal = data.get('fitness_goal')
                current_user.target_weight = float(data.get('target_weight')) if data.get('target_weight') else None
                
                if data.get('target_date'):
                    current_user.target_date = datetime.strptime(data.get('target_date'), '%Y-%m-%d')
                
                db.session.commit()
                
                # Create fitness goal if provided
                if data.get('fitness_goal') and data.get('target_weight'):
                    existing_goal = FitnessGoal.query.filter_by(
                        user_id=current_user.id, 
                        goal_type=data.get('fitness_goal'),
                        is_active=True
                    ).first()
                    
                    if not existing_goal:
                        new_goal = FitnessGoal(
                            user_id=current_user.id,
                            goal_type=data.get('fitness_goal'),
                            target_value=float(data.get('target_weight')),
                            current_value=float(data.get('weight')) if data.get('weight') else 0,
                            target_date=current_user.target_date
                        )
                        db.session.add(new_goal)
                        db.session.commit()
                
                return jsonify({'success': True, 'message': 'Profile updated successfully'})
                
            except Exception as e:
                db.session.rollback()
                return jsonify({'success': False, 'message': str(e)}), 400
    
    # Fitness Goals Routes
    @app.route('/api/fitness/goals', methods=['GET', 'POST'])
    @login_required
    def fitness_goals():
        if request.method == 'GET':
            goals = FitnessGoal.query.filter_by(user_id=current_user.id, is_active=True).all()
            goals_data = []
            for goal in goals:
                goals_data.append({
                    'id': goal.id,
                    'goal_type': goal.goal_type,
                    'target_value': goal.target_value,
                    'current_value': goal.current_value,
                    'start_date': goal.start_date.isoformat(),
                    'target_date': goal.target_date.isoformat() if goal.target_date else None,
                    'progress_percentage': (goal.current_value / goal.target_value * 100) if goal.target_value > 0 else 0
                })
            return jsonify({'goals': goals_data})
        
        elif request.method == 'POST':
            try:
                data = request.get_json()
                new_goal = FitnessGoal(
                    user_id=current_user.id,
                    goal_type=data.get('goal_type'),
                    target_value=float(data.get('target_value')),
                    target_date=datetime.strptime(data.get('target_date'), '%Y-%m-%d') if data.get('target_date') else None
                )
                db.session.add(new_goal)
                db.session.commit()
                
                return jsonify({'success': True, 'message': 'Fitness goal created successfully'})
            except Exception as e:
                db.session.rollback()
                return jsonify({'success': False, 'message': str(e)}), 400
    
    # Diet Plans Routes
    @app.route('/api/diet/plans', methods=['GET', 'POST'])
    @login_required
    def diet_plans():
        if request.method == 'GET':
            plans = DietPlan.query.filter_by(user_id=current_user.id).all()
            plans_data = []
            for plan in plans:
                plans_data.append({
                    'id': plan.id,
                    'goal_type': plan.goal_type,
                    'meal_type': plan.meal_type,
                    'food_name': plan.food_name,
                    'calories': plan.calories,
                    'protein': plan.protein,
                    'carbs': plan.carbs,
                    'fat': plan.fat,
                    'is_recommended': plan.is_recommended
                })
            return jsonify({'plans': plans_data})
        
        elif request.method == 'POST':
            try:
                data = request.get_json()
                new_plan = DietPlan(
                    user_id=current_user.id,
                    goal_type=data.get('goal_type'),
                    meal_type=data.get('meal_type'),
                    food_name=data.get('food_name'),
                    calories=int(data.get('calories')),
                    protein=float(data.get('protein', 0)),
                    carbs=float(data.get('carbs', 0)),
                    fat=float(data.get('fat', 0))
                )
                db.session.add(new_plan)
                db.session.commit()
                
                return jsonify({'success': True, 'message': 'Diet plan added successfully'})
            except Exception as e:
                db.session.rollback()
                return jsonify({'success': False, 'message': str(e)}), 400
    
    # Progress Reports Routes
    @app.route('/api/progress/reports', methods=['GET', 'POST'])
    @login_required
    def progress_reports():
        if request.method == 'GET':
            reports = ProgressReport.query.filter_by(user_id=current_user.id).order_by(ProgressReport.report_date.desc()).limit(10).all()
            reports_data = []
            for report in reports:
                reports_data.append({
                    'id': report.id,
                    'report_date': report.report_date.isoformat(),
                    'weight': report.weight,
                    'body_fat_percentage': report.body_fat_percentage,
                    'muscle_mass': report.muscle_mass,
                    'progress_notes': report.progress_notes
                })
            return jsonify({'reports': reports_data})
        
        elif request.method == 'POST':
            try:
                data = request.get_json()
                new_report = ProgressReport(
                    user_id=current_user.id,
                    weight=float(data.get('weight')) if data.get('weight') else None,
                    body_fat_percentage=float(data.get('body_fat_percentage')) if data.get('body_fat_percentage') else None,
                    muscle_mass=float(data.get('muscle_mass')) if data.get('muscle_mass') else None,
                    progress_notes=data.get('progress_notes')
                )
                db.session.add(new_report)
                db.session.commit()
                
                return jsonify({'success': True, 'message': 'Progress report added successfully'})
            except Exception as e:
                db.session.rollback()
                return jsonify({'success': False, 'message': str(e)}), 400
    
    # Leaderboard Routes
    @app.route('/api/leaderboard')
    @login_required
    def leaderboard():
        # Get top users by weekly points
        leaderboard_data = Leaderboard.query.order_by(Leaderboard.weekly_points.desc()).limit(10).all()
        users_data = []
        
        for entry in leaderboard_data:
            user = User.query.get(entry.user_id)
            users_data.append({
                'username': user.username,
                'weekly_points': entry.weekly_points,
                'monthly_points': entry.monthly_points,
                'all_time_points': entry.all_time_points,
                'current_rank': entry.current_rank
            })
        
        return jsonify({'leaderboard': users_data})
    
    # Smartwatch Integration Routes
    @app.route('/api/smartwatch/sync', methods=['POST'])
    @login_required
    def smartwatch_sync():
        try:
            data = request.get_json()
            new_data = SmartwatchData(
                user_id=current_user.id,
                device_type=data.get('device_type'),
                steps=int(data.get('steps', 0)),
                calories_burned=int(data.get('calories_burned', 0)),
                active_minutes=int(data.get('active_minutes', 0)),
                heart_rate_zones=data.get('heart_rate_zones'),
                sleep_hours=float(data.get('sleep_hours', 0)),
                distance_km=float(data.get('distance_km', 0)),
                floors_climbed=int(data.get('floors_climbed', 0))
            )
            db.session.add(new_data)
            db.session.commit()
            
            return jsonify({'success': True, 'message': 'Smartwatch data synced successfully'})
        except Exception as e:
            db.session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 400
    
    # Admin Routes
    @app.route('/admin')
    @login_required
    def admin_dashboard():
        if not current_user.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        return render_template('admin.html')
    
    @app.route('/api/admin/members')
    @login_required
    def admin_members():
        if not current_user.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        
        users = User.query.all()
        members_data = []
        
        for user in users:
            stats = Stats.query.filter_by(user_id=user.id).first()
            members_data.append({
                'id': user.id,
                'username': user.username,
                'height': user.height,
                'weight': user.weight,
                'gender': user.gender,
                'age': user.age,
                'fitness_goal': user.fitness_goal,
                'level': stats.level if stats else 1,
                'xp': stats.xp if stats else 0,
                'streak': stats.streak if stats else 0,
                'health': stats.health if stats else 100,
                'last_activity': stats.last_activity_date.isoformat() if stats and stats.last_activity_date else None
            })
        
        return jsonify({'members': members_data})
    
    # Goals Page Route
    @app.route('/goals')
    @login_required
    def goals_page():
        return render_template('goals.html')
    
    # Additional goal management routes
    @app.route('/api/fitness/goals/history')
    @login_required
    def goals_history():
        # Get completed goals
        completed_goals = FitnessGoal.query.filter_by(user_id=current_user.id, is_active=False).order_by(FitnessGoal.created_at.desc()).limit(10).all()
        history_data = []
        for goal in completed_goals:
            history_data.append({
                'goal_type': goal.goal_type,
                'target_value': goal.target_value,
                'current_value': goal.current_value,
                'completed_date': goal.created_at.isoformat() if goal.created_at else None
            })
        return jsonify({'history': history_data})
    
    @app.route('/api/fitness/goals/<int:goal_id>/progress', methods=['PUT'])
    @login_required
    def update_goal_progress(goal_id):
        try:
            goal = FitnessGoal.query.filter_by(id=goal_id, user_id=current_user.id).first_or_404()
            data = request.get_json()
            goal.current_value = float(data.get('current_value', goal.current_value))
            db.session.commit()
            return jsonify({'success': True, 'message': 'Progress updated successfully'})
        except Exception as e:
            db.session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 400
    
    @app.route('/api/fitness/goals/<int:goal_id>/complete', methods=['PUT'])
    @login_required
    def complete_goal(goal_id):
        try:
            goal = FitnessGoal.query.filter_by(id=goal_id, user_id=current_user.id).first_or_404()
            goal.is_active = False
            goal.current_value = goal.target_value  # Mark as fully completed
            db.session.commit()
            return jsonify({'success': True, 'message': 'Goal completed successfully!'})
        except Exception as e:
            db.session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 400
    
    @app.route('/api/fitness/goals/<int:goal_id>', methods=['DELETE'])
    @login_required
    def delete_goal(goal_id):
        try:
            goal = FitnessGoal.query.filter_by(id=goal_id, user_id=current_user.id).first_or_404()
            db.session.delete(goal)
            db.session.commit()
            return jsonify({'success': True, 'message': 'Goal deleted successfully'})
        except Exception as e:
            db.session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 400
    
    # Progress Page Route
    @app.route('/progress')
    @login_required
    def progress_page():
        return render_template('progress.html')
    
    # Additional progress management routes
    @app.route('/api/progress/reports/<int:report_id>', methods=['DELETE'])
    @login_required
    def delete_progress_report(report_id):
        try:
            report = ProgressReport.query.filter_by(id=report_id, user_id=current_user.id).first_or_404()
            db.session.delete(report)
            db.session.commit()
            return jsonify({'success': True, 'message': 'Progress report deleted successfully'})
        except Exception as e:
            db.session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 400
    
    # Workout Plans Page Route
    @app.route('/workout-plans')
    @login_required
    def workout_plans_page():
        return render_template('workout-plans.html')
    
    # Diet Plans Page Route
    @app.route('/diet-plans')
    @login_required
    def diet_plans_page():
        return render_template('diet-plans.html')
    
    # Additional diet management routes
    @app.route('/api/diet/plans/<int:plan_id>', methods=['DELETE'])
    @login_required
    def delete_diet_plan(plan_id):
        try:
            plan = DietPlan.query.filter_by(id=plan_id, user_id=current_user.id).first_or_404()
            db.session.delete(plan)
            db.session.commit()
            return jsonify({'success': True, 'message': 'Diet plan deleted successfully'})
        except Exception as e:
            db.session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 400
    
    # Leaderboard Page Route
    @app.route('/leaderboard')
    @login_required
    def leaderboard_page():
        return render_template('leaderboard.html')
    
    # Additional leaderboard routes
    @app.route('/api/leaderboard')
    @login_required
    def get_leaderboard():
        try:
            # Get all users with their stats
            users = User.query.all()
            leaderboard_data = []
            
            for user in users:
                stats = Stats.query.filter_by(user_id=user.id).first()
                if stats:
                    # Calculate points based on various factors
                    weekly_points = stats.xp + (stats.streak * 10)
                    monthly_points = weekly_points * 4  # Simplified calculation
                    all_time_points = stats.xp + (stats.level * 100)
                    
                    leaderboard_data.append({
                        'username': user.username,
                        'weekly_points': weekly_points,
                        'monthly_points': monthly_points,
                        'all_time_points': all_time_points,
                        'current_rank': 0  # Will be calculated after sorting
                    })
            
            # Sort by all-time points and assign ranks
            leaderboard_data.sort(key=lambda x: x['all_time_points'], reverse=True)
            for index, user in enumerate(leaderboard_data):
                user['current_rank'] = index + 1
            
            return jsonify({'leaderboard': leaderboard_data})
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    @app.route('/api/user/stats')
    @login_required
    def get_user_stats():
        try:
            stats = Stats.query.filter_by(user_id=current_user.id).first()
            if not stats:
                stats = Stats(user_id=current_user.id, xp=0, level=1, streak=0)
                db.session.add(stats)
                db.session.commit()
            
            # Calculate additional stats
            total_workouts = ActivityLog.query.filter_by(user_id=current_user.id).count()
            goals_completed = FitnessGoal.query.filter_by(user_id=current_user.id, is_active=False).count()
            
            # Calculate average weekly points
            weekly_points = stats.xp + (stats.streak * 10)
            monthly_points = weekly_points * 4
            avg_weekly_points = weekly_points
            
            user_data = {
                'username': current_user.username,
                'weekly_points': weekly_points,
                'monthly_points': monthly_points,
                'all_time_points': stats.xp + (stats.level * 100),
                'total_workouts': total_workouts,
                'current_streak': stats.streak,
                'best_streak': stats.streak,  # Could be tracked separately
                'goals_completed': goals_completed,
                'avg_weekly_points': avg_weekly_points
            }
            
            return jsonify({'stats': user_data})
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    # Challenges Page Route
    @app.route('/challenges')
    @login_required
    def challenges_page():
        return render_template('challenges.html')
    
    # API: Get all available challenges
    @app.route('/api/challenges', methods=['GET'])
    @login_required
    def get_challenges():
        from app.models import Challenge
        import json
        
        challenges = Challenge.query.all()
        challenges_data = []
        for challenge in challenges:
            challenges_data.append({
                'id': challenge.id,
                'name': challenge.name,
                'description': challenge.description,
                'type': challenge.type,
                'duration': challenge.duration,
                'difficulty': challenge.difficulty,
                'points': challenge.points,
                'participants': challenge.participants,
                'requirements': json.loads(challenge.requirements) if challenge.requirements else [],
                'rewards': json.loads(challenge.rewards) if challenge.rewards else []
            })
        
        return jsonify({'challenges': challenges_data})
    
    # API: Get user's challenges
    @app.route('/api/user/challenges', methods=['GET'])
    @login_required
    def get_user_challenges():
        from app.models import UserChallenge, Challenge
        
        user_challenges = UserChallenge.query.filter_by(user_id=current_user.id).all()
        user_challenges_data = []
        
        for uc in user_challenges:
            challenge = Challenge.query.get(uc.challenge_id)
            if challenge:
                days_left = 0
                if uc.end_date:
                    from datetime import datetime
                    days_left = (uc.end_date - datetime.utcnow()).days
                
                user_challenges_data.append({
                    'id': uc.id,
                    'challenge_id': uc.challenge_id,
                    'status': uc.status,
                    'progress': uc.progress,
                    'total': uc.total,
                    'start_date': uc.start_date.isoformat() if uc.start_date else None,
                    'end_date': uc.end_date.isoformat() if uc.end_date else None,
                    'days_left': days_left,
                    'challenge_name': challenge.name,
                    'challenge_points': challenge.points
                })
        
        return jsonify({'user_challenges': user_challenges_data})
    
    # API: Join a challenge
    @app.route('/api/challenges/join', methods=['POST'])
    @login_required
    def join_challenge():
        from app.models import UserChallenge, Challenge
        from datetime import datetime, timedelta
        import json
        
        data = request.get_json()
        challenge_id = data.get('challenge_id')
        
        if not challenge_id:
            return jsonify({'success': False, 'message': 'Challenge ID required'}), 400
        
        # Check if already joined
        existing = UserChallenge.query.filter_by(
            user_id=current_user.id,
            challenge_id=challenge_id,
            status='active'
        ).first()
        
        if existing:
            return jsonify({'success': False, 'message': 'Already joined this challenge'}), 400
        
        challenge = Challenge.query.get(challenge_id)
        if not challenge:
            return jsonify({'success': False, 'message': 'Challenge not found'}), 404
        
        # Create user challenge
        end_date = datetime.utcnow() + timedelta(days=challenge.duration)
        user_challenge = UserChallenge(
            user_id=current_user.id,
            challenge_id=challenge_id,
            status='active',
            progress=0,
            total=challenge.duration,
            start_date=datetime.utcnow(),
            end_date=end_date
        )
        
        # Increment participants count
        challenge.participants += 1
        
        db.session.add(user_challenge)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Successfully joined "{challenge.name}"!',
            'user_challenge': {
                'id': user_challenge.id,
                'challenge_id': challenge_id,
                'status': 'active',
                'progress': 0,
                'total': challenge.duration,
                'start_date': user_challenge.start_date.isoformat(),
                'end_date': end_date.isoformat(),
                'days_left': challenge.duration
            }
        })
    
    # API: Leave a challenge
    @app.route('/api/challenges/leave', methods=['POST'])
    @login_required
    def leave_challenge():
        from app.models import UserChallenge, Challenge
        
        data = request.get_json()
        user_challenge_id = data.get('user_challenge_id')
        
        if not user_challenge_id:
            return jsonify({'success': False, 'message': 'User challenge ID required'}), 400
        
        user_challenge = UserChallenge.query.get(user_challenge_id)
        if not user_challenge or user_challenge.user_id != current_user.id:
            return jsonify({'success': False, 'message': 'Challenge not found'}), 404
        
        # Decrement participants count
        challenge = Challenge.query.get(user_challenge.challenge_id)
        if challenge and challenge.participants > 0:
            challenge.participants -= 1
        
        db.session.delete(user_challenge)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Challenge left successfully'})
    
    # API: Update challenge progress
    @app.route('/api/challenges/update-progress', methods=['POST'])
    @login_required
    def update_challenge_progress():
        from app.models import UserChallenge, Challenge, Stats
        from datetime import datetime
        
        data = request.get_json()
        user_challenge_id = data.get('user_challenge_id')
        new_progress = data.get('progress')
        
        if not user_challenge_id or new_progress is None:
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
        user_challenge = UserChallenge.query.get(user_challenge_id)
        if not user_challenge or user_challenge.user_id != current_user.id:
            return jsonify({'success': False, 'message': 'Challenge not found'}), 404
        
        # Update progress
        user_challenge.progress = min(int(new_progress), user_challenge.total)
        
        # Check if completed
        if user_challenge.progress >= user_challenge.total:
            user_challenge.status = 'completed'
            user_challenge.completed_date = datetime.utcnow()
            
            # Award points
            challenge = Challenge.query.get(user_challenge.challenge_id)
            if challenge:
                stats = Stats.query.filter_by(user_id=current_user.id).first()
                if stats:
                    stats.xp += challenge.points
                    new_level = (stats.xp // 100) + 1
                    if new_level > stats.level:
                        stats.level = new_level
                    db.session.commit()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Progress updated',
            'progress': user_challenge.progress,
            'status': user_challenge.status
        })
    
    # Seed challenges (for initialization - no login required)
    @app.route('/api/challenges/seed', methods=['POST'])
    def seed_challenges():
        from app.models import Challenge
        import json
        
        # Only allow if no challenges exist
        if Challenge.query.count() > 0:
            return jsonify({'success': False, 'message': 'Challenges already exist'}), 400
        
        challenges_data = [
            {
                'name': '30-Day Transformation',
                'description': 'Complete 30 workouts in 30 days and transform your fitness level',
                'type': 'general',
                'duration': 30,
                'difficulty': 'intermediate',
                'points': 500,
                'participants': 0,
                'requirements': json.dumps(['30 workouts', 'Any type', 'Minimum 20 minutes']),
                'rewards': json.dumps(['500 points', 'Badge', 'Certificate'])
            },
            {
                'name': 'Strength Builder',
                'description': 'Build serious strength with 20 strength training sessions',
                'type': 'strength',
                'duration': 21,
                'difficulty': 'advanced',
                'points': 350,
                'participants': 0,
                'requirements': json.dumps(['20 strength workouts', '3x per week minimum', 'Progressive overload']),
                'rewards': json.dumps(['350 points', 'Strength Badge', 'Muscle icon'])
            },
            {
                'name': 'Cardio Crusher',
                'description': 'Push your limits with 15 intense cardio sessions',
                'type': 'cardio',
                'duration': 15,
                'difficulty': 'intermediate',
                'points': 250,
                'participants': 0,
                'requirements': json.dumps(['15 cardio workouts', '30+ minutes each', 'Heart rate zone 3+']),
                'rewards': json.dumps(['250 points', 'Cardio Badge', 'Heart icon'])
            },
            {
                'name': 'Weight Loss Warrior',
                'description': 'Lose weight through consistent exercise and healthy habits',
                'type': 'weight_loss',
                'duration': 28,
                'difficulty': 'beginner',
                'points': 400,
                'participants': 0,
                'requirements': json.dumps(['25 workouts', 'Track weight weekly', 'Healthy eating log']),
                'rewards': json.dumps(['400 points', 'Weight Loss Badge', 'Scale icon'])
            },
            {
                'name': 'Endurance Elite',
                'description': 'Build incredible endurance with long-duration workouts',
                'type': 'endurance',
                'duration': 35,
                'difficulty': 'advanced',
                'points': 450,
                'participants': 0,
                'requirements': json.dumps(['20 endurance workouts', '45+ minutes each', 'Progressive distance/time']),
                'rewards': json.dumps(['450 points', 'Endurance Badge', 'Mountain icon'])
            },
            {
                'name': 'Morning Routine Master',
                'description': 'Develop a consistent morning workout routine',
                'type': 'general',
                'duration': 14,
                'difficulty': 'beginner',
                'points': 200,
                'participants': 0,
                'requirements': json.dumps(['14 morning workouts', 'Before 8 AM', 'Any type']),
                'rewards': json.dumps(['200 points', 'Early Bird Badge', 'Sun icon'])
            }
        ]
        
        for challenge_data in challenges_data:
            challenge = Challenge(**challenge_data)
            db.session.add(challenge)
        
        db.session.commit()
        
        return jsonify({'success': True, 'message': f'Seeded {len(challenges_data)} challenges'})
    
    # Groups Page Route
    @app.route('/groups')
    @login_required
    def groups_page():
        return render_template('groups.html')
    
    # API: Get all available groups
    @app.route('/api/groups', methods=['GET'])
    @login_required
    def get_groups():
        from app.models import Group, User
        import json
        
        groups = Group.query.all()
        groups_data = []
        for group in groups:
            admin = User.query.get(group.admin_id) if group.admin_id else None
            groups_data.append({
                'id': group.id,
                'name': group.name,
                'description': group.description,
                'type': group.type,
                'privacy': group.privacy,
                'members': group.members,
                'activity_level': group.activity_level,
                'admin': admin.username if admin else 'Unknown',
                'tags': json.loads(group.tags) if group.tags else [],
                'created_date': group.created_at.isoformat() if group.created_at else None
            })
        
        return jsonify({'groups': groups_data})
    
    # API: Get user's groups
    @app.route('/api/user/groups', methods=['GET'])
    @login_required
    def get_user_groups():
        from app.models import UserGroup, Group
        
        user_groups = UserGroup.query.filter_by(user_id=current_user.id).all()
        user_groups_data = []
        
        for ug in user_groups:
            group = Group.query.get(ug.group_id)
            if group:
                user_groups_data.append({
                    'id': ug.id,
                    'group_id': ug.group_id,
                    'role': ug.role,
                    'joined_date': ug.joined_date.isoformat() if ug.joined_date else None,
                    'unread_messages': ug.unread_messages,
                    'group_name': group.name,
                    'group_description': group.description,
                    'group_members': group.members
                })
        
        return jsonify({'user_groups': user_groups_data})
    
    # API: Create a group
    @app.route('/api/groups/create', methods=['POST'])
    @login_required
    def create_group():
        from app.models import Group, UserGroup
        import json
        
        data = request.get_json()
        name = data.get('name')
        description = data.get('description')
        group_type = data.get('type')
        privacy = data.get('privacy')
        
        if not all([name, description, group_type, privacy]):
            return jsonify({'success': False, 'message': 'All fields required'}), 400
        
        # Create group
        group = Group(
            name=name,
            description=description,
            type=group_type,
            privacy=privacy,
            members=1,
            activity_level='low',
            admin_id=current_user.id,
            tags=json.dumps([group_type])
        )
        
        db.session.add(group)
        db.session.flush()  # Get the group ID
        
        # Add creator as admin
        user_group = UserGroup(
            user_id=current_user.id,
            group_id=group.id,
            role='admin',
            joined_date=datetime.utcnow(),
            unread_messages=0
        )
        
        db.session.add(user_group)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Group "{name}" created successfully!',
            'group': {
                'id': group.id,
                'name': group.name,
                'description': group.description,
                'type': group.type,
                'privacy': group.privacy,
                'members': group.members
            }
        })
    
    # API: Join a group
    @app.route('/api/groups/join', methods=['POST'])
    @login_required
    def join_group():
        from app.models import UserGroup, Group
        
        data = request.get_json()
        group_id = data.get('group_id')
        
        if not group_id:
            return jsonify({'success': False, 'message': 'Group ID required'}), 400
        
        # Check if already a member
        existing = UserGroup.query.filter_by(
            user_id=current_user.id,
            group_id=group_id
        ).first()
        
        if existing:
            return jsonify({'success': False, 'message': 'Already a member'}), 400
        
        group = Group.query.get(group_id)
        if not group:
            return jsonify({'success': False, 'message': 'Group not found'}), 404
        
        # Create user group
        user_group = UserGroup(
            user_id=current_user.id,
            group_id=group_id,
            role='member',
            joined_date=datetime.utcnow(),
            unread_messages=0
        )
        
        # Increment members count
        group.members += 1
        
        db.session.add(user_group)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Successfully joined "{group.name}"!',
            'user_group': {
                'id': user_group.id,
                'group_id': group_id,
                'role': 'member',
                'joined_date': user_group.joined_date.isoformat()
            }
        })
    
    # API: Leave a group
    @app.route('/api/groups/leave', methods=['POST'])
    @login_required
    def leave_group():
        from app.models import UserGroup, Group
        
        data = request.get_json()
        user_group_id = data.get('user_group_id')
        
        if not user_group_id:
            return jsonify({'success': False, 'message': 'User group ID required'}), 400
        
        user_group = UserGroup.query.get(user_group_id)
        if not user_group or user_group.user_id != current_user.id:
            return jsonify({'success': False, 'message': 'Group not found'}), 404
        
        # Decrement members count
        group = Group.query.get(user_group.group_id)
        if group and group.members > 0:
            group.members -= 1
        
        db.session.delete(user_group)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Group left successfully'})
    
    # API: Get group messages
    @app.route('/api/groups/<int:group_id>/messages', methods=['GET'])
    @login_required
    def get_group_messages(group_id):
        from app.models import GroupMessage, UserGroup, Group
        
        # Check if user is a member
        membership = UserGroup.query.filter_by(
            user_id=current_user.id,
            group_id=group_id
        ).first()
        
        if not membership:
            return jsonify({'success': False, 'message': 'Not a member of this group'}), 403
        
        messages = GroupMessage.query.filter_by(group_id=group_id).order_by(GroupMessage.created_at.asc()).limit(50).all()
        messages_data = []
        
        for msg in messages:
            messages_data.append({
                'id': msg.id,
                'user_id': msg.user_id,
                'username': msg.user.username if msg.user else 'Unknown',
                'message': msg.message,
                'created_at': msg.created_at.isoformat() if msg.created_at else None
            })
        
        # Reset unread count
        membership.unread_messages = 0
        db.session.commit()
        
        return jsonify({'messages': messages_data})
    
    # API: Send group message
    @app.route('/api/groups/<int:group_id>/messages', methods=['POST'])
    @login_required
    def send_group_message(group_id):
        from app.models import GroupMessage, UserGroup, Group
        
        # Check if user is a member
        membership = UserGroup.query.filter_by(
            user_id=current_user.id,
            group_id=group_id
        ).first()
        
        if not membership:
            return jsonify({'success': False, 'message': 'Not a member of this group'}), 403
        
        data = request.get_json()
        message = data.get('message')
        
        if not message:
            return jsonify({'success': False, 'message': 'Message required'}), 400
        
        # Create message
        group_message = GroupMessage(
            group_id=group_id,
            user_id=current_user.id,
            message=message
        )
        
        db.session.add(group_message)
        
        # Update group activity level
        group = Group.query.get(group_id)
        if group:
            group.activity_level = 'high'
        
        # Increment unread count for all other members
        other_members = UserGroup.query.filter(
            UserGroup.group_id == group_id,
            UserGroup.user_id != current_user.id
        ).all()
        
        for member in other_members:
            member.unread_messages += 1
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Message sent',
            'group_message': {
                'id': group_message.id,
                'user_id': current_user.id,
                'username': current_user.username,
                'message': message,
                'created_at': group_message.created_at.isoformat()
            }
        })
    
    # Seed groups (for initialization)
    @app.route('/api/groups/seed', methods=['POST'])
    def seed_groups():
        from app.models import Group
        import json
        
        # Only allow if no groups exist
        if Group.query.count() > 0:
            return jsonify({'success': False, 'message': 'Groups already exist'}), 400
        
        groups_data = [
            {
                'name': 'Beginners Circle',
                'description': 'A supportive community for fitness beginners to learn and grow together',
                'type': 'beginner',
                'privacy': 'public',
                'members': 234,
                'activity_level': 'high',
                'admin_id': None,
                'tags': json.dumps(['beginner', 'support', 'learning'])
            },
            {
                'name': 'Weight Loss Warriors',
                'description': 'Dedicated to supporting each other on weight loss journeys',
                'type': 'weight_loss',
                'privacy': 'public',
                'members': 567,
                'activity_level': 'very_high',
                'admin_id': None,
                'tags': json.dumps(['weight_loss', 'motivation', 'diet'])
            },
            {
                'name': 'Strength Builders',
                'description': 'For those serious about building muscle and strength',
                'type': 'strength',
                'privacy': 'public',
                'members': 423,
                'activity_level': 'medium',
                'admin_id': None,
                'tags': json.dumps(['strength', 'muscle', 'powerlifting'])
            },
            {
                'name': 'Cardio Kings',
                'description': 'Cardio enthusiasts pushing their limits together',
                'type': 'cardio',
                'privacy': 'public',
                'members': 312,
                'activity_level': 'high',
                'admin_id': None,
                'tags': json.dumps(['cardio', 'endurance', 'running'])
            },
            {
                'name': 'Advanced Athletes',
                'description': 'Elite fitness community for serious athletes',
                'type': 'advanced',
                'privacy': 'private',
                'members': 89,
                'activity_level': 'medium',
                'admin_id': None,
                'tags': json.dumps(['advanced', 'elite', 'competition'])
            },
            {
                'name': 'Yoga & Mindfulness',
                'description': 'Combining physical fitness with mental wellness',
                'type': 'general',
                'privacy': 'public',
                'members': 178,
                'activity_level': 'low',
                'admin_id': None,
                'tags': json.dumps(['yoga', 'mindfulness', 'flexibility'])
            }
        ]
        
        for group_data in groups_data:
            group = Group(**group_data)
            db.session.add(group)
        
        db.session.commit()
        
        return jsonify({'success': True, 'message': f'Seeded {len(groups_data)} groups'})
