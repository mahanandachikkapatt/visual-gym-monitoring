// Enhanced Animations JavaScript
class AnimationController {
    constructor() {
        this.init();
    }

    init() {
        this.setupScrollAnimations();
        this.setupCounterAnimations();
        this.setupProgressAnimations();
        this.setupLoadingAnimations();
        this.setupNotificationAnimations();
    }

    setupScrollAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Trigger counter animations for visible elements
                    const counters = entry.target.querySelectorAll('.counter');
                    counters.forEach(counter => this.animateCounter(counter));
                    
                    // Trigger progress bar animations
                    const progressBars = entry.target.querySelectorAll('.progress-fill');
                    progressBars.forEach(bar => this.animateProgressBar(bar));
                }
            });
        }, observerOptions);

        // Observe all animate-on-scroll elements
        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });
    }

    setupCounterAnimations() {
        // Animate counters on page load
        document.querySelectorAll('.counter').forEach(counter => {
            if (this.isElementInViewport(counter)) {
                this.animateCounter(counter);
            }
        });
    }

    animateCounter(element) {
        const target = parseInt(element.textContent) || 0;
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += step;
            if (current < target) {
                element.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target;
            }
        };

        updateCounter();
    }

    setupProgressAnimations() {
        // Animate progress bars when they come into view
        document.querySelectorAll('.progress-bar').forEach(bar => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const fill = entry.target.querySelector('.progress-fill');
                        if (fill) {
                            const width = fill.style.getPropertyValue('--progress-width') || '0%';
                            fill.style.width = width;
                        }
                    }
                });
            }, { threshold: 0.5 });

            observer.observe(bar);
        });
    }

    animateProgressBar(element) {
        const width = element.style.getPropertyValue('--progress-width') || '0%';
        element.style.width = '0%';
        
        setTimeout(() => {
            element.style.width = width;
            element.style.transition = 'width 1.5s ease-out';
        }, 100);
    }

    setupLoadingAnimations() {
        // Show skeleton screens while loading
        this.showSkeletonLoading();
    }

    showSkeletonLoading() {
        const containers = document.querySelectorAll('[data-loading="true"]');
        containers.forEach(container => {
            const skeleton = this.createSkeleton(container);
            container.appendChild(skeleton);
            
            // Remove skeleton after 2 seconds (simulating load)
            setTimeout(() => {
                skeleton.remove();
                container.removeAttribute('data-loading');
            }, 2000);
        });
    }

    createSkeleton(container) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-container';
        
        // Create skeleton elements based on container content
        const originalContent = container.innerHTML;
        const lines = originalContent.match(/<[^>]*>/g) || [];
        
        lines.forEach((tag, index) => {
            const skeletonLine = document.createElement('div');
            skeletonLine.className = 'skeleton skeleton-text';
            skeletonLine.style.animationDelay = `${index * 0.1}s`;
            skeleton.appendChild(skeletonLine);
        });
        
        return skeleton;
    }

    setupNotificationAnimations() {
        // Enhanced notification system
        this.originalShowNotification = window.showNotification;
        window.showNotification = (message, type = 'info') => {
            this.showEnhancedNotification(message, type);
        };
    }

    showEnhancedNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icon = this.getNotificationIcon(type);
        const bgColor = this.getNotificationColor(type);
        
        notification.innerHTML = `
            <div class="flex items-center space-x-3 p-4 rounded-lg shadow-lg ${bgColor}">
                <div class="flex-shrink-0">
                    ${icon}
                </div>
                <div class="flex-1">
                    <p class="text-white font-medium">${message}</p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" class="flex-shrink-0 text-white hover:text-gray-200">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('removing');
            setTimeout(() => notification.remove(), 500);
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            'success': '<svg class="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            'error': '<svg class="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            'warning': '<svg class="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z"></path></svg>',
            'info': '<svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
        };
        return icons[type] || icons['info'];
    }

    getNotificationColor(type) {
        const colors = {
            'success': 'bg-green-600',
            'error': 'bg-red-600',
            'warning': 'bg-yellow-600',
            'info': 'bg-blue-600'
        };
        return colors[type] || colors['info'];
    }

    isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    // Enhanced chart animations
    animateChart(element, data) {
        const ctx = element.getContext('2d');
        const maxValue = Math.max(...data);
        
        data.forEach((value, index) => {
            setTimeout(() => {
                const height = (value / maxValue) * 100;
                const bar = document.createElement('div');
                bar.className = 'chart-bar';
                bar.style.height = '0%';
                bar.style.setProperty('--progress-width', `${height}%`);
                
                element.appendChild(bar);
                
                setTimeout(() => {
                    bar.style.height = `${height}%`;
                }, 50);
            }, index * 100);
        });
    }

    // Parallax effect
    setupParallax() {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallaxElements = document.querySelectorAll('.parallax');
            
            parallaxElements.forEach(element => {
                const speed = element.dataset.speed || 0.5;
                const yPos = -(scrolled * speed);
                element.style.transform = `translateY(${yPos}px)`;
            });
        });
    }

    // Smooth scroll for anchor links
    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Form validation animations
    setupFormValidation() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                const inputs = form.querySelectorAll('input, textarea, select');
                let isValid = true;
                
                inputs.forEach(input => {
                    if (!input.checkValidity()) {
                        this.showFieldError(input);
                        isValid = false;
                    } else {
                        this.clearFieldError(input);
                    }
                });
                
                if (!isValid) {
                    e.preventDefault();
                }
            });
        });
    }

    showFieldError(input) {
        input.classList.add('error-shake', 'border-red-500');
        input.classList.remove('border-gray-600');
        
        setTimeout(() => {
            input.classList.remove('error-shake');
        }, 500);
    }

    clearFieldError(input) {
        input.classList.remove('error-shake', 'border-red-500');
        input.classList.add('border-gray-600');
    }

    // Loading spinner for async operations
    showLoadingSpinner(element) {
        const spinner = document.createElement('div');
        spinner.className = 'loading-spinner';
        spinner.innerHTML = `
            <div class="loading-large"></div>
            <p class="text-gray-400 mt-2">Loading...</p>
        `;
        
        element.appendChild(spinner);
        return spinner;
    }

    hideLoadingSpinner(spinner) {
        if (spinner) {
            spinner.remove();
        }
    }

    // Page transition effects
    setupPageTransitions() {
        // Add fade-in effect to main content
        const mainContent = document.querySelector('main') || document.querySelector('[role="main"]');
        if (mainContent) {
            mainContent.classList.add('fade-in');
        }
    }

    // Initialize everything
    initializeAll() {
        this.setupScrollAnimations();
        this.setupCounterAnimations();
        this.setupProgressAnimations();
        this.setupLoadingAnimations();
        this.setupNotificationAnimations();
        this.setupParallax();
        this.setupSmoothScroll();
        this.setupFormValidation();
        this.setupPageTransitions();
    }
}

// Initialize animations when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.animationController = new AnimationController();
    window.animationController.initializeAll();
});

// Re-initialize animations on page changes (for SPA-like behavior)
window.addEventListener('popstate', () => {
    if (window.animationController) {
        window.animationController.initializeAll();
    }
});

// Export for use in other scripts
window.AnimationController = AnimationController;
