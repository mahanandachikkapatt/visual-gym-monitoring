// Profile Management JavaScript
class ProfileManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadExistingProfile();
        this.initAvatarPreview();
    }

    setupEventListeners() {
        const form = document.getElementById('profileForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleProfileSubmit(e));
        }

        // Real-time avatar preview updates
        const inputs = ['height', 'weight', 'gender', 'age', 'fitness_goal'];
        inputs.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', () => this.updateAvatarPreview());
                element.addEventListener('input', () => this.updateAvatarPreview());
            }
        });
    }

    async loadExistingProfile() {
        try {
            const response = await fetch('/api/user/profile');
            if (response.ok) {
                const data = await response.json();
                if (data.profile) {
                    this.populateForm(data.profile);
                }
            }
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    }

    populateForm(profile) {
        const fields = ['height', 'weight', 'gender', 'age', 'fitness_goal', 'target_weight', 'target_date', 'activity_level'];
        fields.forEach(field => {
            const element = document.getElementById(field);
            if (element && profile[field]) {
                element.value = profile[field];
            }
        });
    }

    initAvatarPreview() {
        // Initialize avatar preview with the same gym avatar as dashboard
        const container = document.getElementById('preview-canvas');
        if (container) {
            // Wait for GymAvatar class to be available
            let attempts = 0;
            const initInterval = setInterval(() => {
                if (typeof GymAvatar !== 'undefined') {
                    clearInterval(initInterval);
                    this.profileAvatar = new GymAvatar('preview-canvas');
                    this.loadAvatarStats();
                } else if (attempts > 20) {
                    clearInterval(initInterval);
                    console.error('GymAvatar class not available');
                }
                attempts++;
            }, 100);
        }
    }

    async loadAvatarStats() {
        try {
            const response = await fetch('/get-avatar-state');
            const data = await response.json();
            if (data && !data.error && this.profileAvatar) {
                this.profileAvatar.updateAvatar(data);
            }
        } catch (error) {
            console.error('Error loading avatar stats:', error);
        }
    }

    updateAvatarPreview() {
        // Avatar updates automatically based on stats from backend
        // This method is kept for compatibility but stats come from the game engine
        this.loadAvatarStats();
    }

    async handleProfileSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const profileData = Object.fromEntries(formData.entries());
        
        // Validation
        if (!this.validateProfile(profileData)) {
            return;
        }
        
        try {
            const response = await fetch('/api/user/profile', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(profileData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                showNotification('Profile saved successfully!', 'success');
                
                // Redirect to dashboard after a short delay
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1500);
            } else {
                showNotification(result.message || 'Error saving profile', 'error');
            }
        } catch (error) {
            console.error('Error saving profile:', error);
            showNotification('Error saving profile', 'error');
        }
    }

    validateProfile(data) {
        const required = ['height', 'weight', 'gender', 'age', 'fitness_goal'];
        const missing = required.filter(field => !data[field]);
        
        if (missing.length > 0) {
            showNotification(`Please fill in all required fields: ${missing.join(', ')}`, 'error');
            return false;
        }
        
        // Validate ranges
        if (data.height < 100 || data.height > 250) {
            showNotification('Height must be between 100 and 250 cm', 'error');
            return false;
        }
        
        if (data.weight < 30 || data.weight > 300) {
            showNotification('Weight must be between 30 and 300 kg', 'error');
            return false;
        }
        
        if (data.age < 10 || data.age > 120) {
            showNotification('Age must be between 10 and 120', 'error');
            return false;
        }
        
        return true;
    }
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

// Initialize profile manager
document.addEventListener('DOMContentLoaded', () => {
    new ProfileManager();
});
