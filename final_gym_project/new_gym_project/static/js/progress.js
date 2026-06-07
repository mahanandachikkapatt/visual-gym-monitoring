// Progress Tracking JavaScript
class ProgressTracker {
    constructor() {
        this.progressReports = [];
        this.init();
    }

    init() {
        this.loadProgressReports();
        this.loadUserProfile();
        this.setupEventListeners();
        this.initializeCharts();
    }

    setupEventListeners() {
        const progressForm = document.getElementById('progress-form');
        if (progressForm) {
            progressForm.addEventListener('submit', (e) => this.handleProgressSubmit(e));
        }

        // Set today's date as default
        const dateInput = document.getElementById('progress-date');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
    }

    async loadProgressReports() {
        try {
            const response = await fetch('/api/progress/reports');
            const data = await response.json();
            
            if (data.reports) {
                this.progressReports = data.reports;
                this.displayProgressReports(data.reports);
                this.updateProgressOverview(data.reports);
                this.calculateInsights(data.reports);
            }
        } catch (error) {
            console.error('Error loading progress reports:', error);
            this.showError('progress-reports', 'Error loading progress reports');
        }
    }

    async loadUserProfile() {
        try {
            const response = await fetch('/api/user/profile');
            const data = await response.json();
            
            if (data.profile) {
                this.updateBMI(data.profile);
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
        }
    }

    displayProgressReports(reports) {
        const container = document.getElementById('progress-reports');
        if (!container) return;

        if (reports.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <div class="text-gray-400 mb-4">No progress reports yet</div>
                    <button onclick="showProgressModal()" class="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg">
                        Add Your First Report
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = '';
        reports.slice(0, 10).forEach(report => {
            container.appendChild(this.createProgressElement(report));
        });
    }

    createProgressElement(report) {
        const div = document.createElement('div');
        div.className = 'bg-gray-700 p-6 rounded-lg';
        
        const date = new Date(report.report_date).toLocaleDateString();
        const bmi = report.weight && this.getUserHeight() ? 
            (report.weight / ((this.getUserHeight() / 100) ** 2)).toFixed(1) : 'N/A';

        div.innerHTML = `
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-lg font-bold text-green-400">${date}</h3>
                    <div class="text-sm text-gray-400 mt-1">Progress Report</div>
                </div>
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-1 rounded text-xs bg-blue-600">
                        BMI: ${bmi}
                    </span>
                    <button onclick="progressTracker.showProgressDetails(${report.id})" class="text-blue-400 hover:text-blue-300">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                    <span class="text-gray-400 text-sm">Weight</span>
                    <div class="font-bold text-lg">${report.weight || '--'} kg</div>
                </div>
                <div>
                    <span class="text-gray-400 text-sm">Body Fat</span>
                    <div class="font-bold text-lg">${report.body_fat_percentage || '--'}%</div>
                </div>
                <div>
                    <span class="text-gray-400 text-sm">Muscle Mass</span>
                    <div class="font-bold text-lg">${report.muscle_mass || '--'} kg</div>
                </div>
                <div>
                    <span class="text-gray-400 text-sm">BMI</span>
                    <div class="font-bold text-lg">${bmi}</div>
                </div>
            </div>
            
            ${report.progress_notes ? `
                <div class="mt-4 p-3 bg-gray-800 rounded-lg">
                    <div class="text-sm text-gray-400 mb-1">Notes:</div>
                    <div class="text-sm">${report.progress_notes}</div>
                </div>
            ` : ''}
            
            <div class="flex space-x-2 mt-4">
                <button onclick="progressTracker.editReport(${report.id})" class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm">
                    Edit
                </button>
                <button onclick="progressTracker.deleteReport(${report.id})" class="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm">
                    Delete
                </button>
            </div>
        `;
        
        return div;
    }

    updateProgressOverview(reports) {
        if (reports.length === 0) return;

        const latestReport = reports[0];
        
        document.getElementById('current-weight').textContent = latestReport.weight || '--';
        document.getElementById('current-bodyfat').textContent = latestReport.body_fat_percentage || '--';
        document.getElementById('current-muscle').textContent = latestReport.muscle_mass || '--';
        
        if (latestReport.weight && this.getUserHeight()) {
            const bmi = (latestReport.weight / ((this.getUserHeight() / 100) ** 2)).toFixed(1);
            document.getElementById('current-bmi').textContent = bmi;
            
            // Color code BMI
            const bmiElement = document.getElementById('current-bmi');
            if (bmi < 18.5) {
                bmiElement.className = 'text-3xl font-bold mt-2 text-blue-400';
            } else if (bmi < 25) {
                bmiElement.className = 'text-3xl font-bold mt-2 text-green-400';
            } else if (bmi < 30) {
                bmiElement.className = 'text-3xl font-bold mt-2 text-yellow-400';
            } else {
                bmiElement.className = 'text-3xl font-bold mt-2 text-red-400';
            }
        }
    }

    calculateInsights(reports) {
        if (reports.length < 2) return;

        const latest = reports[0];
        const previous = reports[1];
        
        // Weekly change
        const weeklyChange = latest.weight && previous.weight ? 
            (latest.weight - previous.weight).toFixed(1) : '--';
        document.getElementById('weekly-change').textContent = 
            weeklyChange === '--' ? '--' : `${weeklyChange} kg`;
        
        // Monthly trend
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        const monthReports = reports.filter(r => new Date(r.report_date) >= monthAgo);
        
        if (monthReports.length >= 2) {
            const monthStart = monthReports[monthReports.length - 1];
            const monthEnd = monthReports[0];
            const monthlyTrend = monthStart.weight && monthEnd.weight ? 
                (monthEnd.weight - monthStart.weight).toFixed(1) : '--';
            document.getElementById('monthly-trend').textContent = 
                monthlyTrend === '--' ? '--' : `${monthlyTrend} kg`;
        }
        
        // Goal progress
        this.updateGoalProgress();
    }

    async updateGoalProgress() {
        try {
            const response = await fetch('/api/fitness/goals');
            const data = await response.json();
            
            if (data.goals && data.goals.length > 0) {
                const activeGoals = data.goals.filter(g => g.is_active);
                if (activeGoals.length > 0) {
                    const avgProgress = activeGoals.reduce((sum, goal) => {
                        return sum + (goal.target_value > 0 ? (goal.current_value / goal.target_value * 100) : 0);
                    }, 0) / activeGoals.length;
                    
                    document.getElementById('goal-progress').textContent = `${avgProgress.toFixed(1)}%`;
                } else {
                    document.getElementById('goal-progress').textContent = 'No active goals';
                }
            }
        } catch (error) {
            console.error('Error loading goals for progress:', error);
        }
    }

    getUserHeight() {
        // This should be stored or fetched from user profile
        return 170; // Default height in cm
    }

    updateBMI(profile) {
        if (profile.height) {
            this.userHeight = profile.height;
        }
    }

    initializeCharts() {
        this.createWeightChart();
        this.createCompositionChart();
    }

    createWeightChart() {
        const container = document.getElementById('weight-chart');
        if (!container || this.progressReports.length < 2) return;

        // Simple weight trend visualization
        const weights = this.progressReports.slice(0, 10).reverse().map(r => r.weight).filter(w => w);
        const dates = this.progressReports.slice(0, 10).reverse().map(r => 
            new Date(r.report_date).toLocaleDateString()
        );

        container.innerHTML = `
            <div class="p-4">
                <div class="flex justify-between text-sm text-gray-400 mb-2">
                    <span>Weight Trend</span>
                    <span>${weights[0]}kg - ${weights[weights.length - 1]}kg</span>
                </div>
                <div class="space-y-2">
                    ${weights.map((weight, index) => `
                        <div class="flex items-center space-x-2">
                            <span class="text-xs text-gray-400 w-16">${dates[index]}</span>
                            <div class="flex-1 bg-gray-700 rounded-full h-2">
                                <div class="bg-blue-500 h-2 rounded-full" style="width: ${(weight / Math.max(...weights)) * 100}%"></div>
                            </div>
                            <span class="text-xs font-bold w-12 text-right">${weight}kg</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    createCompositionChart() {
        const container = document.getElementById('composition-chart');
        if (!container || this.progressReports.length === 0) return;

        const latest = this.progressReports[0];
        if (!latest.body_fat_percentage || !latest.muscle_mass) return;

        container.innerHTML = `
            <div class="p-4">
                <div class="text-center mb-4">
                    <div class="text-sm text-gray-400">Body Composition</div>
                    <div class="text-lg font-bold">Latest Report</div>
                </div>
                <div class="space-y-3">
                    <div>
                        <div class="flex justify-between text-sm mb-1">
                            <span>Body Fat</span>
                            <span class="font-bold">${latest.body_fat_percentage}%</span>
                        </div>
                        <div class="w-full bg-gray-700 rounded-full h-3">
                            <div class="bg-red-500 h-3 rounded-full" style="width: ${latest.body_fat_percentage}%"></div>
                        </div>
                    </div>
                    <div>
                        <div class="flex justify-between text-sm mb-1">
                            <span>Muscle Mass</span>
                            <span class="font-bold">${latest.muscle_mass}kg</span>
                        </div>
                        <div class="w-full bg-gray-700 rounded-full h-3">
                            <div class="bg-green-500 h-3 rounded-full" style="width: ${(latest.muscle_mass / 100) * 100}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    async handleProgressSubmit(e) {
        e.preventDefault();

        const dateEl = document.getElementById('progress-date');
        const weightEl = document.getElementById('progress-weight');
        const bodyfatEl = document.getElementById('progress-bodyfat');
        const muscleEl = document.getElementById('progress-muscle');
        const notesEl = document.getElementById('progress-notes');

        const progressData = {
            report_date: dateEl && dateEl.value ? dateEl.value : new Date().toISOString().split('T')[0],
            weight: weightEl && weightEl.value !== '' ? parseFloat(weightEl.value) : null,
            body_fat_percentage: bodyfatEl && bodyfatEl.value !== '' ? parseFloat(bodyfatEl.value) : null,
            muscle_mass: muscleEl && muscleEl.value !== '' ? parseFloat(muscleEl.value) : null,
            progress_notes: notesEl ? notesEl.value : null
        };
        
        try {
            const response = await fetch('/api/progress/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(progressData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Progress report saved successfully!', 'success');
                closeModal('progress-modal');
                this.loadProgressReports();
                e.target.reset();
                // Reset date to today
                document.getElementById('progress-date').value = new Date().toISOString().split('T')[0];
            } else {
                showNotification(result.message || 'Error saving progress', 'error');
            }
        } catch (error) {
            showNotification('Error saving progress', 'error');
        }
    }

    quickAddProgress() {
        const weight = document.getElementById('quick-weight').value;
        const bodyfat = document.getElementById('quick-bodyfat').value;
        const muscle = document.getElementById('quick-muscle').value;
        
        if (!weight && !bodyfat && !muscle) {
            showNotification('Please enter at least one measurement', 'error');
            return;
        }

        const progressData = {
            weight: weight ? parseFloat(weight) : null,
            body_fat_percentage: bodyfat ? parseFloat(bodyfat) : null,
            muscle_mass: muscle ? parseFloat(muscle) : null,
            progress_notes: 'Quick entry'
        };

        this.submitProgressData(progressData);
        
        // Clear quick entry fields
        document.getElementById('quick-weight').value = '';
        document.getElementById('quick-bodyfat').value = '';
        document.getElementById('quick-muscle').value = '';
    }

    async submitProgressData(progressData) {
        try {
            const response = await fetch('/api/progress/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(progressData)
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Progress added successfully!', 'success');
                this.loadProgressReports();
            } else {
                showNotification(result.message || 'Error adding progress', 'error');
            }
        } catch (error) {
            showNotification('Error adding progress', 'error');
        }
    }

    showProgressDetails(reportId) {
        const report = this.progressReports.find(r => r.id === reportId);
        if (!report) return;

        // Create a simple detail view (could be enhanced with a modal)
        alert(`Progress Report Details:\n\nDate: ${new Date(report.report_date).toLocaleDateString()}\nWeight: ${report.weight || 'N/A'} kg\nBody Fat: ${report.body_fat_percentage || 'N/A'}%\nMuscle Mass: ${report.muscle_mass || 'N/A'} kg\n\nNotes: ${report.progress_notes || 'No notes'}`);
    }

    editReport(reportId) {
        // For now, redirect to the same form with pre-filled data
        const report = this.progressReports.find(r => r.id === reportId);
        if (!report) return;

        showProgressModal();
        
        // Pre-fill the form
        document.getElementById('progress-date').value = new Date(report.report_date).toISOString().split('T')[0];
        document.getElementById('progress-weight').value = report.weight || '';
        document.getElementById('progress-bodyfat').value = report.body_fat_percentage || '';
        document.getElementById('progress-muscle').value = report.muscle_mass || '';
        document.getElementById('progress-notes').value = report.progress_notes || '';
    }

    async deleteReport(reportId) {
        if (!confirm('Are you sure you want to delete this progress report?')) return;
        
        try {
            const response = await fetch(`/api/progress/reports/${reportId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            if (result.success) {
                showNotification('Progress report deleted successfully', 'success');
                this.loadProgressReports();
            } else {
                showNotification(result.message || 'Error deleting report', 'error');
            }
        } catch (error) {
            showNotification('Error deleting report', 'error');
        }
    }

    exportProgressData() {
        if (this.progressReports.length === 0) {
            showNotification('No data to export', 'error');
            return;
        }

        // Create CSV content
        let csvContent = 'Date,Weight (kg),Body Fat (%),Muscle Mass (kg),BMI,Notes\n';
        
        this.progressReports.forEach(report => {
            const date = new Date(report.report_date).toLocaleDateString();
            const bmi = report.weight && this.getUserHeight() ? 
                (report.weight / ((this.getUserHeight() / 100) ** 2)).toFixed(1) : 'N/A';
            
            csvContent += `${date},${report.weight || 'N/A'},${report.body_fat_percentage || 'N/A'},${report.muscle_mass || 'N/A'},${bmi},"${report.progress_notes || ''}"\n`;
        });

        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `progress_data_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        
        showNotification('Progress data exported successfully', 'success');
    }

    refreshProgress() {
        this.loadProgressReports();
        this.loadUserProfile();
    }

    showError(containerId, message) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `<p class="text-red-400">${message}</p>`;
        }
    }
}

// Modal functions
function showProgressModal() {
    document.getElementById('progress-modal').classList.remove('hidden');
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

// Initialize progress tracker
let progressTracker;
document.addEventListener('DOMContentLoaded', () => {
    progressTracker = new ProgressTracker();
});

// Global wrappers used by inline onclick handlers in the template
function quickAddProgress() {
    if (progressTracker) {
        progressTracker.quickAddProgress();
    }
}

function exportProgressData() {
    if (progressTracker) {
        progressTracker.exportProgressData();
    }
}

function refreshProgress() {
    if (progressTracker) {
        progressTracker.refreshProgress();
    }
}
