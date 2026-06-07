// Goals Page JavaScript - Fixed Version
class GoalsManager {
    constructor() {
        this.goals = [];
        this.init();
    }

    init() {
        this.loadGoals();
        this.loadGoalHistory();
        this.setupEventListeners();
    }

    setupEventListeners() {
        const goalForm = document.getElementById('goal-form');
        if (goalForm) {
            goalForm.addEventListener('submit', (e) => this.handleGoalSubmit(e));
        }
    }

    async loadGoals() {
        try {
            const response = await fetch('/api/fitness/goals');
            const data = await response.json();
            
            if (data.goals) {
                this.goals = data.goals;
                this.displayGoals(data.goals);
                this.updateStats(data.goals);
            }
        } catch (error) {
            console.error('Error loading goals:', error);
            this.showError('goals-container', 'Error loading goals');
        }
    }

    async loadGoalHistory() {
        try {
            const response = await fetch('/api/fitness/goals/history');
            const data = await response.json();
            
            const container = document.getElementById('goals-history');
            if (container) {
                if (data.history && data.history.length > 0) {
                    container.innerHTML = '';
                    data.history.forEach(goal => {
                        container.appendChild(this.createHistoryElement(goal));
                    });
                } else {
                    container.innerHTML = '<p class="text-gray-400">No completed goals yet</p>';
                }
            }
        } catch (error) {
            console.error('Error loading goal history:', error);
        }
    }

    displayGoals(goals) {
        const container = document.getElementById('goals-container');
        if (!container) return;

        if (goals.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <div class="text-gray-400 mb-4">No active goals yet</div>
                    <button onclick="showGoalModal()" class="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg">
                        Create Your First Goal
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        goals.forEach(goal => {
            container.appendChild(this.createGoalElement(goal));
        });
    }

    createGoalElement(goal) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-6 rounded-lg';
        
        const goalColors = {
            'weight_loss': 'text-red-400',
            'weight_gain': 'text-blue-400',
            'muscle_building': 'text-purple-400',
            'six_pack': 'text-yellow-400',
            'biceps_strength': 'text-green-400',
            'endurance': 'text-orange-400',
            'flexibility': 'text-pink-400'
        };

        const goalNames = {
            'weight_loss': 'Weight Loss',
            'weight_gain': 'Weight Gain',
            'muscle_building': 'Muscle Building',
            'six_pack': 'Six Pack Abs',
            'biceps_strength': 'Biceps Strength',
            'endurance': 'Endurance',
            'flexibility': 'Flexibility'
        };

        const progressPercentage = goal.target_value > 0 ? (goal.current_value / goal.target_value * 100) : 0;
        const daysLeft = this.calculateDaysLeft(goal.target_date);
        const isOnTrack = this.isOnTrack(progressPercentage, daysLeft);
        const goalId = goal.id;

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold ${goalColors[goal.goal_type] || 'text-gray-400'}">${goalNames[goal.goal_type] || goal.goal_type}</h3>
                    <div class="text-sm text-gray-400 mt-1">
                        Target: ${goal.target_value} | Current: ${goal.current_value.toFixed(1)}
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 rounded text-xs ${isOnTrack ? 'bg-green-600' : 'bg-yellow-600'}">
                        ${isOnTrack ? 'On Track' : 'Behind'}
                    </span>
                    <button onclick="goalsManager.showGoalDetails(${goalId})" class="text-blue-400 hover:text-blue-300">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div class="space-y-3">
                <div>
                    <div class="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span class="font-bold">${progressPercentage.toFixed(1)}%</span>
                    </div>
                    <div class="w-full bg-gray-600 rounded-full h-3 overflow-hidden">
                        <div class="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500" 
                             style="width: ${Math.min(progressPercentage, 100)}%"></div>
                    </div>
                </div>
                
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Started: ${new Date(goal.start_date).toLocaleDateString()}</span>
                    <span class="${daysLeft <= 7 ? 'text-red-400' : 'text-gray-400'}">
                        ${daysLeft > 0 ? daysLeft + ' days left' : 'Overdue'}
                    </span>
                </div>
            </div>
            
            <div class="flex space-x-2 mt-4">
                <button onclick="goalsManager.updateProgress(${goalId})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                    Update Progress
                </button>
                <button onclick="goalsManager.completeGoal(${goalId})" class="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm">
                    Complete
                </button>
                <button onclick="goalsManager.deleteGoal(${goalId})" class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm">
                    Delete
                </button>
            </div>
        `;
        
        return div;
    }

    createHistoryElement(goal) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-4 rounded-lg opacity-75';
        
        div.innerHTML = `
            <div class="flex justify-between items-center">
                <div>
                    <span class="font-bold">${goal.goal_type.replace('_', ' ').toUpperCase()}</span>
                    <div class="text-sm text-gray-400">
                        Completed: ${new Date(goal.completed_date).toLocaleDateString()}
                    </div>
                </div>
                <div class="text-green-400">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>
            </div>
        `;
        
        return div;
    }

    updateStats(goals) {
        const activeGoals = goals.length;
        const completedGoals = 0;
        const inProgressGoals = goals.filter(g => (g.current_value || 0) > 0).length;
        const successRate = 0;

        document.getElementById('active-goals-count').textContent = activeGoals;
        document.getElementById('completed-goals-count').textContent = completedGoals;
        document.getElementById('progress-goals-count').textContent = inProgressGoals;
        document.getElementById('success-rate').textContent = successRate.toFixed(0) + '%';
    }

    calculateDaysLeft(targetDate) {
        if (!targetDate) return 0;
        const target = new Date(targetDate);
        const today = new Date();
        const diffTime = target - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    isOnTrack(progressPercentage, daysLeft) {
        if (daysLeft <= 0) return progressPercentage >= 100;
        const requiredProgress = 100 - daysLeft;
        return progressPercentage >= requiredProgress;
    }

    async handleGoalSubmit(e) {
        e.preventDefault();

        const goalTypeEl = document.getElementById('goal-type');
        const targetEl = document.getElementById('goal-target');
        const dateEl = document.getElementById('goal-date');
        const descEl = document.getElementById('goal-description');

        const goalData = {
            goal_type: goalTypeEl ? goalTypeEl.value : null,
            target_value: targetEl && targetEl.value !== '' ? parseFloat(targetEl.value) : null,
            target_date: dateEl ? dateEl.value : null,
            description: descEl ? descEl.value : null
        };

        if (!goalData.goal_type || goalData.target_value === null || Number.isNaN(goalData.target_value) || !goalData.target_date) {
            showNotification('Please fill goal type, target value and target date', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/fitness/goals', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(goalData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Goal created successfully!', 'success');
                closeModal('goal-modal');
                this.loadGoals();
                e.target.reset();
            } else {
                showNotification(result.message || 'Error creating goal', 'error');
            }
        } catch (error) {
            showNotification('Error creating goal', 'error');
        }
    }

    async showGoalDetails(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (!goal) return;

        const modal = document.getElementById('goal-details-modal');
        const content = document.getElementById('goal-details-content');
        
        const progressPercentage = goal.target_value > 0 ? (goal.current_value / goal.target_value * 100) : 0;
        const daysLeft = this.calculateDaysLeft(goal.target_date);
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <span class="text-gray-400">Goal Type:</span>
                        <div class="font-bold">${goal.goal_type.replace('_', ' ').toUpperCase()}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Progress:</span>
                        <div class="font-bold">${progressPercentage.toFixed(1)}%</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Target:</span>
                        <div class="font-bold">${goal.target_value}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Current:</span>
                        <div class="font-bold">${goal.current_value.toFixed(1)}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Started:</span>
                        <div class="font-bold">${new Date(goal.start_date).toLocaleDateString()}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Target Date:</span>
                        <div class="font-bold">${new Date(goal.target_date).toLocaleDateString()}</div>
                    </div>
                </div>
                
                <div>
                    <div class="text-gray-400 mb-2">Progress Bar</div>
                    <div class="w-full bg-gray-600 rounded-full h-4 overflow-hidden">
                        <div class="bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full" style="width: ${Math.min(progressPercentage, 100)}%"></div>
                    </div>
                </div>
                
                <div class="text-sm">
                    <span class="text-gray-400">Days Left:</span>
                    <span class="${daysLeft <= 7 ? 'text-red-400 font-bold' : 'text-gray-300'}">
                        ${daysLeft > 0 ? daysLeft + ' days' : 'Overdue'}
                    </span>
                </div>
                
                <div class="flex space-x-3">
                    <button onclick="goalsManager.updateProgress(${goalId}); closeModal('goal-details-modal');" 
                            class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg">
                        Update Progress
                    </button>
                    <button onclick="goalsManager.completeGoal(${goalId}); closeModal('goal-details-modal');" 
                            class="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg">
                        Mark Complete
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    updateProgress(goalId) {
        const newValue = prompt('Enter new current value:');
        if (newValue && !isNaN(newValue)) {
            this.updateGoalProgress(goalId, parseFloat(newValue));
        }
    }

    async updateGoalProgress(goalId, newValue) {
        try {
            const response = await fetch(`/api/fitness/goals/${goalId}/progress`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ current_value: newValue })
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Progress updated successfully!', 'success');
                this.loadGoals();
            } else {
                showNotification(result.message || 'Error updating progress', 'error');
            }
        } catch (error) {
            showNotification('Error updating progress', 'error');
        }
    }

    async completeGoal(goalId) {
        if (!confirm('Are you sure you want to mark this goal as complete?')) return;
        
        try {
            const response = await fetch(`/api/fitness/goals/${goalId}/complete`, {
                method: 'PUT'
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Goal completed! Congratulations! ', 'success');
                this.loadGoals();
                this.loadGoalHistory();
            } else {
                showNotification(result.message || 'Error completing goal', 'error');
            }
        } catch (error) {
            showNotification('Error completing goal', 'error');
        }
    }

    async deleteGoal(goalId) {
        if (!confirm('Are you sure you want to delete this goal?')) return;
        
        try {
            const response = await fetch(`/api/fitness/goals/${goalId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Goal deleted successfully', 'success');
                this.loadGoals();
            } else {
                showNotification(result.message || 'Error deleting goal', 'error');
            }
        } catch (error) {
            showNotification('Error deleting goal', 'error');
        }
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Quick goal creation
function createQuickGoal(goalType) {
    const templates = {
        'weight_loss': { target: 10, days: 90, unit: 'kg' },
        'muscle_building': { target: 5, days: 120, unit: 'kg' },
        'endurance': { target: 10, days: 60, unit: 'km' }
    };
    
    const template = templates[goalType];
    if (template) {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + template.days);
        
        document.getElementById('goal-type').value = goalType;
        document.getElementById('goal-target').value = template.target;
        document.getElementById('goal-date').value = targetDate.toISOString().split('T')[0];
        
        showGoalModal();
    }
}

// Modal functions
function showGoalModal() {
    document.getElementById('goal-modal').classList.remove('hidden');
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

// Initialize goals manager
let goalsManager;
document.addEventListener('DOMContentLoaded', () => {
    goalsManager = new GoalsManager();
});
