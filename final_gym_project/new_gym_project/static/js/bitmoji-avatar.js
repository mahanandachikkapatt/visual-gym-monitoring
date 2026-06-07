// Bitmoji-style Avatar System
let avatarContainer;
let avatarSVG;

class BitmojiAvatar {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.stats = {
            fat: 50,
            muscle: 50,
            energy: 100,
            health: 100
        };
        this.init();
    }

    init() {
        if (!this.container) {
            console.error('Avatar container not found');
            return;
        }
        
        this.createAvatar();
        this.updateAvatar(this.stats);
    }

    createAvatar() {
        // Create SVG avatar
        avatarSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        avatarSVG.setAttribute('width', '100%');
        avatarSVG.setAttribute('height', '100%');
        avatarSVG.setAttribute('viewBox', '0 0 200 250');
        avatarSVG.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        avatarSVG.style.borderRadius = '20px';
        
        // Create avatar elements
        this.createHead();
        this.createBody();
        this.createArms();
        this.createLegs();
        this.createFace();
        
        this.container.innerHTML = '';
        this.container.appendChild(avatarSVG);
    }

    createHead() {
        // Head shape
        const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        head.setAttribute('cx', '100');
        head.setAttribute('cy', '60');
        head.setAttribute('rx', '35');
        head.setAttribute('ry', '40');
        head.setAttribute('fill', '#FDBCB4');
        head.setAttribute('stroke', '#333');
        head.setAttribute('stroke-width', '2');
        head.id = 'head';
        avatarSVG.appendChild(head);
        
        // Hair
        const hair = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        hair.setAttribute('d', 'M 65 40 Q 100 20, 135 40 Q 140 50, 135 60 L 65 60 Q 60 50, 65 40');
        hair.setAttribute('fill', '#8B4513');
        hair.setAttribute('stroke', '#333');
        hair.setAttribute('stroke-width', '2');
        hair.id = 'hair';
        avatarSVG.appendChild(hair);
    }

    createBody() {
        // Torso
        const torso = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        torso.setAttribute('x', '70');
        torso.setAttribute('y', '90');
        torso.setAttribute('width', '60');
        torso.setAttribute('height', '70');
        torso.setAttribute('rx', '10');
        torso.setAttribute('fill', '#4A90E2');
        torso.setAttribute('stroke', '#333');
        torso.setAttribute('stroke-width', '2');
        torso.id = 'torso';
        avatarSVG.appendChild(torso);
    }

    createArms() {
        // Left arm
        const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        leftArm.setAttribute('x', '50');
        leftArm.setAttribute('y', '100');
        leftArm.setAttribute('width', '20');
        leftArm.setAttribute('height', '50');
        leftArm.setAttribute('rx', '10');
        leftArm.setAttribute('fill', '#FDBCB4');
        leftArm.setAttribute('stroke', '#333');
        leftArm.setAttribute('stroke-width', '2');
        leftArm.setAttribute('transform', 'rotate(-10 60 125)');
        leftArm.id = 'leftArm';
        avatarSVG.appendChild(leftArm);
        
        // Right arm
        const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rightArm.setAttribute('x', '130');
        rightArm.setAttribute('y', '100');
        rightArm.setAttribute('width', '20');
        rightArm.setAttribute('height', '50');
        rightArm.setAttribute('rx', '10');
        rightArm.setAttribute('fill', '#FDBCB4');
        rightArm.setAttribute('stroke', '#333');
        rightArm.setAttribute('stroke-width', '2');
        rightArm.setAttribute('transform', 'rotate(10 140 125)');
        rightArm.id = 'rightArm';
        avatarSVG.appendChild(rightArm);
    }

    createLegs() {
        // Left leg
        const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        leftLeg.setAttribute('x', '75');
        leftLeg.setAttribute('y', '160');
        leftLeg.setAttribute('width', '20');
        leftLeg.setAttribute('height', '60');
        leftLeg.setAttribute('rx', '10');
        leftLeg.setAttribute('fill', '#333333');
        leftLeg.setAttribute('stroke', '#333');
        leftLeg.setAttribute('stroke-width', '2');
        leftLeg.id = 'leftLeg';
        avatarSVG.appendChild(leftLeg);
        
        // Right leg
        const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rightLeg.setAttribute('x', '105');
        rightLeg.setAttribute('y', '160');
        rightLeg.setAttribute('width', '20');
        rightLeg.setAttribute('height', '60');
        rightLeg.setAttribute('rx', '10');
        rightLeg.setAttribute('fill', '#333333');
        rightLeg.setAttribute('stroke', '#333');
        rightLeg.setAttribute('stroke-width', '2');
        rightLeg.id = 'rightLeg';
        avatarSVG.appendChild(rightLeg);
    }

    createFace() {
        // Eyes
        const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        leftEye.setAttribute('cx', '85');
        leftEye.setAttribute('cy', '55');
        leftEye.setAttribute('r', '5');
        leftEye.setAttribute('fill', '#333');
        leftEye.id = 'leftEye';
        avatarSVG.appendChild(leftEye);
        
        const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        rightEye.setAttribute('cx', '115');
        rightEye.setAttribute('cy', '55');
        rightEye.setAttribute('r', '5');
        rightEye.setAttribute('fill', '#333');
        rightEye.id = 'rightEye';
        avatarSVG.appendChild(rightEye);
        
        // Mouth
        const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        mouth.setAttribute('d', 'M 85 75 Q 100 85, 115 75');
        mouth.setAttribute('stroke', '#333');
        mouth.setAttribute('stroke-width', '3');
        mouth.setAttribute('fill', 'none');
        mouth.setAttribute('stroke-linecap', 'round');
        mouth.id = 'mouth';
        avatarSVG.appendChild(mouth);
        
        // Energy indicator (glow effect)
        const energyGlow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        energyGlow.setAttribute('cx', '100');
        energyGlow.setAttribute('cy', '60');
        energyGlow.setAttribute('r', '50');
        energyGlow.setAttribute('fill', 'none');
        energyGlow.setAttribute('stroke', '#FFD700');
        energyGlow.setAttribute('stroke-width', '3');
        energyGlow.setAttribute('opacity', '0.5');
        energyGlow.id = 'energyGlow';
        avatarSVG.appendChild(energyGlow);
    }

    updateAvatar(stats) {
        this.stats = stats;
        
        // Update body based on fat/muscle ratio
        const torso = document.getElementById('torso');
        const head = document.getElementById('head');
        const leftArm = document.getElementById('leftArm');
        const rightArm = document.getElementById('rightArm');
        const leftLeg = document.getElementById('leftLeg');
        const rightLeg = document.getElementById('rightLeg');
        const energyGlow = document.getElementById('energyGlow');
        const mouth = document.getElementById('mouth');
        
        if (torso) {
            // Adjust body width based on fat vs muscle
            const baseWidth = 60;
            const fatAdjustment = (stats.fat - 50) * 0.4; // More fat = wider
            const muscleAdjustment = (stats.muscle - 50) * 0.3; // More muscle = slightly wider
            const newWidth = baseWidth + fatAdjustment + muscleAdjustment;
            
            torso.setAttribute('width', Math.max(40, Math.min(80, newWidth)));
            
            // Change color based on health
            if (stats.health < 30) {
                torso.setAttribute('fill', '#E74C3C'); // Red - poor health
            } else if (stats.health < 60) {
                torso.setAttribute('fill', '#F39C12'); // Orange - moderate health
            } else {
                torso.setAttribute('fill', '#4A90E2'); // Blue - good health
            }
        }
        
        if (head) {
            // Adjust head size based on fat
            const baseRadius = 35;
            const fatAdjustment = (stats.fat - 50) * 0.2;
            const newRadius = baseRadius + fatAdjustment;
            head.setAttribute('rx', Math.max(30, Math.min(45, newRadius)));
        }
        
        if (leftArm && rightArm) {
            // Adjust arm size based on muscle
            const baseWidth = 20;
            const muscleAdjustment = (stats.muscle - 50) * 0.2;
            const newWidth = baseWidth + muscleAdjustment;
            
            leftArm.setAttribute('width', Math.max(15, Math.min(25, newWidth)));
            rightArm.setAttribute('width', Math.max(15, Math.min(25, newWidth)));
        }
        
        if (energyGlow) {
            // Energy glow effect
            const opacity = stats.energy / 100 * 0.8; // 0 to 0.8 opacity
            energyGlow.setAttribute('opacity', opacity);
            
            // Change glow color based on energy level
            if (stats.energy < 30) {
                energyGlow.setAttribute('stroke', '#E74C3C'); // Red - low energy
            } else if (stats.energy < 60) {
                energyGlow.setAttribute('stroke', '#F39C12'); // Orange - medium energy
            } else {
                energyGlow.setAttribute('stroke', '#FFD700'); // Gold - high energy
            }
        }
        
        if (mouth) {
            // Update mouth expression based on health
            if (stats.health < 30) {
                mouth.setAttribute('d', 'M 85 80 Q 100 70, 115 80'); // Frown
            } else if (stats.health < 60) {
                mouth.setAttribute('d', 'M 85 75 Q 100 80, 115 75'); // Neutral
            } else {
                mouth.setAttribute('d', 'M 85 75 Q 100 85, 115 75'); // Smile
            }
        }
        
        // Add muscle definition if high muscle
        if (stats.muscle > 70) {
            if (torso) {
                torso.setAttribute('fill', '#2E7CD6'); // Darker blue for muscular
            }
        }
        
        console.log('Bitmoji avatar updated with stats:', stats);
    }
}

// Initialize avatar when page loads
let bitmojiAvatar;

function initAvatar() {
    bitmojiAvatar = new BitmojiAvatar('avatar-canvas');
    console.log('Bitmoji avatar initialized');
}

function updateAvatar(stats) {
    if (bitmojiAvatar) {
        bitmojiAvatar.updateAvatar(stats);
    }
}

// Make updateAvatar globally available
window.updateAvatar = updateAvatar;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        initAvatar();
    }, 100);
});
