// Main JavaScript for real-time interactions

// Load initial stats and avatar state
async function loadInitialData() {
    try {
        // Wait for avatar to be initialized
        let attempts = 0;
        while (typeof updateAvatar !== 'function' && attempts < 20) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        // Get avatar state
        const avatarResponse = await fetch('/get-avatar-state');
        const avatarData = await avatarResponse.json();
        
        if (avatarData && !avatarData.error) {
            if (typeof updateAvatar === 'function') {
                updateAvatar(avatarData);
            } else {
                console.error('updateAvatar function not available after waiting');
            }
        }
        
        // Get recommendations
        await loadRecommendations();
        
    } catch (error) {
        console.error('Error loading initial data:', error);
    }
}

// Update user choice
async function updateChoice(choiceType, value = 1) {
    try {
        const response = await fetch('/update-choice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                choice_type: choiceType,
                value: value
            })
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
            
            // Refresh recommendations
            await loadRecommendations();
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error updating choice:', error);
        showNotification('Error updating choice', 'error');
    }
}

// Log workout
async function logWorkout() {
    const workoutType = document.getElementById('workout-type').value;
    const duration = parseInt(document.getElementById('workout-duration').value);
    const calories = parseInt(document.getElementById('workout-calories').value) || 0;
    
    if (!duration || duration <= 0) {
        showNotification('Please enter a valid duration', 'error');
        return;
    }
    
    try {
        const response = await fetch('/log-workout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                workout_type: workoutType,
                duration: duration,
                calories: calories
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            console.log('Workout logged successful, updating UI with stats:', data.stats);
            updateStatsUI(data.stats);
            if (typeof updateAvatar === 'function') {
                console.log('Calling updateAvatar with workout stats:', data.stats);
                updateAvatar(data.stats);
            } else {
                console.error('updateAvatar function not available in workout');
            }
            showNotification(data.message, 'success');
            
            // Clear form
            document.getElementById('workout-duration').value = '';
            document.getElementById('workout-calories').value = '';
            
            // Refresh recommendations
            await loadRecommendations();
        } else {
            showNotification(data.message, 'error');
        }
    } catch (error) {
        console.error('Error logging workout:', error);
        showNotification('Error logging workout', 'error');
    }
}

// Update stats UI
function updateStatsUI(stats) {
    // Update level and XP
    document.getElementById('level').textContent = stats.level;
    document.getElementById('xp').textContent = stats.xp;
    document.getElementById('streak').textContent = stats.streak;
    
    // Update XP bar (progress within current level)
    const xpInLevel = stats.xp % 100;
    document.getElementById('xp-bar').style.width = xpInLevel + '%';
    
    // Update health stats
    document.getElementById('fat-value').textContent = stats.fat;
    document.getElementById('fat-bar').style.width = stats.fat + '%';
    
    document.getElementById('muscle-value').textContent = stats.muscle;
    document.getElementById('muscle-bar').style.width = stats.muscle + '%';
    
    document.getElementById('energy-value').textContent = stats.energy;
    document.getElementById('energy-bar').style.width = stats.energy + '%';
    
    document.getElementById('health-value').textContent = stats.health;
    document.getElementById('health-bar').style.width = stats.health + '%';
    
    // Update bar colors based on values
    updateBarColor('fat-bar', stats.fat, true);
    updateBarColor('muscle-bar', stats.muscle, false);
    updateBarColor('energy-bar', stats.energy, false);
    updateBarColor('health-bar', stats.health, false);
}

// Update bar color based on value
function updateBarColor(barId, value, isInverted) {
    const bar = document.getElementById(barId);
    if (isInverted) {
        // For fat, higher is worse
        if (value > 70) {
            bar.style.backgroundColor = '#dc2626';
        } else if (value > 40) {
            bar.style.backgroundColor = '#eab308';
        } else {
            bar.style.backgroundColor = '#22c55e';
        }
    } else {
        // For others, higher is better
        if (value < 30) {
            bar.style.backgroundColor = '#dc2626';
        } else if (value < 60) {
            bar.style.backgroundColor = '#eab308';
        } else {
            bar.style.backgroundColor = '#22c55e';
        }
    }
}

// Load recommendations
async function loadRecommendations() {
    try {
        const response = await fetch('/recommendations');
        const data = await response.json();
        
        const recommendationsContainer = document.getElementById('recommendations');
        recommendationsContainer.innerHTML = '';
        
        if (data.recommendations && data.recommendations.length > 0) {
            data.recommendations.forEach(rec => {
                const div = document.createElement('div');
                div.className = `p-3 rounded-lg ${
                    rec.type === 'warning' ? 'bg-red-900 border border-red-700' :
                    rec.type === 'info' ? 'bg-blue-900 border border-blue-700' :
                    'bg-green-900 border border-green-700'
                }`;
                div.textContent = rec.message;
                recommendationsContainer.appendChild(div);
            });
        } else {
            recommendationsContainer.innerHTML = '<p class="text-gray-400">No recommendations at this time.</p>';
        }
    } catch (error) {
        console.error('Error loading recommendations:', error);
    }
}

// Show notification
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadInitialData();
    
    // Set up periodic refresh of avatar state (every 5 seconds)
    setInterval(async () => {
        try {
            const response = await fetch('/get-avatar-state');
            const data = await response.json();
            if (data && !data.error && typeof updateAvatar === 'function') {
                updateAvatar(data);
            }
        } catch (error) {
            // Silently handle connection errors to prevent spam
        }
    }, 5000);
});
