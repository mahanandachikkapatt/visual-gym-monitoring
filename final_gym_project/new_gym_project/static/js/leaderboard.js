// Leaderboard JavaScript
class LeaderboardManager {
    constructor() {
        this.currentPeriod = 'weekly';
        this.leaderboardData = [];
        this.userStats = {};
        this.init();
    }

    init() {
        this.loadLeaderboard();
        this.loadUserStats();
        this.loadCategoryLeaderboards();
        this.loadRecentAchievements();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Set up any event listeners if needed
    }

    async loadLeaderboard() {
        try {
            const response = await fetch('/api/leaderboard');
            const data = await response.json();
            
            if (data.leaderboard) {
                this.leaderboardData = data.leaderboard;
                this.displayLeaderboard('weekly');
                this.updatePodium('weekly');
            }
        } catch (error) {
            console.error('Error loading leaderboard:', error);
            this.showError('leaderboard-list', 'Error loading leaderboard');
        }
    }

    async loadUserStats() {
        try {
            const response = await fetch('/api/user/stats');
            const data = await response.json();
            
            if (data.stats) {
                this.userStats = data.stats;
                this.updateUserStats(data.stats);
            }
        } catch (error) {
            console.error('Error loading user stats:', error);
        }
    }

    async loadCategoryLeaderboards() {
        // Simulate category leaderboards (in a real app, this would come from API)
        const categories = {
            'weight_loss': [
                { username: 'Sarah M.', score: 95, change: '+5' },
                { username: 'John D.', score: 88, change: '+2' },
                { username: 'Mike R.', score: 82, change: '-1' }
            ],
            'muscle': [
                { username: 'Tom H.', score: 92, change: '+3' },
                { username: 'Alex K.', score: 87, change: '+4' },
                { username: 'Chris L.', score: 79, change: '0' }
            ],
            'workout': [
                { username: 'Emma W.', score: 98, change: '+6' },
                { username: 'Ryan P.', score: 91, change: '+2' },
                { username: 'Lisa S.', score: 85, change: '-2' }
            ]
        };
        
        this.displayCategoryLeaderboard('weight-loss-leaderboard', categories.weight_loss);
        this.displayCategoryLeaderboard('muscle-leaderboard', categories.muscle);
        this.displayCategoryLeaderboard('workout-leaderboard', categories.workout);
    }

    async loadRecentAchievements() {
        // Simulate recent achievements
        const achievements = [
            { username: 'Sarah M.', achievement: 'Lost 10kg!', icon: 'weight', date: '2 days ago' },
            { username: 'Tom H.', achievement: '100th Workout!', icon: 'dumbbell', date: '3 days ago' },
            { username: 'Emma W.', achievement: '30-Day Streak!', icon: 'fire', date: '5 days ago' }
        ];
        
        this.displayAchievements(achievements);
    }

    displayLeaderboard(period) {
        const container = document.getElementById('leaderboard-list');
        if (!container) return;

        // Update button styles
        this.updateButtonStyles(period);
        
        // Sort by the selected period
        const sortedData = [...this.leaderboardData].sort((a, b) => {
            const pointsField = period === 'weekly' ? 'weekly_points' : 
                              period === 'monthly' ? 'monthly_points' : 'all_time_points';
            return b[pointsField] - a[pointsField];
        });

        if (sortedData.length === 0) {
            container.innerHTML = '<p class="text-slate-500">No leaderboard data available</p>';
            return;
        }

        container.innerHTML = '';
        sortedData.forEach((user, index) => {
            const pointsField = period === 'weekly' ? 'weekly_points' : 
                              period === 'monthly' ? 'monthly_points' : 'all_time_points';
            const points = user[pointsField];
            
            container.appendChild(this.createLeaderboardEntry(user, index + 1, points));
        });
    }

    createLeaderboardEntry(user, rank, points) {
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between p-3 bg-white rounded-lg border border-blue-100 shadow-sm';
        
        // Highlight current user
        if (user.username === this.userStats.username) {
            div.className += ' ring-2 ring-blue-500';
        }
        
        // Rank styling
        let rankClass = 'text-slate-500';
        let rankIcon = '';
        if (rank === 1) {
            rankClass = 'text-blue-700 font-bold';
            rankIcon = 'medal';
        } else if (rank === 2) {
            rankClass = 'text-blue-700 font-bold';
            rankIcon = 'medal';
        } else if (rank === 3) {
            rankClass = 'text-blue-700 font-bold';
            rankIcon = 'medal';
        }
        
        div.innerHTML = `
            <div class="flex items-center space-x-4">
                <div class="${rankClass} text-lg font-bold w-8 text-center">
                    ${rank}
                </div>
                <div class="flex items-center space-x-2">
                    <div class="w-10 h-10 bg-blue-50 border border-blue-100 rounded-full flex items-center justify-center">
                        <span class="text-sm font-bold text-blue-700">${user.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                        <div class="font-bold text-slate-900">${user.username}</div>
                        <div class="text-xs text-slate-500">Rank #${user.current_rank || rank}</div>
                    </div>
                </div>
            </div>
            <div class="text-right">
                <div class="text-lg font-bold text-blue-700">${points}</div>
                <div class="text-xs text-slate-500">points</div>
            </div>
        `;
        
        return div;
    }

    updatePodium(period) {
        const pointsField = period === 'weekly' ? 'weekly_points' : 
                          period === 'monthly' ? 'monthly_points' : 'all_time_points';
        
        const sortedData = [...this.leaderboardData].sort((a, b) => b[pointsField] - a[pointsField]);
        
        if (sortedData.length >= 3) {
            // Update 1st place
            document.getElementById('first-place-name').textContent = sortedData[0].username;
            document.getElementById('first-place-points').textContent = sortedData[0][pointsField] + ' pts';
            
            // Update 2nd place
            document.getElementById('second-place-name').textContent = sortedData[1].username;
            document.getElementById('second-place-points').textContent = sortedData[1][pointsField] + ' pts';
            
            // Update 3rd place
            document.getElementById('third-place-name').textContent = sortedData[2].username;
            document.getElementById('third-place-points').textContent = sortedData[2][pointsField] + ' pts';
        }
    }

    updateButtonStyles(activePeriod) {
        const buttons = {
            'weekly': document.getElementById('weekly-btn'),
            'monthly': document.getElementById('monthly-btn'),
            'alltime': document.getElementById('alltime-btn')
        };
        
        Object.keys(buttons).forEach(period => {
            if (buttons[period]) {
                if (period === activePeriod) {
                    buttons[period].className = 'bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm';
                } else {
                    buttons[period].className = 'bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 px-4 py-2 rounded-lg text-sm';
                }
            }
        });
        
        this.currentPeriod = activePeriod;
    }

    displayCategoryLeaderboard(containerId, data) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';
        data.forEach((user, index) => {
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center p-2 bg-white border border-blue-100 rounded shadow-sm';
            
            const changeColor = user.change.startsWith('+') ? 'text-green-600' : 
                              user.change.startsWith('-') ? 'text-red-600' : 'text-slate-500';
            
            div.innerHTML = `
                <div class="flex items-center space-x-2">
                    <span class="text-sm font-bold text-slate-500 w-4">${index + 1}</span>
                    <span class="text-sm text-slate-900">${user.username}</span>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="text-sm font-bold text-slate-900">${user.score}</span>
                    <span class="text-xs ${changeColor}">${user.change}</span>
                </div>
            `;
            
            container.appendChild(div);
        });
    }

    displayAchievements(achievements) {
        const container = document.getElementById('recent-achievements');
        if (!container) return;

        container.innerHTML = '';
        achievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = 'bg-white p-4 rounded-lg text-center border border-blue-100 shadow-sm';
            
            const iconColors = {
                'weight': 'text-blue-700',
                'dumbbell': 'text-blue-700',
                'fire': 'text-blue-700'
            };
            
            const icons = {
                'weight': 'weight',
                'dumbbell': 'dumbbell',
                'fire': 'fire'
            };
            
            div.innerHTML = `
                <div class="text-2xl mb-2 ${iconColors[achievement.icon] || 'text-slate-500'}">
                    ${this.getIcon(achievement.icon)}
                </div>
                <div class="font-bold text-sm text-slate-900">${achievement.username}</div>
                <div class="text-xs text-slate-600">${achievement.achievement}</div>
                <div class="text-xs text-slate-500 mt-1">${achievement.date}</div>
            `;
            
            container.appendChild(div);
        });
    }

    getIcon(iconName) {
        const icons = {
            'weight': 'weight',
            'dumbbell': 'dumbbell',
            'fire': 'fire'
        };
        
        // Simple text representation of icons
        return iconName === 'weight' ? 'weight' : 
               iconName === 'dumbbell' ? 'dumbbell' : 
               iconName === 'fire' ? 'fire' : 'star';
    }

    updateUserStats(stats) {
        // Update user rank and points
        const userRank = this.leaderboardData.findIndex(u => u.username === stats.username) + 1;
        document.getElementById('your-rank').textContent = userRank > 0 ? userRank : '--';
        document.getElementById('your-weekly-points').textContent = stats.weekly_points || 0;
        document.getElementById('your-monthly-points').textContent = stats.monthly_points || 0;
        document.getElementById('your-alltime-points').textContent = stats.all_time_points || 0;
        
        // Update personal statistics
        document.getElementById('total-workouts').textContent = stats.total_workouts || 0;
        document.getElementById('current-streak').textContent = (stats.current_streak || 0) + ' days';
        document.getElementById('best-streak').textContent = (stats.best_streak || 0) + ' days';
        document.getElementById('goals-completed').textContent = stats.goals_completed || 0;
        document.getElementById('avg-weekly-points').textContent = stats.avg_weekly_points || 0;
        
        // Calculate improvement rate
        const improvementRate = this.calculateImprovementRate(stats);
        document.getElementById('improvement-rate').textContent = improvementRate;
    }

    calculateImprovementRate(stats) {
        // Simple improvement calculation
        if (!stats.weekly_points || !stats.monthly_points) return '--';
        
        const weeklyAvg = stats.monthly_points / 4; // Approximate weekly average from monthly
        const improvement = ((stats.weekly_points - weeklyAvg) / weeklyAvg * 100).toFixed(1);
        
        if (improvement > 0) {
            return `+${improvement}%`;
        } else if (improvement < 0) {
            return `${improvement}%`;
        } else {
            return '0%';
        }
    }

    showLeaderboard(period) {
        this.displayLeaderboard(period);
        this.updatePodium(period);
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Global function for button clicks
function showLeaderboard(period) {
    if (leaderboardManager) {
        leaderboardManager.showLeaderboard(period);
    }
}

// Initialize leaderboard manager
let leaderboardManager;
document.addEventListener('DOMContentLoaded', () => {
    leaderboardManager = new LeaderboardManager();
});
