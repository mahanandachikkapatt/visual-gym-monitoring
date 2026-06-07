// Enhanced Dashboard JavaScript with all modules

class EnhancedDashboard {
    constructor() {
        this.init();
    }

    init() {
        this.loadUserProfile();
        this.loadGoals();
        this.loadProgress();
        this.loadDietPlans();
        this.loadWorkoutPlans();
        this.loadLeaderboard();
        this.setupEventListeners();
        this.initializeSmartwatch();
    }

    setupEventListeners() {
        // Device type change handler
        const deviceType = document.getElementById('device-type');
        if (deviceType) {
            deviceType.addEventListener('change', (e) => {
                const manualEntry = document.getElementById('manual-entry');
                if (e.target.value === 'manual') {
                    manualEntry.classList.remove('hidden');
                } else {
                    manualEntry.classList.add('hidden');
                }
            });
        }

        // Form submissions
        this.setupForm('goals-form', this.handleGoalSubmit.bind(this));
        this.setupForm('progress-form', this.handleProgressSubmit.bind(this));
        this.setupForm('workout-form', this.handleWorkoutSubmit.bind(this));
    }

    setupForm(formId, handler) {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                handler(e);
            });
        }
    }

    async loadUserProfile() {
        try {
            const response = await fetch('/api/user/profile');
            const data = await response.json();
            
            if (data.profile) {
                this.updateProfileDisplay(data.profile);
                this.calculateBMI(data.profile);
            }
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    }

    updateProfileDisplay(profile) {
        const goalElement = document.getElementById('user-goal');
        if (goalElement && profile.fitness_goal) {
            const goalNames = {
                'weight_loss': 'Weight Loss',
                'weight_gain': 'Weight Gain',
                'muscle_building': 'Muscle Building',
                'six_pack': 'Six Pack Abs',
                'biceps_strength': 'Biceps Strength'
            };
            goalElement.textContent = goalNames[profile.fitness_goal] || 'Not Set';
        }
    }

    calculateBMI(profile) {
        if (profile.height && profile.weight) {
            const bmi = (profile.weight / ((profile.height / 100) ** 2)).toFixed(1);
            const bmiElement = document.getElementById('user-bmi');
            if (bmiElement) {
                bmiElement.textContent = bmi;
                
                // Color code BMI
                if (bmi < 18.5) {
                    bmiElement.className = 'text-blue-400 font-bold';
                } else if (bmi < 25) {
                    bmiElement.className = 'text-green-400 font-bold';
                } else if (bmi < 30) {
                    bmiElement.className = 'text-yellow-400 font-bold';
                } else {
                    bmiElement.className = 'text-red-400 font-bold';
                }
            }
        }
    }

    async loadGoals() {
        try {
            const response = await fetch('/api/fitness/goals');
            const data = await response.json();
            
            const container = document.getElementById('goals-container');
            if (container) {
                if (data.goals && data.goals.length > 0) {
                    container.innerHTML = '';
                    data.goals.forEach(goal => {
                        container.appendChild(this.createGoalElement(goal));
                    });
                } else {
                    container.innerHTML = '<p class="text-gray-400">No goals set yet. Click "Add Goal" to get started!</p>';
                }
            }
        } catch (error) {
            console.error('Error loading goals:', error);
        }
    }

    createGoalElement(goal) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-3 rounded-lg';
        
        const goalNames = {
            'weight_loss': 'Weight Loss',
            'weight_gain': 'Weight Gain',
            'muscle_building': 'Muscle Building',
            'six_pack': 'Six Pack Abs',
            'biceps_strength': 'Biceps Strength'
        };

        div.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <span class="font-bold">${goalNames[goal.goal_type] || goal.goal_type}</span>
                <span class="text-sm text-gray-400">${goal.progress_percentage.toFixed(1)}%</span>
            </div>
            <div class="w-full bg-gray-600 rounded-full h-2 mb-2">
                <div class="bg-green-500 h-2 rounded-full transition-all duration-500" style="width: ${goal.progress_percentage}%"></div>
            </div>
            <div class="text-xs text-gray-400">
                Target: ${goal.target_value} | Current: ${goal.current_value.toFixed(1)}
            </div>
        `;
        
        return div;
    }

    async loadProgress() {
        try {
            const response = await fetch('/api/progress/reports');
            const data = await response.json();
            
            const container = document.getElementById('progress-container');
            if (container) {
                if (data.reports && data.reports.length > 0) {
                    container.innerHTML = '';
                    data.reports.slice(0, 3).forEach(report => {
                        container.appendChild(this.createProgressElement(report));
                    });
                } else {
                    container.innerHTML = '<p class="text-gray-400">No progress reports yet. Start tracking your journey!</p>';
                }
            }
        } catch (error) {
            console.error('Error loading progress:', error);
        }
    }

    createProgressElement(report) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-3 rounded-lg';
        
        const date = new Date(report.report_date).toLocaleDateString();
        
        div.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <span class="font-bold">${date}</span>
            </div>
            <div class="text-sm text-gray-300">
                ${report.weight ? `Weight: ${report.weight}kg` : ''}
                ${report.body_fat_percentage ? ` | Body Fat: ${report.body_fat_percentage}%` : ''}
                ${report.muscle_mass ? ` | Muscle: ${report.muscle_mass}kg` : ''}
            </div>
            ${report.progress_notes ? `<div class="text-xs text-gray-400 mt-1">${report.progress_notes}</div>` : ''}
        `;
        
        return div;
    }

    async loadDietPlans() {
        try {
            const response = await fetch('/api/diet/plans');
            const data = await response.json();
            
            const container = document.getElementById('diet-container');
            if (container) {
                if (data.plans && data.plans.length > 0) {
                    container.innerHTML = '';
                    data.plans.slice(0, 3).forEach(plan => {
                        container.appendChild(this.createDietElement(plan));
                    });
                } else {
                    container.innerHTML = '<p class="text-gray-400">No diet plans yet. Get personalized recommendations!</p>';
                }
            }
        } catch (error) {
            console.error('Error loading diet plans:', error);
        }
    }

    createDietElement(plan) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-3 rounded-lg';
        
        div.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                <span class="font-bold">${plan.food_name}</span>
                <span class="text-sm text-green-400">${plan.calories} cal</span>
            </div>
            <div class="text-sm text-gray-300">
                ${plan.meal_type.charAt(0).toUpperCase() + plan.meal_type.slice(1)}
                ${plan.protein ? ` | Protein: ${plan.protein}g` : ''}
                ${plan.carbs ? ` | Carbs: ${plan.carbs}g` : ''}
            </div>
        `;
        
        return div;
    }

    async loadWorkoutPlans() {
        try {
            const response = await fetch('/api/diet/plans'); // Reusing diet plans API for workout suggestions
            const data = await response.json();
            
            const container = document.getElementById('workout-container');
            if (container) {
                container.innerHTML = this.generateWorkoutSuggestions();
            }
        } catch (error) {
            console.error('Error loading workout plans:', error);
        }
    }

    generateWorkoutSuggestions() {
        const workouts = [
            { name: 'Morning Cardio', duration: '30 min', calories: '300 cal', type: 'cardio' },
            { name: 'Upper Body Strength', duration: '45 min', calories: '250 cal', type: 'strength' },
            { name: 'HIIT Session', duration: '20 min', calories: '400 cal', type: 'hiit' }
        ];

        let html = '';
        workouts.forEach(workout => {
            html += `
                <div class="bg-gray-700 p-3 rounded-lg">
                    <div class="flex justify-between items-center mb-2">
                        <span class="font-bold">${workout.name}</span>
                        <span class="text-sm text-blue-400">${workout.calories}</span>
                    </div>
                    <div class="text-sm text-gray-300">
                        ${workout.duration} | ${workout.type.charAt(0).toUpperCase() + workout.type.slice(1)}
                    </div>
                </div>
            `;
        });
        
        return html;
    }

    async loadLeaderboard() {
        try {
            const response = await fetch('/api/leaderboard');
            const data = await response.json();
            
            if (data.leaderboard) {
                this.updateLeaderboardDisplay('weekly-leaderboard', data.leaderboard, 'weekly_points');
                this.updateLeaderboardDisplay('monthly-leaderboard', data.leaderboard, 'monthly_points');
                this.updateLeaderboardDisplay('alltime-leaderboard', data.leaderboard, 'all_time_points');
            }
        } catch (error) {
            console.error('Error loading leaderboard:', error);
        }
    }

    updateLeaderboardDisplay(containerId, data, pointsField) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = '';
            
            data.sort((a, b) => b[pointsField] - a[pointsField]);
            
            data.slice(0, 5).forEach((user, index) => {
                const div = document.createElement('div');
                div.className = 'flex justify-between items-center p-2 rounded';
                
                const medal = index === 0 ? 'medal' : index === 1 ? 'medal-silver' : index === 2 ? 'medal-bronze' : '';
                
                div.innerHTML = `
                    <div class="flex items-center space-x-2">
                        <span class="text-lg">${index + 1}</span>
                        <span>${user.username}</span>
                    </div>
                    <span class="font-bold">${user[pointsField]} pts</span>
                `;
                
                container.appendChild(div);
            });
        }
    }

    initializeSmartwatch() {
        // Check for Web Bluetooth API availability
        if (navigator.bluetooth) {
            console.log('Web Bluetooth API available');
        }
    }

    async handleGoalSubmit(e) {
        const formData = new FormData(e.target);
        const goalData = Object.fromEntries(formData.entries());
        
        try {
            const response = await fetch('/api/fitness/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(goalData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Goal created successfully!', 'success');
                closeModal('goals-modal');
                this.loadGoals();
            } else {
                showNotification(result.message || 'Error creating goal', 'error');
            }
        } catch (error) {
            showNotification('Error creating goal', 'error');
        }
    }

    async handleProgressSubmit(e) {
        const formData = new FormData(e.target);
        const progressData = Object.fromEntries(formData.entries());
        
        try {
            const response = await fetch('/api/progress/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(progressData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Progress report saved!', 'success');
                closeModal('progress-modal');
                this.loadProgress();
            } else {
                showNotification(result.message || 'Error saving progress', 'error');
            }
        } catch (error) {
            showNotification('Error saving progress', 'error');
        }
    }

    async handleWorkoutSubmit(e) {
        const formData = new FormData(e.target);
        const workoutData = Object.fromEntries(formData.entries());
        
        try {
            const response = await fetch('/log-workout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    workout_type: workoutData.workout_type,
                    duration: parseInt(workoutData.workout_duration),
                    calories: parseInt(workoutData.workout_calories) || 0
                })
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Workout logged successfully!', 'success');
                closeModal('workout-modal');
                updateStatsUI(result.stats);
                if (typeof updateAvatar === 'function') {
                    updateAvatar(result.stats);
                }
            } else {
                showNotification(result.message || 'Error logging workout', 'error');
            }
        } catch (error) {
            showNotification('Error logging workout', 'error');
        }
    }
}

// Smartwatch integration functions
async function syncSmartwatch() {
    const deviceType = document.getElementById('device-type').value;
    
    if (!deviceType) {
        showNotification('Please select a device type', 'error');
        return;
    }

    let syncData = {
        device_type: deviceType
    };

    if (deviceType === 'manual') {
        syncData.steps = parseInt(document.getElementById('steps').value) || 0;
        syncData.calories_burned = parseInt(document.getElementById('calories-burned').value) || 0;
        syncData.active_minutes = parseInt(document.getElementById('active-minutes').value) || 0;
    } else {
        // Simulate smartwatch data
        syncData.steps = Math.floor(Math.random() * 10000) + 5000;
        syncData.calories_burned = Math.floor(Math.random() * 500) + 200;
        syncData.active_minutes = Math.floor(Math.random() * 120) + 30;
        syncData.sleep_hours = (Math.random() * 3 + 6).toFixed(1);
        syncData.distance_km = (Math.random() * 10 + 2).toFixed(1);
    }

    try {
        const response = await fetch('/api/smartwatch/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(syncData)
        });

        const result = await response.json();
        if (result.success) {
            showNotification(`${deviceType === 'manual' ? 'Manual data' : deviceType.charAt(0).toUpperCase() + deviceType.slice(1)} synced successfully!`, 'success');
        } else {
            showNotification(result.message || 'Error syncing data', 'error');
        }
    } catch (error) {
        showNotification('Error syncing data', 'error');
    }
}

// Modal functions
function showGoalsModal() {
    document.getElementById('goals-modal').classList.remove('hidden');
}

function showProgressModal() {
    document.getElementById('progress-modal').classList.remove('hidden');
}

function showWorkoutModal() {
    document.getElementById('workout-modal').classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

// Notification function
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 slide-in ${
        type === 'success' ? 'bg-green-600' :
        type === 'warning' ? 'bg-yellow-600' :
        type === 'error' ? 'bg-red-600' :
        'bg-blue-600'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EnhancedDashboard();
    
    // Load initial data and avatar
    loadInitialData();
});

// Keep existing functions for compatibility
async function loadInitialData() {
    try {
        const avatarResponse = await fetch('/get-avatar-state');
        const avatarData = await avatarResponse.json();
        
        if (avatarData && !avatarData.error) {
            if (typeof updateAvatar === 'function') {
                updateAvatar(avatarData);
            }
        }
    } catch (error) {
        console.error('Error loading initial data:', error);
    }
}

async function updateChoice(choiceType, value = 1) {
    try {
        const response = await fetch('/update-choice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ choice_type: choiceType, value: value })
        });
        
        const data = await response.json();
        
        if (data.success) {
            console.log('Button click successful, updating UI with stats:', data.stats);
            updateStatsUI(data.stats);
            if (typeof updateAvatar === 'function') {
                console.log('Calling updateAvatar with stats:', data.stats);
                updateAvatar(data.stats);
            } else {
                console.error('updateAvatar function not available');
            }
            showNotification(data.message, data.xp_gained >= 0 ? 'success' : 'warning');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error updating choice:', error);
        showNotification('Error updating choice', 'error');
    }
}

function updateStatsUI(stats) {
    document.getElementById('level').textContent = stats.level;
    document.getElementById('xp').textContent = stats.xp;
    document.getElementById('streak').textContent = stats.streak;
    
    const xpInLevel = stats.xp % 100;
    document.getElementById('xp-bar').style.width = xpInLevel + '%';
    
    document.getElementById('fat-value').textContent = stats.fat;
    document.getElementById('fat-bar').style.width = stats.fat + '%';
    
    document.getElementById('muscle-value').textContent = stats.muscle;
    document.getElementById('muscle-bar').style.width = stats.muscle + '%';
    
    document.getElementById('energy-value').textContent = stats.energy;
    document.getElementById('energy-bar').style.width = stats.energy + '%';
    
    document.getElementById('health-value').textContent = stats.health;
    document.getElementById('health-bar').style.width = stats.health + '%';
    
    updateBarColor('fat-bar', stats.fat, true);
    updateBarColor('muscle-bar', stats.muscle, false);
    updateBarColor('energy-bar', stats.energy, false);
    updateBarColor('health-bar', stats.health, false);
}

function updateBarColor(barId, value, isInverted) {
    const bar = document.getElementById(barId);
    if (isInverted) {
        if (value > 70) {
            bar.style.backgroundColor = '#dc2626';
        } else if (value > 40) {
            bar.style.backgroundColor = '#eab308';
        } else {
            bar.style.backgroundColor = '#22c55e';
        }
    } else {
        if (value < 30) {
            bar.style.backgroundColor = '#dc2626';
        } else if (value < 60) {
            bar.style.backgroundColor = '#eab308';
        } else {
            bar.style.backgroundColor = '#22c55e';
        }
    }
}
