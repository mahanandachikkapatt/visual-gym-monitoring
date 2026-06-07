// Diet Plans JavaScript
class DietManager {
    constructor() {
        this.meals = [];
        this.dietPrograms = [];
        this.init();
    }

    init() {
        this.loadMeals();
        this.loadDietPrograms();
        this.loadRecommendedDiets();
        this.setupEventListeners();
        this.updateNutritionSummary();
    }

    setupEventListeners() {
        const mealForm = document.getElementById('meal-form');
        if (mealForm) {
            mealForm.addEventListener('submit', (e) => this.handleMealSubmit(e));
        }

        const mealFilter = document.getElementById('meal-filter');
        if (mealFilter) {
            mealFilter.addEventListener('change', () => this.filterMeals());
        }

        const dietFilter = document.getElementById('diet-filter');
        if (dietFilter) {
            dietFilter.addEventListener('change', () => this.filterDietPrograms());
        }
    }

    async loadMeals() {
        try {
            const response = await fetch('/api/diet/plans');
            const data = await response.json();
            
            if (data.plans) {
                this.meals = data.plans;
                this.displayTodayMeals(data.plans);
            }
        } catch (error) {
            console.error('Error loading meals:', error);
            this.showError('today-meals', 'Error loading meals');
        }
    }

    async loadDietPrograms() {
        // Simulate diet programs data
        this.dietPrograms = [
            {
                id: 1,
                name: 'High Protein Weight Loss',
                type: 'weight_loss',
                duration: '4 weeks',
                calories: 1800,
                protein: 150,
                carbs: 180,
                fat: 60,
                description: 'High protein diet for sustainable weight loss while preserving muscle mass',
                meals: ['Chicken breast', 'Greek yogurt', 'Eggs', 'Lean beef', 'Fish'],
                restrictions: 'Low carb, high protein'
            },
            {
                id: 2,
                name: 'Muscle Building Bulk',
                type: 'muscle_gain',
                duration: '8 weeks',
                calories: 3000,
                protein: 180,
                carbs: 350,
                fat: 100,
                description: 'Calorie surplus diet optimized for muscle growth and strength gains',
                meals: ['Brown rice', 'Sweet potatoes', 'Salmon', 'Oatmeal', 'Nuts'],
                restrictions: 'High calorie, balanced macros'
            },
            {
                id: 3,
                name: 'Keto Fat Burner',
                type: 'keto',
                duration: '6 weeks',
                calories: 2000,
                protein: 120,
                carbs: 50,
                fat: 160,
                description: 'Ketogenic diet for rapid fat loss and improved mental clarity',
                meals: ['Avocado', 'Bacon', 'Cheese', 'Coconut oil', 'Leafy greens'],
                restrictions: 'Very low carb, high fat'
            },
            {
                id: 4,
                name: 'Plant Powered',
                type: 'vegan',
                duration: '4 weeks',
                calories: 2200,
                protein: 100,
                carbs: 300,
                fat: 80,
                description: 'Complete vegan diet with all essential amino acids and nutrients',
                meals: ['Tofu', 'Lentils', 'Quinoa', 'Nuts', 'Seeds'],
                restrictions: 'No animal products'
            },
            {
                id: 5,
                name: 'Balanced Athlete',
                type: 'balanced',
                duration: 'Ongoing',
                calories: 2500,
                protein: 140,
                carbs: 280,
                fat: 85,
                description: 'Well-rounded diet for athletic performance and recovery',
                meals: ['Whole grains', 'Lean proteins', 'Fresh fruits', 'Vegetables', 'Healthy fats'],
                restrictions: 'No restrictions, focus on whole foods'
            },
            {
                id: 6,
                name: 'Intermittent Fasting',
                type: 'weight_loss',
                duration: '12 weeks',
                calories: 2000,
                protein: 130,
                carbs: 200,
                fat: 75,
                description: '16:8 intermittent fasting protocol for metabolic health and weight loss',
                meals: ['Eggs', 'Chicken', 'Vegetables', 'Healthy fats', 'Protein shakes'],
                restrictions: '8-hour eating window'
            }
        ];
        
        this.displayDietPrograms(this.dietPrograms);
    }

    loadRecommendedDiets() {
        this.getUserProfile().then(profile => {
            const recommendations = this.generateDietRecommendations(profile);
            this.displayRecommendedDiets(recommendations);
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

    generateDietRecommendations(profile) {
        const { fitness_goal, weight, height } = profile;
        
        if (fitness_goal === 'weight_loss') {
            return this.dietPrograms.filter(p => p.type === 'weight_loss' || p.type === 'keto');
        } else if (fitness_goal === 'muscle_building' || fitness_goal === 'weight_gain') {
            return this.dietPrograms.filter(p => p.type === 'muscle_gain');
        }
        
        // Default recommendations
        return this.dietPrograms.slice(0, 3);
    }

    displayRecommendedDiets(programs) {
        const container = document.getElementById('recommended-diets');
        if (!container) return;

        container.innerHTML = '';
        programs.forEach(program => {
            container.appendChild(this.createDietCard(program, true));
        });
    }

    displayDietPrograms(programs) {
        const container = document.getElementById('diet-programs');
        if (!container) return;

        if (programs.length === 0) {
            container.innerHTML = '<p class="text-slate-500">No diet programs available</p>';
            return;
        }

        container.innerHTML = '';
        programs.forEach(program => {
            container.appendChild(this.createDietElement(program));
        });
    }

    createDietCard(program, isRecommended = false) {
        const div = document.createElement('div');
        div.className = 'bg-white p-6 rounded-lg cursor-pointer border border-blue-100 shadow-sm hover:bg-blue-50 transition-all';
        
        const typeColors = {
            'weight_loss': 'text-blue-700',
            'muscle_gain': 'text-blue-700',
            'keto': 'text-blue-700',
            'vegan': 'text-blue-700',
            'balanced': 'text-blue-700'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <h3 class="text-xl font-bold text-slate-900">${program.name}</h3>
                ${isRecommended ? '<span class="bg-blue-600 px-2 py-1 rounded text-xs text-white">Recommended</span>' : ''}
            </div>
            
            <div class="space-y-2 mb-4">
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Duration:</span>
                    <span class="text-slate-700">${program.duration}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Daily Calories:</span>
                    <span class="font-bold text-slate-900">${program.calories}</span>
                </div>
                <div class="flex justify-between text-sm">
                    <span class="text-slate-500">Type:</span>
                    <span class="${typeColors[program.type] || 'text-slate-700'}">${program.type.replace('_', ' ').charAt(0).toUpperCase() + program.type.slice(1)}</span>
                </div>
            </div>
            
            <p class="text-sm text-slate-600 mb-4">${program.description}</p>
            
            <div class="grid grid-cols-3 gap-2 mb-4 text-xs">
                <div class="text-center">
                    <div class="text-blue-700 font-bold">${program.protein}g</div>
                    <div class="text-slate-500">Protein</div>
                </div>
                <div class="text-center">
                    <div class="text-blue-700 font-bold">${program.carbs}g</div>
                    <div class="text-slate-500">Carbs</div>
                </div>
                <div class="text-center">
                    <div class="text-blue-700 font-bold">${program.fat}g</div>
                    <div class="text-slate-500">Fat</div>
                </div>
            </div>
            
            <div class="mb-4">
                <div class="text-sm text-slate-500 mb-1">Key Foods:</div>
                <div class="flex flex-wrap gap-1">
                    ${program.meals.slice(0, 3).map(food => 
                        `<span class="bg-blue-50 border border-blue-100 px-2 py-1 rounded text-xs text-slate-700">${food}</span>`
                    ).join('')}
                </div>
            </div>
            
            <div class="flex space-x-2">
                <button onclick="dietManager.startDietProgram(${program.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                    Start
                </button>
                <button onclick="dietManager.viewDietDetails(${program.id})" class="bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1 rounded text-sm">
                    Details
                </button>
            </div>
        `;
        
        return div;
    }

    createDietElement(program) {
        const div = document.createElement('div');
        div.className = 'bg-white p-6 rounded-lg border border-blue-100 shadow-sm';
        
        const typeColors = {
            'weight_loss': 'text-blue-700',
            'muscle_gain': 'text-blue-700',
            'keto': 'text-blue-700',
            'vegan': 'text-blue-700',
            'balanced': 'text-blue-700'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-xl font-bold text-slate-900">${program.name}</h3>
                    <div class="flex items-center space-x-2 mt-1">
                        <span class="${typeColors[program.type] || 'text-slate-700'} text-sm">${program.type.replace('_', ' ').charAt(0).toUpperCase() + program.type.slice(1)}</span>
                        <span class="text-slate-500 text-sm">${program.duration}</span>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-lg font-bold text-blue-700">${program.calories}</div>
                    <div class="text-xs text-slate-500">cal/day</div>
                </div>
            </div>
            
            <p class="text-sm text-slate-600 mb-4">${program.description}</p>
            
            <div class="grid grid-cols-4 gap-2 mb-4 text-center">
                <div>
                    <div class="text-blue-700 font-bold">${program.calories}</div>
                    <div class="text-xs text-slate-500">Calories</div>
                </div>
                <div>
                    <div class="text-blue-700 font-bold">${program.protein}g</div>
                    <div class="text-xs text-slate-500">Protein</div>
                </div>
                <div>
                    <div class="text-blue-700 font-bold">${program.carbs}g</div>
                    <div class="text-xs text-slate-500">Carbs</div>
                </div>
                <div>
                    <div class="text-blue-700 font-bold">${program.fat}g</div>
                    <div class="text-xs text-slate-500">Fat</div>
                </div>
            </div>
            
            <div class="mb-4">
                <div class="text-sm text-slate-500 mb-1">Restrictions:</div>
                <div class="text-sm text-slate-700">${program.restrictions}</div>
            </div>
            
            <div class="flex justify-between items-center">
                <div class="text-sm text-slate-500">Foods: ${program.meals.slice(0, 2).join(', ')}...</div>
                <div class="flex space-x-2">
                    <button onclick="dietManager.startDietProgram(${program.id})" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                        Start Program
                    </button>
                    <button onclick="dietManager.viewDietDetails(${program.id})" class="bg-white hover:bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1 rounded text-sm">
                        View Details
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }

    displayTodayMeals(meals) {
        const container = document.getElementById('today-meals');
        if (!container) return;

        if (meals.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <div class="text-slate-500 mb-4">No meals logged today</div>
                    <button onclick="showMealModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg">
                        Add Your First Meal
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        meals.forEach(meal => {
            container.appendChild(this.createMealElement(meal));
        });
    }

    createMealElement(meal) {
        const div = document.createElement('div');
        div.className = 'bg-white p-6 rounded-lg border border-blue-100 shadow-sm';
        
        const mealColors = {
            'breakfast': 'text-blue-700',
            'lunch': 'text-blue-700',
            'dinner': 'text-blue-700',
            'snack': 'text-blue-700'
        };

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-lg font-bold ${mealColors[meal.meal_type] || 'text-slate-500'}">
                        ${meal.meal_type.charAt(0).toUpperCase() + meal.meal_type.slice(1)}
                    </h3>
                    <div class="text-sm text-slate-700 mt-1">${meal.food_name}</div>
                    ${meal.serving_size ? `<div class="text-xs text-slate-500">${meal.serving_size}</div>` : ''}
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 rounded text-xs bg-blue-600 text-white">
                        ${meal.calories} cal
                    </span>
                    <button onclick="dietManager.editMeal(${meal.id})" class="text-blue-700 hover:text-blue-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button onclick="dietManager.deleteMeal(${meal.id})" class="text-red-600 hover:text-red-700">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div class="grid grid-cols-4 gap-4">
                <div>
                    <span class="text-slate-500 text-sm">Calories</span>
                    <div class="font-bold text-lg">${meal.calories}</div>
                </div>
                <div>
                    <span class="text-slate-500 text-sm">Protein</span>
                    <div class="font-bold text-lg text-blue-700">${meal.protein || 0}g</div>
                </div>
                <div>
                    <span class="text-slate-500 text-sm">Carbs</span>
                    <div class="font-bold text-lg text-blue-700">${meal.carbs || 0}g</div>
                </div>
                <div>
                    <span class="text-slate-500 text-sm">Fat</span>
                    <div class="font-bold text-lg text-blue-700">${meal.fat || 0}g</div>
                </div>
            </div>
        `;
        
        return div;
    }

    updateNutritionSummary() {
        const totalCalories = this.meals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
        const totalProtein = this.meals.reduce((sum, meal) => sum + (meal.protein || 0), 0);
        const totalCarbs = this.meals.reduce((sum, meal) => sum + (meal.carbs || 0), 0);
        const totalFat = this.meals.reduce((sum, meal) => sum + (meal.fat || 0), 0);

        document.getElementById('total-calories-consumed').textContent = totalCalories;
        document.getElementById('total-protein-consumed').textContent = totalProtein + 'g';
        document.getElementById('total-carbs-consumed').textContent = totalCarbs + 'g';
        document.getElementById('total-fat-consumed').textContent = totalFat + 'g';

        // Update daily goals (these could be calculated based on user profile)
        this.updateDailyGoals();
    }

    updateDailyGoals() {
        // Calculate recommended daily values based on user profile
        this.getUserProfile().then(profile => {
            const { weight, height, gender, age, fitness_goal } = profile;
            
            let bmr = 0;
            if (gender === 'male') {
                bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
            } else {
                bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
            }
            
            let dailyCalories = bmr * 1.5; // Moderate activity level
            
            if (fitness_goal === 'weight_loss') {
                dailyCalories -= 500; // 500 calorie deficit
            } else if (fitness_goal === 'weight_gain' || fitness_goal === 'muscle_building') {
                dailyCalories += 500; // 500 calorie surplus
            }
            
            const protein = weight * 1.6; // 1.6g per kg for active individuals
            const fat = dailyCalories * 0.25 / 9; // 25% of calories from fat
            const carbs = (dailyCalories - (protein * 4) - (fat * 9)) / 4;
            
            document.getElementById('daily-calories').textContent = Math.round(dailyCalories);
            document.getElementById('daily-protein').textContent = Math.round(protein);
            document.getElementById('daily-carbs').textContent = Math.round(carbs);
            document.getElementById('daily-fat').textContent = Math.round(fat);
        });
    }

    filterMeals() {
        const filter = document.getElementById('meal-filter').value;
        const filtered = filter ? this.meals.filter(m => m.meal_type === filter) : this.meals;
        this.displayTodayMeals(filtered);
    }

    filterDietPrograms() {
        const filter = document.getElementById('diet-filter').value;
        const filtered = filter ? this.dietPrograms.filter(p => p.type === filter) : this.dietPrograms;
        this.displayDietPrograms(filtered);
    }

    async handleMealSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const mealData = {
            meal_type: formData.get('meal-type'),
            food_name: formData.get('food-name'),
            calories: parseInt(formData.get('meal-calories')),
            serving_size: formData.get('serving-size'),
            protein: parseFloat(formData.get('meal-protein')) || 0,
            carbs: parseFloat(formData.get('meal-carbs')) || 0,
            fat: parseFloat(formData.get('meal-fat')) || 0
        };
        
        try {
            const response = await fetch('/api/diet/plans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(mealData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Meal added successfully!', 'success');
                closeModal('meal-modal');
                this.loadMeals();
                e.target.reset();
            } else {
                showNotification(result.message || 'Error adding meal', 'error');
            }
        } catch (error) {
            showNotification('Error adding meal', 'error');
        }
    }

    addQuickMeal(mealType) {
        const quickMeals = {
            'breakfast': { food: 'Oatmeal with berries', calories: 400, protein: 15, carbs: 60, fat: 8 },
            'lunch': { food: 'Grilled chicken salad', calories: 600, protein: 40, carbs: 45, fat: 20 },
            'dinner': { food: 'Salmon with vegetables', calories: 500, protein: 35, carbs: 30, fat: 25 },
            'snack': { food: 'Greek yogurt with nuts', calories: 200, protein: 15, carbs: 20, fat: 8 }
        };
        
        const meal = quickMeals[mealType];
        if (meal) {
            const mealData = {
                meal_type: mealType,
                food_name: meal.food,
                calories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fat: meal.fat
            };
            
            this.submitQuickMeal(mealData);
        }
    }

    async submitQuickMeal(mealData) {
        try {
            const response = await fetch('/api/diet/plans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(mealData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Quick meal added!', 'success');
                this.loadMeals();
            } else {
                showNotification(result.message || 'Error adding meal', 'error');
            }
        } catch (error) {
            showNotification('Error adding meal', 'error');
        }
    }

    startDietProgram(programId) {
        const program = this.dietPrograms.find(p => p.id === programId);
        if (!program) return;
        
        // In a real app, this would set up the diet plan for the user
        showNotification(`Started ${program.name}! Check your meal recommendations.`, 'success');
        
        // Load recommended meals for this diet
        this.loadDietMeals(program);
    }

    loadDietMeals(program) {
        // Generate sample meals for the diet program
        const sampleMeals = [
            {
                meal_type: 'breakfast',
                food_name: `${program.name} Breakfast`,
                calories: Math.round(program.calories * 0.25),
                protein: Math.round(program.protein * 0.25),
                carbs: Math.round(program.carbs * 0.25),
                fat: Math.round(program.fat * 0.25)
            },
            {
                meal_type: 'lunch',
                food_name: `${program.name} Lunch`,
                calories: Math.round(program.calories * 0.35),
                protein: Math.round(program.protein * 0.35),
                carbs: Math.round(program.carbs * 0.35),
                fat: Math.round(program.fat * 0.35)
            },
            {
                meal_type: 'dinner',
                food_name: `${program.name} Dinner`,
                calories: Math.round(program.calories * 0.3),
                protein: Math.round(program.protein * 0.3),
                carbs: Math.round(program.carbs * 0.3),
                fat: Math.round(program.fat * 0.3)
            },
            {
                meal_type: 'snack',
                food_name: `${program.name} Snack`,
                calories: Math.round(program.calories * 0.1),
                protein: Math.round(program.protein * 0.1),
                carbs: Math.round(program.carbs * 0.1),
                fat: Math.round(program.fat * 0.1)
            }
        ];
        
        // Display these as recommendations
        this.displayDietRecommendations(sampleMeals);
    }

    displayDietRecommendations(meals) {
        // This could be displayed in a modal or separate section
        console.log('Diet recommendations loaded:', meals);
    }

    viewDietDetails(programId) {
        const program = this.dietPrograms.find(p => p.id === programId);
        if (!program) return;

        const modal = document.getElementById('diet-details-modal');
        const content = document.getElementById('diet-details-content');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h4 class="text-xl font-bold text-blue-700">${program.name}</h4>
                    <p class="text-slate-600 mt-2">${program.description}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <span class="text-slate-500">Duration:</span>
                        <div class="font-bold">${program.duration}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Type:</span>
                        <div class="font-bold">${program.type.replace('_', ' ').charAt(0).toUpperCase() + program.type.slice(1)}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Daily Calories:</span>
                        <div class="font-bold">${program.calories}</div>
                    </div>
                    <div>
                        <span class="text-slate-500">Restrictions:</span>
                        <div class="font-bold">${program.restrictions}</div>
                    </div>
                </div>
                
                <div>
                    <span class="text-slate-500">Macronutrient Breakdown:</span>
                    <div class="grid grid-cols-3 gap-4 mt-2">
                        <div class="text-center">
                            <div class="text-lg font-bold text-blue-700">${program.protein}g</div>
                            <div class="text-sm text-slate-500">Protein (${((program.protein * 4) / program.calories * 100).toFixed(1)}%)</div>
                        </div>
                        <div class="text-center">
                            <div class="text-lg font-bold text-blue-700">${program.carbs}g</div>
                            <div class="text-sm text-slate-500">Carbs (${((program.carbs * 4) / program.calories * 100).toFixed(1)}%)</div>
                        </div>
                        <div class="text-center">
                            <div class="text-lg font-bold text-blue-700">${program.fat}g</div>
                            <div class="text-sm text-slate-500">Fat (${((program.fat * 9) / program.calories * 100).toFixed(1)}%)</div>
                        </div>
                    </div>
                </div>
                
                <div>
                    <span class="text-slate-500">Recommended Foods:</span>
                    <div class="grid grid-cols-2 gap-2 mt-2">
                        ${program.meals.map(food => 
                            `<div class="bg-blue-50 border border-blue-100 px-3 py-2 rounded text-sm text-slate-700">${food}</div>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="flex space-x-3">
                    <button onclick="dietManager.startDietProgram(${programId}); closeModal('diet-details-modal');" 
                            class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                        Start Diet Program
                    </button>
                    <button onclick="closeModal('diet-details-modal')" 
                            class="bg-slate-100 hover:bg-slate-200 text-slate-900 px-4 py-2 rounded-lg">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    editMeal(mealId) {
        const meal = this.meals.find(m => m.id === mealId);
        if (!meal) return;

        showMealModal();
        
        // Pre-fill the form
        document.getElementById('meal-type').value = meal.meal_type;
        document.getElementById('food-name').value = meal.food_name;
        document.getElementById('meal-calories').value = meal.calories;
        document.getElementById('serving-size').value = meal.serving_size || '';
        document.getElementById('meal-protein').value = meal.protein || '';
        document.getElementById('meal-carbs').value = meal.carbs || '';
        document.getElementById('meal-fat').value = meal.fat || '';
    }

    async deleteMeal(mealId) {
        if (!confirm('Are you sure you want to delete this meal?')) return;
        
        try {
            const response = await fetch(`/api/diet/plans/${mealId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Meal deleted successfully', 'success');
                this.loadMeals();
            } else {
                showNotification(result.message || 'Error deleting meal', 'error');
            }
        } catch (error) {
            showNotification('Error deleting meal', 'error');
        }
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Modal functions
function showMealModal() {
    document.getElementById('meal-modal').classList.remove('hidden');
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

// Initialize diet manager
let dietManager;
document.addEventListener('DOMContentLoaded', () => {
    dietManager = new DietManager();
});
