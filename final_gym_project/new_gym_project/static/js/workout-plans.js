// Workout Plans JavaScript
class WorkoutManager {
    constructor() {
        this.workouts = [];
        this.programs = [];
        this.init();
    }

    init() {
        this.loadWorkouts();
        this.loadWorkoutPrograms();
        this.loadRecommendedPlans();
        this.setupEventListeners();
        this.updateWorkoutStats();
    }

    setupEventListeners() {
        const workoutForm = document.getElementById('workout-form');
        if (workoutForm) {
            workoutForm.addEventListener('submit', (e) => this.handleWorkoutSubmit(e));
        }

        const programFilter = document.getElementById('program-filter');
        if (programFilter) {
            programFilter.addEventListener('change', () => this.filterPrograms());
        }
    }

    async loadWorkouts() {
        try {
            const response = await fetch('/api/workouts');
            const data = await response.json();
            
            if (data.workouts) {
                this.workouts = data.workouts;
                this.displayRecentWorkouts(data.workouts);
                this.updateWorkoutStats();
            }
        } catch (error) {
            console.error('Error loading workouts:', error);
            this.showError('recent-workouts', 'Error loading workouts');
        }
    }

    async loadWorkoutPrograms() {
        // Simulate workout programs data (in a real app, this would come from an API)
        this.programs = [
            {
                id: 1,
                name: 'Beginner Full Body',
                level: 'beginner',
                duration: 30,
                frequency: '3x/week',
                description: 'Perfect for beginners starting their fitness journey',
                exercises: ['Squats', 'Push-ups', 'Planks', 'Lunges', 'Jumping Jacks'],
                calories: 250,
                equipment: 'None'
            },
            {
                id: 2,
                name: 'HIIT Cardio Blast',
                level: 'intermediate',
                duration: 45,
                frequency: '4x/week',
                description: 'High-intensity interval training for maximum calorie burn',
                exercises: ['Burpees', 'Mountain Climbers', 'High Knees', 'Jump Squats'],
                calories: 400,
                equipment: 'None'
            },
            {
                id: 3,
                name: 'Advanced Strength',
                level: 'advanced',
                duration: 60,
                frequency: '5x/week',
                description: 'Intensive strength training for muscle building',
                exercises: ['Bench Press', 'Deadlifts', 'Squats', 'Pull-ups', 'Overhead Press'],
                calories: 350,
                equipment: 'Gym equipment'
            },
            {
                id: 4,
                name: 'Yoga Flow',
                level: 'beginner',
                duration: 30,
                frequency: 'Daily',
                description: 'Gentle yoga for flexibility and mindfulness',
                exercises: ['Sun Salutation', 'Warrior Poses', 'Tree Pose', 'Child\'s Pose'],
                calories: 150,
                equipment: 'Yoga mat'
            },
            {
                id: 5,
                name: 'Leg Day Special',
                level: 'intermediate',
                duration: 45,
                frequency: '2x/week',
                description: 'Focused leg workout for lower body strength',
                exercises: ['Squats', 'Lunges', 'Calf Raises', 'Leg Press', 'Hamstring Curls'],
                calories: 380,
                equipment: 'Gym equipment'
            },
            {
                id: 6,
                name: 'Core Crusher',
                level: 'intermediate',
                duration: 20,
                frequency: '3x/week',
                description: 'Intense core workout for abs and stability',
                exercises: ['Crunches', 'Planks', 'Russian Twists', 'Leg Raises', 'Bicycle Crunches'],
                calories: 200,
                equipment: 'None'
            }
        ];
        
        this.displayWorkoutPrograms(this.programs);
    }

    loadRecommendedPlans() {
        // Get user profile to determine recommendations
        this.getUserProfile().then(profile => {
            const recommendations = this.generateRecommendations(profile);
            this.displayRecommendedPlans(recommendations);
        });
    }

    async getUserProfile() {
        try {
            const response = await fetch('/api/user/profile');
            const data = await response.json();
            return data.profile || {};
        } catch (error) {
            console.error('Error loading user profile:', error);
            return {};
        }
    }

    generateRecommendations(profile) {
        const { fitness_goal, fitness_level } = profile;
        
        if (fitness_goal === 'weight_loss') {
            return this.programs.filter(p => p.calories >= 300 && p.level !== 'advanced');
        } else if (fitness_goal === 'muscle_building') {
            return this.programs.filter(p => p.name.includes('Strength') || p.name.includes('Leg'));
        } else if (fitness_goal === 'endurance') {
            return this.programs.filter(p => p.name.includes('Cardio') || p.name.includes('HIIT'));
        }
        
        // Default recommendations
        return this.programs.slice(0, 3);
    }

    displayRecommendedPlans(programs) {
        const container = document.getElementById('recommended-plans');
        if (!container) return;

        container.innerHTML = '';
        programs.forEach(program => {
            container.appendChild(this.createProgramCard(program, true));
        });
    }

    displayWorkoutPrograms(programs) {
        const container = document.getElementById('workout-programs');
        if (!container) return;

        if (programs.length === 0) {
            container.innerHTML = '<p class="text-slate-500">No workout programs available</p>';
            return;
        }

        container.innerHTML = '';
        programs.forEach(program => {
            container.appendChild(this.createProgramElement(program));
        });
    }

    createProgramCard(program, isRecommended = false) {
        const div = document.createElement('div');
        div.className = 'bg-white p-6 rounded-lg border border-blue-100 shadow-sm cursor-pointer hover:bg-blue-50 transition-all';
        
        const levelColors = {
            'beginner': 'text-emerald-700',
            'intermediate': 'text-amber-700',
            'advanced': 'text-rose-700'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <h3 class="text-xl font-bold ${isRecommended ? 'text-blue-700' : 'text-slate-900'}">${program.name}</h3>
                ${isRecommended ? '<span class="bg-blue-600 text-white px-2 py-1 rounded text-xs">Recommended</span>' : ''}
            </div>
            
            <div class="space-y-2 mb-4">
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Level:</span>
                    <span class="${levelColors[program.level] || 'text-slate-700'}">${program.level.charAt(0).toUpperCase() + program.level.slice(1)}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Duration:</span>
                    <span class="text-slate-900">${program.duration} min</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Frequency:</span>
                    <span class="text-slate-900">${program.frequency}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Calories:</span>
                    <span class="text-slate-900">~${program.calories}</span>
                </div>
            </div>
            
            <p class="text-sm text-slate-600 mb-4">${program.description}</p>
            
            <div class="mb-4">
                <div class="text-sm text-slate-500 mb-2">Equipment:</div>
                <div class="text-sm text-slate-900">${program.equipment}</div>
            </div>
            
            <div class="flex space-x-2">
                <button onclick="workoutManager.startProgram(${program.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                    Start
                </button>
                <button onclick="workoutManager.viewProgramDetails(${program.id})" class="bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded text-sm">
                    Details
                </button>
            </div>
        `;
        
        return div;
    }

    createProgramElement(program) {
        const div = document.createElement('div');
        div.className = 'bg-white p-6 rounded-lg border border-blue-100 shadow-sm';
        
        const levelColors = {
            'beginner': 'text-emerald-700',
            'intermediate': 'text-amber-700',
            'advanced': 'text-rose-700'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold text-slate-900">${program.name}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                        <span class="${levelColors[program.level] || 'text-gray-300'} text-sm">${program.level.charAt(0).toUpperCase() + program.level.slice(1)}</span>
                        <span class="text-slate-500 text-sm">${program.duration} min</span>
                        <span class="text-slate-500 text-sm">${program.frequency}</span>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-lg font-bold text-blue-700">~${program.calories}</div>
                    <div class="text-xs text-slate-500">calories</div>
                </div>
            </div>
            
            <p class="text-sm text-slate-600 mb-4">${program.description}</p>
            
            <div class="mb-4">
                <div class="text-sm text-slate-500 mb-2">Key Exercises:</div>
                <div class="flex flex-wrap gap-1">
                    ${program.exercises.slice(0, 3).map(ex => 
                        `<span class="bg-slate-100 border border-slate-200 px-2 py-1 rounded text-xs text-slate-800">${ex}</span>`
                    ).join('')}
                    ${program.exercises.length > 3 ? `<span class="text-xs text-slate-500">+${program.exercises.length - 3} more</span>` : ''}
                </div>
            </div>
            
            <div class="flex justify-between items-center">
                <div class="text-sm text-slate-500">Equipment: ${program.equipment}</div>
                <div class="flex space-x-2">
                    <button onclick="workoutManager.startProgram(${program.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                        Start Workout
                    </button>
                    <button onclick="workoutManager.viewProgramDetails(${program.id})" class="bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded text-sm">
                        View Details
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }

    displayRecentWorkouts(workouts) {
        const container = document.getElementById('recent-workouts');
        if (!container) return;

        if (workouts.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <div class="text-slate-500 mb-4">No workouts logged yet</div>
                    <button onclick="showWorkoutModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg">
                        Log Your First Workout
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        workouts.slice(0, 10).forEach(workout => {
            container.appendChild(this.createWorkoutElement(workout));
        });
    }

    createWorkoutElement(workout) {
        const div = document.createElement('div');
        div.className = 'bg-white p-6 rounded-lg border border-blue-100 shadow-sm';
        
        const date = new Date(workout.timestamp).toLocaleDateString();
        const time = new Date(workout.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        const workoutColors = {
            'cardio': 'text-blue-700',
            'strength': 'text-indigo-700',
            'hiit': 'text-sky-700',
            'yoga': 'text-emerald-700',
            'sports': 'text-amber-700',
            'legs': 'text-rose-700',
            'core': 'text-fuchsia-700',
            'full_body': 'text-violet-700'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-lg font-bold ${workoutColors[workout.workout_type] || 'text-gray-400'}">
                        ${workout.workout_type.replace('_', ' ').charAt(0).toUpperCase() + workout.workout_type.slice(1)}
                    </h3>
                    <div class="text-sm text-slate-500 mt-1">${date} at ${time}</div>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 rounded text-xs bg-blue-600 text-white">
                        ${workout.calories || 0} cal
                    </span>
                    <button onclick="workoutManager.showWorkoutDetails(${workout.id})" class="text-blue-700 hover:text-blue-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div class="grid grid-cols-3 gap-4 mb-4">
                <div>
                    <span class="text-slate-500 text-sm">Duration</span>
                    <div class="font-bold text-lg text-slate-900">${workout.duration} min</div>
                </div>
                <div>
                    <span class="text-slate-500 text-sm">Intensity</span>
                    <div class="font-bold text-lg text-slate-900">${this.calculateIntensity(workout)}</div>
                </div>
                <div>
                    <span class="text-slate-500 text-sm">Cal/Min</span>
                    <div class="font-bold text-lg text-slate-900">${workout.duration && workout.calories ? (workout.calories / workout.duration).toFixed(1) : '--'}</div>
                </div>
            </div>
            
            ${workout.notes ? `
                <div class="p-3 bg-slate-50 rounded-lg border border-blue-100">
                    <div class="text-sm text-slate-500 mb-1">Notes:</div>
                    <div class="text-sm text-slate-900">${workout.notes}</div>
                </div>
            ` : ''}
        `;
        
        return div;
    }

    calculateIntensity(workout) {
        if (!workout.duration || !workout.calories) return '--';
        
        const calPerMin = workout.calories / workout.duration;
        if (calPerMin >= 10) return 'High';
        if (calPerMin >= 7) return 'Medium';
        return 'Low';
    }

    updateWorkoutStats() {
        // Calculate workout statistics
        const totalWorkouts = this.workouts.length;
        
        // This week's workouts
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekWorkouts = this.workouts.filter(w => new Date(w.timestamp) >= weekStart).length;
        
        // Total calories
        const totalCalories = this.workouts.reduce((sum, w) => sum + (w.calories || 0), 0);
        
        // Workout streak (simplified calculation)
        const streak = this.calculateWorkoutStreak();
        
        document.getElementById('total-workouts').textContent = totalWorkouts;
        document.getElementById('week-workouts').textContent = weekWorkouts;
        document.getElementById('total-calories').textContent = totalCalories;
        document.getElementById('workout-streak').textContent = streak;
    }

    calculateWorkoutStreak() {
        if (this.workouts.length === 0) return 0;
        
        const sortedWorkouts = this.workouts
            .map(w => new Date(w.timestamp).toDateString())
            .filter((date, index, arr) => arr.indexOf(date) === index) // Unique dates
            .sort((a, b) => new Date(b) - new Date(a));
        
        let streak = 0;
        const today = new Date().toDateString();
        
        for (let i = 0; i < sortedWorkouts.length; i++) {
            const workoutDate = new Date(sortedWorkouts[i]);
            const expectedDate = new Date();
            expectedDate.setDate(expectedDate.getDate() - i);
            
            if (workoutDate.toDateString() === expectedDate.toDateString()) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }

    filterPrograms() {
        const filter = document.getElementById('program-filter').value;
        const filtered = filter ? this.programs.filter(p => p.level === filter) : this.programs;
        this.displayWorkoutPrograms(filtered);
    }

    async handleWorkoutSubmit(e) {
        e.preventDefault();

        const typeEl = document.getElementById('workout-type');
        const durationEl = document.getElementById('workout-duration');
        const caloriesEl = document.getElementById('workout-calories');
        const notesEl = document.getElementById('workout-notes');

        const workoutType = typeEl ? typeEl.value : null;
        const duration = durationEl && durationEl.value !== '' ? parseInt(durationEl.value, 10) : null;
        const caloriesInput = caloriesEl && caloriesEl.value !== '' ? parseInt(caloriesEl.value, 10) : null;
        const notes = notesEl ? notesEl.value : null;

        if (!workoutType || duration === null || Number.isNaN(duration)) {
            showNotification('Please select workout type and duration', 'error');
            return;
        }

        const workoutData = {
            workout_type: workoutType,
            duration,
            calories: (caloriesInput !== null && !Number.isNaN(caloriesInput)) ? caloriesInput : this.estimateCalories(workoutType, duration),
            notes
        };
        
        try {
            const response = await fetch('/log-workout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(workoutData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Workout logged successfully!', 'success');
                closeModal('workout-modal');
                this.loadWorkouts();
                e.target.reset();
            } else {
                showNotification(result.message || 'Error logging workout', 'error');
            }
        } catch (error) {
            showNotification('Error logging workout', 'error');
        }
    }

    estimateCalories(workoutType, duration) {
        const calPerMin = {
            'cardio': 10,
            'strength': 7,
            'hiit': 12,
            'yoga': 4,
            'sports': 8,
            'legs': 9,
            'core': 6,
            'full_body': 8
        };
        
        return (calPerMin[workoutType] || 7) * duration;
    }

    startQuickWorkout(type) {
        const quickWorkouts = {
            'cardio': { workout_type: 'hiit', duration: 30, calories: 300 },
            'strength': { workout_type: 'strength', duration: 45, calories: 250 },
            'legs': { workout_type: 'legs', duration: 40, calories: 350 },
            'core': { workout_type: 'core', duration: 20, calories: 200 }
        };
        
        const workout = quickWorkouts[type];
        if (workout) {
            this.submitQuickWorkout(workout);
        }
    }

    async submitQuickWorkout(workoutData) {
        try {
            const response = await fetch('/log-workout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(workoutData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Quick workout started! Great job! ', 'success');
                this.loadWorkouts();
            } else {
                showNotification(result.message || 'Error starting workout', 'error');
            }
        } catch (error) {
            showNotification('Error starting workout', 'error');
        }
    }

    startProgram(programId) {
        const program = this.programs.find(p => p.id === programId);
        if (!program) return;
        
        // Start the first workout of the program
        const workoutData = {
            workout_type: this.getWorkoutTypeFromProgram(program),
            duration: program.duration,
            calories: program.calories,
            notes: `Started program: ${program.name}`
        };
        
        this.submitQuickWorkout(workoutData);
    }

    getWorkoutTypeFromProgram(program) {
        if (program.name.includes('Cardio') || program.name.includes('HIIT')) return 'cardio';
        if (program.name.includes('Strength') || program.name.includes('Full Body')) return 'strength';
        if (program.name.includes('Yoga')) return 'yoga';
        if (program.name.includes('Leg')) return 'legs';
        if (program.name.includes('Core')) return 'core';
        return 'strength';
    }

    viewProgramDetails(programId) {
        const program = this.programs.find(p => p.id === programId);
        if (!program) return;

        const modal = document.getElementById('workout-details-modal');
        const content = document.getElementById('workout-details-content');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="text-xl font-bold text-blue-700">${program.name}</h4>
                    <p class="text-slate-600 mt-2">${program.description}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <span class="text-slate-500">Level:</span>
                        <div class="font-bold text-slate-900">${program.level.charAt(0).toUpperCase() + program.level.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Duration:</span>
                        <div class="font-bold text-slate-900">${program.duration} minutes</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Frequency:</span>
                        <div class="font-bold text-slate-900">${program.frequency}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Calories:</span>
                        <div class="font-bold text-slate-900">~${program.calories}</div>
                    </div>
                </div>
                
                <div>
                    <span class="text-slate-500">Equipment Needed:</span>
                    <div class="font-bold text-slate-900">${program.equipment}</div>
                </div>
                
                <div>
                    <span class="text-slate-500">Exercises:</span>
                    <div class="grid grid-cols-2 gap-2 mt-2">
                        ${program.exercises.map(ex => 
                            `<div class="bg-slate-50 border border-blue-100 px-3 py-2 rounded text-sm text-slate-900">${ex}</div>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="flex space-x-3">
                    <button onclick="workoutManager.startProgram(${programId}); closeModal('workout-details-modal');" 
                            class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                        Start Workout
                    </button>
                    <button onclick="closeModal('workout-details-modal')" 
                            class="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-4 py-2 rounded-lg">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    showWorkoutDetails(workoutId) {
        const workout = this.workouts.find(w => w.id === workoutId);
        if (!workout) return;

        const modal = document.getElementById('workout-details-modal');
        const content = document.getElementById('workout-details-content');
        
        const date = new Date(workout.timestamp).toLocaleDateString();
        const time = new Date(workout.timestamp).toLocaleTimeString();
        
        content.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="text-xl font-bold text-blue-700">${workout.workout_type.replace('_', ' ').charAt(0).toUpperCase() + workout.workout_type.slice(1)}</h4>
                    <p class="text-slate-600 mt-2">${date} at ${time}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <span class="text-slate-500">Duration:</span>
                        <div class="font-bold text-slate-900">${workout.duration} minutes</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Calories Burned:</span>
                        <div class="font-bold text-slate-900">${workout.calories || 0}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Intensity:</span>
                        <div class="font-bold text-slate-900">${this.calculateIntensity(workout)}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Cal/Min:</span>
                        <div class="font-bold text-slate-900">${workout.duration && workout.calories ? (workout.calories / workout.duration).toFixed(1) : '--'}</div>
                    </div>
                </div>
                
                ${workout.notes ? `
                    <div>
                        <span class="text-slate-500">Notes:</span>
                        <div class="bg-slate-50 border border-blue-100 p-3 rounded-lg mt-2 text-slate-900">${workout.notes}</div>
                    </div>
                ` : ''}
                
                <div class="flex space-x-3">
                    <button onclick="closeModal('workout-details-modal')" 
                            class="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-4 py-2 rounded-lg">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    refreshWorkouts() {
        this.loadWorkouts();
        this.updateWorkoutStats();
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Modal functions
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

// Initialize workout manager
let workoutManager;
document.addEventListener('DOMContentLoaded', () => {
    workoutManager = new WorkoutManager();
});

// Global wrappers used by inline onclick handlers in the template
function startQuickWorkout(type) {
    if (workoutManager) {
        workoutManager.startQuickWorkout(type);
    }
}

function refreshWorkouts() {
    if (workoutManager) {
        workoutManager.refreshWorkouts();
    }
}
