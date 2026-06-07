// Challenges JavaScript
class ChallengesManager {
    constructor() {
        this.challenges = [];
        this.userChallenges = [];
        this.init();
    }

    init() {
        this.loadChallenges();
        this.loadUserChallenges();
        this.setupEventListeners();
        this.updateChallengeStats();
    }

    setupEventListeners() {
        const challengeFilter = document.getElementById('challenge-filter');
        if (challengeFilter) {
            challengeFilter.addEventListener('change', () => this.filterChallenges());
        }
    }

    async loadChallenges() {
        try {
            const response = await fetch('/api/challenges');
            const data = await response.json();
            
            if (data.challenges) {
                this.challenges = data.challenges;
                this.displayAvailableChallenges(this.challenges);
            } else {
                this.showError('available-challenges', 'No challenges available');
            }
        } catch (error) {
            console.error('Error loading challenges:', error);
            this.showError('available-challenges', 'Error loading challenges');
        }
    }

    async loadUserChallenges() {
        try {
            const response = await fetch('/api/user/challenges');
            const data = await response.json();
            
            if (data.user_challenges) {
                this.userChallenges = data.user_challenges;
                this.displayUserChallenges(this.userChallenges);
            } else {
                this.userChallenges = [];
                this.displayUserChallenges([]);
            }
        } catch (error) {
            console.error('Error loading user challenges:', error);
            this.userChallenges = [];
            this.displayUserChallenges([]);
        }
    }

    displayAvailableChallenges(challenges) {
        const container = document.getElementById('available-challenges');
        if (!container) return;

        if (challenges.length === 0) {
            container.innerHTML = '<p class="text-gray-400 col-span-2">No challenges available</p>';
            return;
        }

        container.innerHTML = '';
        challenges.forEach(challenge => {
            container.appendChild(this.createChallengeCard(challenge));
        });
    }

    createChallengeCard(challenge) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-6 rounded-lg cursor-pointer hover:bg-gray-600 transition-all';
        
        const typeColors = {
            'strength': 'text-purple-400',
            'cardio': 'text-blue-400',
            'endurance': 'text-green-400',
            'weight_loss': 'text-orange-400',
            'general': 'text-yellow-400'
        };

        const difficultyColors = {
            'beginner': 'text-green-400',
            'intermediate': 'text-yellow-400',
            'advanced': 'text-red-400'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold ${typeColors[challenge.type] || 'text-gray-400'}">${challenge.name}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                        <span class="${typeColors[challenge.type] || 'text-gray-300'} text-sm">${challenge.type.replace('_', ' ').charAt(0).toUpperCase() + challenge.type.slice(1)}</span>
                        <span class="${difficultyColors[challenge.difficulty] || 'text-gray-400'} text-sm">${challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}</span>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-lg font-bold text-yellow-400">${challenge.points}</div>
                    <div class="text-xs text-gray-400">points</div>
                </div>
            </div>
            
            <p class="text-sm text-gray-300 mb-4">${challenge.description}</p>
            
            <div class="space-y-2 mb-4">
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Duration:</span>
                    <span>${challenge.duration} days</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Participants:</span>
                    <span>${challenge.participants}</span>
                </div>
            </div>
            
            <div class="mb-4">
                <div class="text-sm text-gray-400 mb-1">Requirements:</div>
                <div class="space-y-1">
                    ${challenge.requirements.map(req => 
                        `<div class="text-xs bg-gray-600 px-2 py-1 rounded">${req}</div>`
                    ).join('')}
                </div>
            </div>
            
            <div class="flex space-x-2">
                <button onclick="challengesManager.joinChallenge(${challenge.id})" class="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm">
                    Join Challenge
                </button>
                <button onclick="challengesManager.viewChallengeDetails(${challenge.id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                    Details
                </button>
            </div>
        `;
        
        return div;
    }

    displayUserChallenges(userChallenges) {
        const container = document.getElementById('your-challenges');
        if (!container) return;

        if (userChallenges.length === 0) {
            container.innerHTML = '<p class="text-gray-400">No active challenges. Join one to get started!</p>';
            return;
        }

        container.innerHTML = '';
        userChallenges.forEach(userChallenge => {
            const challenge = this.challenges.find(c => c.id === userChallenge.challenge_id);
            if (challenge) {
                container.appendChild(this.createUserChallengeElement(userChallenge, challenge));
            }
        });
    }

    createUserChallengeElement(userChallenge, challenge) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-6 rounded-lg';
        
        const progressPercentage = (userChallenge.progress / userChallenge.total) * 100;
        const isActive = userChallenge.status === 'active';
        
        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold text-green-400">${challenge.name}</h3>
                    <div class="text-sm text-gray-400 mt-1">
                        ${isActive ? `Days left: ${userChallenge.days_left}` : 'Completed'}
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 rounded text-xs ${isActive ? 'bg-green-600' : 'bg-blue-600'}">
                        ${isActive ? 'Active' : 'Completed'}
                    </span>
                    <button onclick="challengesManager.viewChallengeDetails(${challenge.id})" class="text-blue-400 hover:text-blue-300">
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
                        <span class="font-bold">${userChallenge.progress}/${userChallenge.total}</span>
                    </div>
                    <div class="w-full bg-gray-600 rounded-full h-3">
                        <div class="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500" 
                             style="width: ${progressPercentage}%"></div>
                    </div>
                </div>
                
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Started:</span>
                    <span>${new Date(userChallenge.start_date).toLocaleDateString()}</span>
                </div>
                
                <div class="flex justify-between text-sm">
                    <span class="text-gray-400">Ends:</span>
                    <span>${new Date(userChallenge.end_date).toLocaleDateString()}</span>
                </div>
            </div>
            
            <div class="flex space-x-2 mt-4">
                ${isActive ? `
                    <button onclick="challengesManager.updateProgress(${userChallenge.id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                        Update Progress
                    </button>
                ` : ''}
                <button onclick="challengesManager.leaveChallenge(${userChallenge.id})" class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm">
                    ${isActive ? 'Leave' : 'Remove'}
                </button>
            </div>
        `;
        
        return div;
    }

    updateChallengeStats() {
        const activeChallenges = this.userChallenges.filter(uc => uc.status === 'active').length;
        const completedChallenges = this.userChallenges.filter(uc => uc.status === 'completed').length;
        const totalChallenges = this.userChallenges.length;
        const successRate = totalChallenges > 0 ? (completedChallenges / totalChallenges * 100) : 0;
        const totalPoints = this.userChallenges.reduce((sum, uc) => {
            const challenge = this.challenges.find(c => c.id === uc.challenge_id);
            return sum + (challenge ? challenge.points * (uc.progress / uc.total) : 0);
        }, 0);

        document.getElementById('active-challenges').textContent = activeChallenges;
        document.getElementById('completed-challenges').textContent = completedChallenges;
        document.getElementById('success-rate').textContent = successRate.toFixed(0) + '%';
        document.getElementById('challenge-points').textContent = Math.round(totalPoints);
    }

    filterChallenges() {
        const filter = document.getElementById('challenge-filter').value;
        const filtered = filter ? this.challenges.filter(c => c.type === filter) : this.challenges;
        this.displayAvailableChallenges(filtered);
    }

    async joinChallenge(challengeId) {
        const challenge = this.challenges.find(c => c.id === challengeId);
        if (!challenge) return;

        if (!confirm(`Are you sure you want to join "${challenge.name}"?`)) return;

        try {
            const response = await fetch('/api/challenges/join', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ challenge_id: challengeId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showNotification(data.message, 'success');
                await this.loadUserChallenges();
                this.updateChallengeStats();
            } else {
                showNotification(data.message || 'Error joining challenge', 'error');
            }
        } catch (error) {
            console.error('Error joining challenge:', error);
            showNotification('Error joining challenge', 'error');
        }
    }

    async updateProgress(userChallengeId) {
        const userChallenge = this.userChallenges.find(uc => uc.id === userChallengeId);
        if (!userChallenge) return;

        const newProgress = prompt(`Update progress (current: ${userChallenge.progress}/${userChallenge.total}):`);
        if (newProgress && !isNaN(newProgress)) {
            try {
                const response = await fetch('/api/challenges/update-progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        user_challenge_id: userChallengeId,
                        progress: parseInt(newProgress)
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    showNotification(data.message, 'success');
                    await this.loadUserChallenges();
                    this.updateChallengeStats();
                    
                    if (data.status === 'completed') {
                        const challenge = this.challenges.find(c => c.id === userChallenge.challenge_id);
                        if (challenge) {
                            showNotification(`Congratulations! You completed "${challenge.name}" and earned ${challenge.points} points!`, 'success');
                        }
                    }
                } else {
                    showNotification(data.message || 'Error updating progress', 'error');
                }
            } catch (error) {
                console.error('Error updating progress:', error);
                showNotification('Error updating progress', 'error');
            }
        }
    }

    async leaveChallenge(userChallengeId) {
        if (!confirm('Are you sure you want to leave this challenge?')) return;

        try {
            const response = await fetch('/api/challenges/leave', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_challenge_id: userChallengeId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showNotification(data.message, 'success');
                await this.loadUserChallenges();
                this.updateChallengeStats();
            } else {
                showNotification(data.message || 'Error leaving challenge', 'error');
            }
        } catch (error) {
            console.error('Error leaving challenge:', error);
            showNotification('Error leaving challenge', 'error');
        }
    }

    viewChallengeDetails(challengeId) {
        const challenge = this.challenges.find(c => c.id === challengeId);
        if (!challenge) return;

        const modal = document.getElementById('challenge-details-modal');
        const content = document.getElementById('challenge-details-content');
        
        const typeColors = {
            'strength': 'text-purple-400',
            'cardio': 'text-blue-400',
            'endurance': 'text-green-400',
            'weight_loss': 'text-orange-400',
            'general': 'text-yellow-400'
        };

        content.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="text-xl font-bold ${typeColors[challenge.type] || 'text-gray-400'}">${challenge.name}</h4>
                    <p class="text-gray-300 mt-2">${challenge.description}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <span class="text-gray-400">Type:</span>
                        <div class="font-bold">${challenge.type.replace('_', ' ').charAt(0).toUpperCase() + challenge.type.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Difficulty:</span>
                        <div class="font-bold">${challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Duration:</span>
                        <div class="font-bold">${challenge.duration} days</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Points:</span>
                        <div class="font-bold text-yellow-400">${challenge.points}</div>
                    </div>
                </div>
                
                <div>
                    <span class="text-gray-400">Requirements:</span>
                    <div class="space-y-2 mt-2">
                        ${challenge.requirements.map(req => 
                            `<div class="bg-gray-700 px-3 py-2 rounded text-sm">${req}</div>`
                        ).join('')}
                    </div>
                </div>
                
                <div>
                    <span class="text-gray-400">Rewards:</span>
                    <div class="space-y-2 mt-2">
                        ${challenge.rewards.map(reward => 
                            `<div class="bg-gray-700 px-3 py-2 rounded text-sm">${reward}</div>`
                        ).join('')}
                    </div>
                </div>
                
                <div>
                    <span class="text-gray-400">Participants:</span>
                    <div class="font-bold">${challenge.participants} people joined</div>
                </div>
                
                <div class="flex space-x-3">
                    <button onclick="challengesManager.joinChallenge(${challengeId}); closeModal('challenge-details-modal');" 
                            class="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg">
                        Join Challenge
                    </button>
                    <button onclick="closeModal('challenge-details-modal')" 
                            class="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-lg">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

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

// Global function for button clicks
function joinChallenge(challengeId) {
    if (challengesManager) {
        challengesManager.joinChallenge(challengeId);
    }
}

// Initialize challenges manager
let challengesManager;
document.addEventListener('DOMContentLoaded', () => {
    challengesManager = new ChallengesManager();
});
