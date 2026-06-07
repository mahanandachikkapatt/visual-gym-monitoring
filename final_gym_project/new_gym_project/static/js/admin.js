// Admin Dashboard JavaScript
class AdminDashboard {
    constructor() {
        this.members = [];
        this.activities = [];
        this.selectedMember = null;
        this.init();
    }

    init() {
        this.loadMembers();
        this.loadActivities();
        this.loadStats();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Member search
        const searchInput = document.getElementById('member-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterMembers();
            });
        }

        // Goal filter
        const goalFilter = document.getElementById('goal-filter');
        if (goalFilter) {
            goalFilter.addEventListener('change', () => {
                this.filterMembers();
            });
        }

        // Activity filter
        const activityFilter = document.getElementById('activity-filter');
        if (activityFilter) {
            activityFilter.addEventListener('change', () => {
                this.filterMembers();
            });
        }
    }

    async loadMembers() {
        try {
            const response = await fetch('/api/admin/members');
            const data = await response.json();
            
            if (data.members) {
                this.members = data.members;
                this.displayMembers(this.members);
            }
        } catch (error) {
            console.error('Error loading members:', error);
            this.showError('members-list', 'Error loading members');
        }
    }

    async loadActivities() {
        try {
            const response = await fetch('/api/admin/activities');
            const data = await response.json();
            
            if (data.activities) {
                this.activities = data.activities;
                this.displayActivities(this.activities);
            }
        } catch (error) {
            console.error('Error loading activities:', error);
            this.showError('activities-list', 'Error loading activities');
        }
    }

    async loadStats() {
        try {
            const response = await fetch('/api/admin/stats');
            const data = await response.json();
            
            if (data.stats) {
                this.updateStatsDisplay(data.stats);
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    updateStatsDisplay(stats) {
        document.getElementById('total-members').textContent = stats.total_members || 0;
        document.getElementById('active-today').textContent = stats.active_today || 0;
        document.getElementById('total-workouts').textContent = stats.total_workouts || 0;
        document.getElementById('avg-progress').textContent = (stats.avg_progress || 0) + '%';
    }

    displayMembers(members) {
        const container = document.getElementById('members-list');
        if (!container) return;

        if (members.length === 0) {
            container.innerHTML = '<p class="text-gray-400">No members found</p>';
            return;
        }

        container.innerHTML = '';
        members.forEach(member => {
            const memberElement = this.createMemberElement(member);
            container.appendChild(memberElement);
        });
    }

    createMemberElement(member) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-600 transition-all';
        
        const lastActivity = member.last_activity ? new Date(member.last_activity).toLocaleDateString() : 'Never';
        const isActive = this.isMemberActive(member.last_activity);
        
        div.innerHTML = `
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <h3 class="font-bold text-lg">${member.username}</h3>
                    <div class="text-sm text-gray-400 space-y-1">
                        <div>Goal: ${member.fitness_goal || 'Not set'}</div>
                        <div>Level: ${member.level || 1}</div>
                        <div>Last Active: ${lastActivity}</div>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 rounded text-xs ${isActive ? 'bg-green-600' : 'bg-red-600'}">
                        ${isActive ? 'Active' : 'Inactive'}
                    </span>
                    <button onclick="event.stopPropagation(); admin.showMemberDetails(${member.id})" 
                            class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                        Details
                    </button>
                </div>
            </div>
        `;
        
        div.addEventListener('click', () => this.showMemberDetails(member.id));
        return div;
    }

    isMemberActive(lastActivity) {
        if (!lastActivity) return false;
        const activityDate = new Date(lastActivity);
        const daysSinceActivity = Math.floor((new Date() - activityDate) / (1000 * 60 * 60 * 24));
        return daysSinceActivity <= 7;
    }

    filterMembers() {
        const searchTerm = document.getElementById('member-search').value.toLowerCase();
        const goalFilter = document.getElementById('goal-filter').value;
        const activityFilter = document.getElementById('activity-filter').value;

        let filtered = this.members.filter(member => {
            const matchesSearch = member.username.toLowerCase().includes(searchTerm);
            const matchesGoal = !goalFilter || member.fitness_goal === goalFilter;
            const matchesActivity = !activityFilter || 
                (activityFilter === 'active' && this.isMemberActive(member.last_activity)) ||
                (activityFilter === 'inactive' && !this.isMemberActive(member.last_activity));
            
            return matchesSearch && matchesGoal && matchesActivity;
        });

        this.displayMembers(filtered);
    }

    async showMemberDetails(memberId) {
        try {
            const response = await fetch(`/api/admin/member/${memberId}`);
            const data = await response.json();
            
            if (data.member) {
                this.selectedMember = data.member;
                this.displayMemberDetails(data.member);
            }
        } catch (error) {
            console.error('Error loading member details:', error);
        }
    }

    displayMemberDetails(member) {
        const container = document.getElementById('member-details');
        if (!container) return;

        const bmi = member.height && member.weight ? 
            (member.weight / ((member.height / 100) ** 2)).toFixed(1) : 'N/A';

        container.innerHTML = `
            <div class="space-y-4">
                <div class="flex justify-between items-center">
                    <h3 class="text-xl font-bold">${member.username}</h3>
                    <button onclick="admin.showMemberModal(${member.id})" 
                            class="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm">
                        Manage
                    </button>
                </div>
                
                <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span class="text-gray-400">Height:</span>
                        <span class="ml-2">${member.height || 'N/A'} cm</span>
                    </div>
                    <div>
                        <span class="text-gray-400">Weight:</span>
                        <span class="ml-2">${member.weight || 'N/A'} kg</span>
                    </div>
                    <div>
                        <span class="text-gray-400">BMI:</span>
                        <span class="ml-2">${bmi}</span>
                    </div>
                    <div>
                        <span class="text-gray-400">Age:</span>
                        <span class="ml-2">${member.age || 'N/A'}</span>
                    </div>
                    <div>
                        <span class="text-gray-400">Gender:</span>
                        <span class="ml-2">${member.gender || 'N/A'}</span>
                    </div>
                    <div>
                        <span class="text-gray-400">Goal:</span>
                        <span class="ml-2">${member.fitness_goal || 'Not set'}</span>
                    </div>
                </div>
                
                <div class="border-t border-gray-700 pt-4">
                    <h4 class="font-bold mb-2">Current Stats</h4>
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span class="text-gray-400">Level:</span>
                            <span class="ml-2">${member.level || 1}</span>
                        </div>
                        <div>
                            <span class="text-gray-400">XP:</span>
                            <span class="ml-2">${member.xp || 0}</span>
                        </div>
                        <div>
                            <span class="text-gray-400">Streak:</span>
                            <span class="ml-2">${member.streak || 0} days</span>
                        </div>
                        <div>
                            <span class="text-gray-400">Health:</span>
                            <span class="ml-2">${member.health || 100}%</span>
                        </div>
                    </div>
                </div>
                
                <div class="border-t border-gray-700 pt-4">
                    <h4 class="font-bold mb-2">Recent Activities</h4>
                    <div class="space-y-2 max-h-32 overflow-y-auto">
                        ${member.recent_activities ? member.recent_activities.map(activity => `
                            <div class="text-sm text-gray-300">
                                ${new Date(activity.timestamp).toLocaleDateString()} - ${activity.action_type}
                            </div>
                        `).join('') : '<p class="text-gray-400 text-sm">No recent activities</p>'}
                    </div>
                </div>
            </div>
        `;
    }

    async showMemberModal(memberId) {
        const member = this.members.find(m => m.id === memberId);
        if (!member) return;

        const modal = document.getElementById('member-modal');
        const content = document.getElementById('modal-content');
        
        content.innerHTML = `
            <div class="space-y-6">
                <div>
                    <h4 class="font-bold mb-3">Member Information</h4>
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <label class="block text-gray-400 mb-1">Username</label>
                            <input type="text" value="${member.username}" disabled 
                                   class="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2">
                        </div>
                        <div>
                            <label class="block text-gray-400 mb-1">Email</label>
                            <input type="email" value="${member.email || ''}" disabled 
                                   class="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2">
                        </div>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold mb-3">Actions</h4>
                    <div class="grid grid-cols-2 gap-3">
                        <button onclick="admin.resetMemberProgress(${memberId})" 
                                class="bg-yellow-600 hover:bg-yellow-700 py-2 rounded-lg text-sm">
                            Reset Progress
                        </button>
                        <button onclick="admin.sendReminder(${memberId})" 
                                class="bg-blue-600 hover:bg-blue-700 py-2 rounded-lg text-sm">
                            Send Reminder
                        </button>
                        <button onclick="admin.viewFullProfile(${memberId})" 
                                class="bg-green-600 hover:bg-green-700 py-2 rounded-lg text-sm">
                            View Full Profile
                        </button>
                        <button onclick="admin.exportMemberData(${memberId})" 
                                class="bg-purple-600 hover:bg-purple-700 py-2 rounded-lg text-sm">
                            Export Data
                        </button>
                    </div>
                </div>
                
                <div>
                    <h4 class="font-bold mb-3">Goals Progress</h4>
                    <div id="member-goals-${memberId}" class="space-y-2">
                        <p class="text-gray-400 text-sm">Loading goals...</p>
                    </div>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
        this.loadMemberGoals(memberId);
    }

    async loadMemberGoals(memberId) {
        try {
            const response = await fetch(`/api/admin/member/${memberId}/goals`);
            const data = await response.json();
            
            const container = document.getElementById(`member-goals-${memberId}`);
            if (container && data.goals) {
                if (data.goals.length > 0) {
                    container.innerHTML = data.goals.map(goal => `
                        <div class="bg-gray-700 p-3 rounded">
                            <div class="flex justify-between text-sm">
                                <span>${goal.goal_type}</span>
                                <span>${goal.progress_percentage.toFixed(1)}%</span>
                            </div>
                            <div class="w-full bg-gray-600 rounded-full h-2 mt-2">
                                <div class="bg-green-500 h-2 rounded-full" style="width: ${goal.progress_percentage}%"></div>
                            </div>
                        </div>
                    `).join('');
                } else {
                    container.innerHTML = '<p class="text-gray-400 text-sm">No goals set</p>';
                }
            }
        } catch (error) {
            console.error('Error loading member goals:', error);
        }
    }

    displayActivities(activities) {
        const container = document.getElementById('activities-list');
        if (!container) return;

        if (activities.length === 0) {
            container.innerHTML = '<p class="text-gray-400">No activities found</p>';
            return;
        }

        container.innerHTML = '';
        activities.slice(0, 20).forEach(activity => {
            const activityElement = this.createActivityElement(activity);
            container.appendChild(activityElement);
        });
    }

    createActivityElement(activity) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-3 rounded-lg';
        
        const timestamp = new Date(activity.timestamp).toLocaleString();
        const actionColors = {
            'healthy_food': 'text-green-400',
            'junk_food': 'text-red-400',
            'cardio': 'text-blue-400',
            'strength': 'text-purple-400',
            'rest': 'text-yellow-400'
        };
        
        div.innerHTML = `
            <div class="flex justify-between items-center">
                <div>
                    <span class="font-bold">${activity.username}</span>
                    <span class="text-gray-400 mx-2">-</span>
                    <span class="${actionColors[activity.action_type] || 'text-gray-400'}">
                        ${activity.action_type.replace('_', ' ').charAt(0).toUpperCase() + activity.action_type.slice(1)}
                    </span>
                </div>
                <div class="text-sm text-gray-400">
                    ${timestamp}
                </div>
            </div>
            ${activity.description ? `<div class="text-sm text-gray-300 mt-1">${activity.description}</div>` : ''}
        `;
        
        return div;
    }

    async resetMemberProgress(memberId) {
        if (!confirm('Are you sure you want to reset this member\'s progress? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/admin/member/${memberId}/reset`, {
                method: 'POST'
            });
            
            const data = await response.json();
            if (data.success) {
                showNotification('Member progress reset successfully', 'success');
                this.loadMembers();
                this.showMemberDetails(memberId);
            } else {
                showNotification(data.message || 'Error resetting progress', 'error');
            }
        } catch (error) {
            showNotification('Error resetting progress', 'error');
        }
    }

    async sendReminder(memberId) {
        try {
            const response = await fetch(`/api/admin/member/${memberId}/reminder`, {
                method: 'POST'
            });
            
            const data = await response.json();
            if (data.success) {
                showNotification('Reminder sent successfully', 'success');
            } else {
                showNotification(data.message || 'Error sending reminder', 'error');
            }
        } catch (error) {
            showNotification('Error sending reminder', 'error');
        }
    }

    viewFullProfile(memberId) {
        window.open(`/profile?user_id=${memberId}`, '_blank');
    }

    async exportMemberData(memberId) {
        try {
            const response = await fetch(`/api/admin/member/${memberId}/export`);
            const data = await response.json();
            
            if (data.success) {
                // Create and download CSV file
                const csvContent = data.csv_content;
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `member_${memberId}_data.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
                
                showNotification('Member data exported successfully', 'success');
            } else {
                showNotification(data.message || 'Error exporting data', 'error');
            }
        } catch (error) {
            showNotification('Error exporting data', 'error');
        }
    }

    async exportActivities() {
        try {
            const response = await fetch('/api/admin/activities/export');
            const data = await response.json();
            
            if (data.success) {
                const csvContent = data.csv_content;
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `activities_${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
                
                showNotification('Activities exported successfully', 'success');
            } else {
                showNotification(data.message || 'Error exporting activities', 'error');
            }
        } catch (error) {
            showNotification('Error exporting activities', 'error');
        }
    }

    refreshMembers() {
        this.loadMembers();
    }

    refreshActivities() {
        this.loadActivities();
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Global admin instance
let admin;

// Modal functions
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

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', () => {
    admin = new AdminDashboard();
});
