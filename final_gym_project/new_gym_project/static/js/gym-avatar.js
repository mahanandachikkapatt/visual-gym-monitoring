// Gym-focused Muscular Avatar System
let avatarContainer;
let avatarSVG;

class GymAvatar {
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
        // Create SVG avatar with gym theme
        avatarSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        avatarSVG.setAttribute('width', '100%');
        avatarSVG.setAttribute('height', '100%');
        avatarSVG.setAttribute('viewBox', '0 0 200 280');
        avatarSVG.style.background = 'linear-gradient(135deg, #0b1220 0%, #1f2a44 45%, #111827 100%)';
        avatarSVG.style.borderRadius = '20px';
        
        // Create muscular avatar elements
        this.createBackground();
        this.createHead();
        this.createTorso();
        this.createArms();
        this.createLegs();
        this.createFace();
        this.createGymGear();
        
        this.container.innerHTML = '';
        this.container.appendChild(avatarSVG);
    }

    createBackground() {
        // Gym background elements (cleaner / more cartoon)
        const floor = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        floor.setAttribute('x', '0');
        floor.setAttribute('y', '215');
        floor.setAttribute('width', '200');
        floor.setAttribute('height', '65');
        floor.setAttribute('fill', '#0b1020');
        floor.setAttribute('opacity', '0.55');
        avatarSVG.appendChild(floor);

        const neon = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        neon.setAttribute('x', '18');
        neon.setAttribute('y', '18');
        neon.setAttribute('width', '164');
        neon.setAttribute('height', '8');
        neon.setAttribute('rx', '4');
        neon.setAttribute('fill', '#22c55e');
        neon.setAttribute('opacity', '0.25');
        avatarSVG.appendChild(neon);

        // Simple dumbbell silhouette
        const bar = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bar.setAttribute('x', '35');
        bar.setAttribute('y', '232');
        bar.setAttribute('width', '130');
        bar.setAttribute('height', '6');
        bar.setAttribute('rx', '3');
        bar.setAttribute('fill', '#111827');
        bar.setAttribute('opacity', '0.55');
        avatarSVG.appendChild(bar);

        for (let i = 0; i < 2; i++) {
            const plateOuter = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            plateOuter.setAttribute('x', i === 0 ? '20' : '160');
            plateOuter.setAttribute('y', '224');
            plateOuter.setAttribute('width', '18');
            plateOuter.setAttribute('height', '22');
            plateOuter.setAttribute('rx', '6');
            plateOuter.setAttribute('fill', '#111827');
            plateOuter.setAttribute('opacity', '0.55');
            avatarSVG.appendChild(plateOuter);
        }
    }

    createHead() {
        // Bitmoji-like rounded head
        const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        head.setAttribute('cx', '100');
        head.setAttribute('cy', '60');
        head.setAttribute('rx', '34');
        head.setAttribute('ry', '36');
        head.setAttribute('fill', '#F8C9B6');
        head.setAttribute('stroke', '#0b1020');
        head.setAttribute('stroke-width', '2');
        head.id = 'head';
        avatarSVG.appendChild(head);

        // Hair cap
        const hair = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        hair.setAttribute('d', 'M 68 56 Q 72 28, 100 28 Q 128 28, 132 56 Q 118 44, 100 44 Q 82 44, 68 56 Z');
        hair.setAttribute('fill', '#111827');
        hair.setAttribute('stroke', '#0b1020');
        hair.setAttribute('stroke-width', '1');
        hair.id = 'hair';
        avatarSVG.appendChild(hair);

        // Ears
        const leftEar = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        leftEar.setAttribute('cx', '64');
        leftEar.setAttribute('cy', '64');
        leftEar.setAttribute('rx', '6');
        leftEar.setAttribute('ry', '10');
        leftEar.setAttribute('fill', '#F8C9B6');
        leftEar.setAttribute('stroke', '#0b1020');
        leftEar.setAttribute('stroke-width', '1');
        avatarSVG.appendChild(leftEar);

        const rightEar = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        rightEar.setAttribute('cx', '136');
        rightEar.setAttribute('cy', '64');
        rightEar.setAttribute('rx', '6');
        rightEar.setAttribute('ry', '10');
        rightEar.setAttribute('fill', '#F8C9B6');
        rightEar.setAttribute('stroke', '#0b1020');
        rightEar.setAttribute('stroke-width', '1');
        avatarSVG.appendChild(rightEar);
    }

    createTorso() {
        // Hoodie-like torso (still morphable by fat)
        const torso = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        torso.setAttribute('d', 'M 76 96 Q 100 84, 124 96 Q 140 114, 136 154 Q 126 178, 100 178 Q 74 178, 64 154 Q 60 114, 76 96 Z');
        torso.setAttribute('fill', '#2563eb');
        torso.setAttribute('stroke', '#0b1020');
        torso.setAttribute('stroke-width', '2');
        torso.id = 'torso';
        avatarSVG.appendChild(torso);

        // Hoodie strings (decor)
        const laceLeft = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        laceLeft.setAttribute('d', 'M 92 112 L 86 132');
        laceLeft.setAttribute('stroke', '#e5e7eb');
        laceLeft.setAttribute('stroke-width', '2');
        laceLeft.setAttribute('stroke-linecap', 'round');
        avatarSVG.appendChild(laceLeft);

        const laceRight = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        laceRight.setAttribute('d', 'M 108 112 L 114 132');
        laceRight.setAttribute('stroke', '#e5e7eb');
        laceRight.setAttribute('stroke-width', '2');
        laceRight.setAttribute('stroke-linecap', 'round');
        avatarSVG.appendChild(laceRight);
        
        // Chest muscles (used by updateAvatar for muscle scaling)
        const leftPec = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        leftPec.setAttribute('cx', '90');
        leftPec.setAttribute('cy', '122');
        leftPec.setAttribute('rx', '12');
        leftPec.setAttribute('ry', '15');
        leftPec.setAttribute('fill', 'rgba(15, 23, 42, 0.20)');
        leftPec.setAttribute('stroke', 'rgba(15, 23, 42, 0.35)');
        leftPec.setAttribute('stroke-width', '1');
        leftPec.id = 'leftPec';
        avatarSVG.appendChild(leftPec);
        
        const rightPec = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        rightPec.setAttribute('cx', '110');
        rightPec.setAttribute('cy', '122');
        rightPec.setAttribute('rx', '12');
        rightPec.setAttribute('ry', '15');
        rightPec.setAttribute('fill', 'rgba(15, 23, 42, 0.20)');
        rightPec.setAttribute('stroke', 'rgba(15, 23, 42, 0.35)');
        rightPec.setAttribute('stroke-width', '1');
        rightPec.id = 'rightPec';
        avatarSVG.appendChild(rightPec);
        
        // Abs (keep ids for compatibility)
        for (let i = 0; i < 6; i++) {
            const ab = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
            ab.setAttribute('cx', 100);
            ab.setAttribute('cy', 140 + i * 7);
            ab.setAttribute('rx', '8');
            ab.setAttribute('ry', '4');
            ab.setAttribute('fill', 'rgba(15, 23, 42, 0.18)');
            ab.setAttribute('stroke', 'rgba(15, 23, 42, 0.25)');
            ab.setAttribute('stroke-width', '0.5');
            ab.id = `ab${i}`;
            avatarSVG.appendChild(ab);
        }
    }

    createArms() {
        // Muscular arms
        const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        leftArm.setAttribute('d', 'M 76 112 Q 52 120, 46 144 Q 44 164, 58 170 Q 64 166, 62 150 Q 64 128, 82 120');
        leftArm.setAttribute('fill', '#F8C9B6');
        leftArm.setAttribute('stroke', '#0b1020');
        leftArm.setAttribute('stroke-width', '2');
        leftArm.id = 'leftArm';
        avatarSVG.appendChild(leftArm);
        
        const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        rightArm.setAttribute('d', 'M 124 112 Q 148 120, 154 144 Q 156 164, 142 170 Q 136 166, 138 150 Q 136 128, 118 120');
        rightArm.setAttribute('fill', '#F8C9B6');
        rightArm.setAttribute('stroke', '#0b1020');
        rightArm.setAttribute('stroke-width', '2');
        rightArm.id = 'rightArm';
        avatarSVG.appendChild(rightArm);
        
        // Biceps
        const leftBicep = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        leftBicep.setAttribute('cx', '64');
        leftBicep.setAttribute('cy', '130');
        leftBicep.setAttribute('rx', '12');
        leftBicep.setAttribute('ry', '18');
        leftBicep.setAttribute('fill', '#F8C9B6');
        leftBicep.setAttribute('stroke', '#0b1020');
        leftBicep.setAttribute('stroke-width', '1');
        leftBicep.id = 'leftBicep';
        avatarSVG.appendChild(leftBicep);
        
        const rightBicep = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        rightBicep.setAttribute('cx', '136');
        rightBicep.setAttribute('cy', '130');
        rightBicep.setAttribute('rx', '12');
        rightBicep.setAttribute('ry', '18');
        rightBicep.setAttribute('fill', '#F8C9B6');
        rightBicep.setAttribute('stroke', '#0b1020');
        rightBicep.setAttribute('stroke-width', '1');
        rightBicep.id = 'rightBicep';
        avatarSVG.appendChild(rightBicep);
        
        // Forearms
        const leftForearm = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        leftForearm.setAttribute('cx', '52');
        leftForearm.setAttribute('cy', '145');
        leftForearm.setAttribute('rx', '8');
        leftForearm.setAttribute('ry', '15');
        leftForearm.setAttribute('fill', '#F8C9B6');
        leftForearm.setAttribute('stroke', '#0b1020');
        leftForearm.setAttribute('stroke-width', '1');
        leftForearm.id = 'leftForearm';
        avatarSVG.appendChild(leftForearm);
        
        const rightForearm = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        rightForearm.setAttribute('cx', '148');
        rightForearm.setAttribute('cy', '145');
        rightForearm.setAttribute('rx', '8');
        rightForearm.setAttribute('ry', '15');
        rightForearm.setAttribute('fill', '#F8C9B6');
        rightForearm.setAttribute('stroke', '#0b1020');
        rightForearm.setAttribute('stroke-width', '1');
        rightForearm.id = 'rightForearm';
        avatarSVG.appendChild(rightForearm);
    }

    createLegs() {
        // Muscular legs
        const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        leftLeg.setAttribute('d', 'M 86 178 L 82 210 L 82 244 L 96 244 L 96 210 L 94 178');
        leftLeg.setAttribute('fill', '#2c3e50');
        leftLeg.setAttribute('stroke', '#0b1020');
        leftLeg.setAttribute('stroke-width', '2');
        leftLeg.id = 'leftLeg';
        avatarSVG.appendChild(leftLeg);
        
        const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        rightLeg.setAttribute('d', 'M 114 178 L 118 210 L 118 244 L 104 244 L 104 210 L 106 178');
        rightLeg.setAttribute('fill', '#2c3e50');
        rightLeg.setAttribute('stroke', '#0b1020');
        rightLeg.setAttribute('stroke-width', '2');
        rightLeg.id = 'rightLeg';
        avatarSVG.appendChild(rightLeg);
        
        // Quadriceps
        const leftQuad = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        leftQuad.setAttribute('cx', '87');
        leftQuad.setAttribute('cy', '198');
        leftQuad.setAttribute('rx', '12');
        leftQuad.setAttribute('ry', '20');
        leftQuad.setAttribute('fill', '#34495e');
        leftQuad.setAttribute('stroke', '#0b1020');
        leftQuad.setAttribute('stroke-width', '1');
        leftQuad.id = 'leftQuad';
        avatarSVG.appendChild(leftQuad);
        
        const rightQuad = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        rightQuad.setAttribute('cx', '113');
        rightQuad.setAttribute('cy', '198');
        rightQuad.setAttribute('rx', '12');
        rightQuad.setAttribute('ry', '20');
        rightQuad.setAttribute('fill', '#34495e');
        rightQuad.setAttribute('stroke', '#0b1020');
        rightQuad.setAttribute('stroke-width', '1');
        rightQuad.id = 'rightQuad';
        avatarSVG.appendChild(rightQuad);

        // Shoes
        const leftShoe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        leftShoe.setAttribute('d', 'M 78 244 Q 86 254, 102 252 Q 98 262, 78 258 Z');
        leftShoe.setAttribute('fill', '#111827');
        leftShoe.setAttribute('opacity', '0.9');
        avatarSVG.appendChild(leftShoe);

        const rightShoe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        rightShoe.setAttribute('d', 'M 122 244 Q 114 254, 98 252 Q 102 262, 122 258 Z');
        rightShoe.setAttribute('fill', '#111827');
        rightShoe.setAttribute('opacity', '0.9');
        avatarSVG.appendChild(rightShoe);
    }

    createFace() {
        // Intense eyes
        const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        leftEye.setAttribute('cx', '88');
        leftEye.setAttribute('cy', '62');
        leftEye.setAttribute('rx', '6');
        leftEye.setAttribute('ry', '7');
        leftEye.setAttribute('fill', '#0b1020');
        leftEye.id = 'leftEye';
        avatarSVG.appendChild(leftEye);
        
        const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        rightEye.setAttribute('cx', '112');
        rightEye.setAttribute('cy', '62');
        rightEye.setAttribute('rx', '6');
        rightEye.setAttribute('ry', '7');
        rightEye.setAttribute('fill', '#0b1020');
        rightEye.id = 'rightEye';
        avatarSVG.appendChild(rightEye);

        // Eye highlights
        const leftSpark = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        leftSpark.setAttribute('cx', '90');
        leftSpark.setAttribute('cy', '60');
        leftSpark.setAttribute('r', '2');
        leftSpark.setAttribute('fill', '#e5e7eb');
        leftSpark.setAttribute('opacity', '0.9');
        avatarSVG.appendChild(leftSpark);

        const rightSpark = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        rightSpark.setAttribute('cx', '114');
        rightSpark.setAttribute('cy', '60');
        rightSpark.setAttribute('r', '2');
        rightSpark.setAttribute('fill', '#e5e7eb');
        rightSpark.setAttribute('opacity', '0.9');
        avatarSVG.appendChild(rightSpark);
        
        // Eyebrows (angry/focused)
        const leftEyebrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        leftEyebrow.setAttribute('d', 'M 80 54 Q 88 50, 96 54');
        leftEyebrow.setAttribute('stroke', '#111827');
        leftEyebrow.setAttribute('stroke-width', '3');
        leftEyebrow.setAttribute('stroke-linecap', 'round');
        leftEyebrow.id = 'leftEyebrow';
        avatarSVG.appendChild(leftEyebrow);
        
        const rightEyebrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        rightEyebrow.setAttribute('d', 'M 104 54 Q 112 50, 120 54');
        rightEyebrow.setAttribute('stroke', '#111827');
        rightEyebrow.setAttribute('stroke-width', '3');
        rightEyebrow.setAttribute('stroke-linecap', 'round');
        rightEyebrow.id = 'rightEyebrow';
        avatarSVG.appendChild(rightEyebrow);
        
        // Determined mouth
        const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        mouth.setAttribute('d', 'M 88 78 Q 100 88, 112 78');
        mouth.setAttribute('stroke', '#0b1020');
        mouth.setAttribute('stroke-width', '2');
        mouth.setAttribute('fill', 'none');
        mouth.setAttribute('stroke-linecap', 'round');
        mouth.id = 'mouth';
        avatarSVG.appendChild(mouth);
        
        // Nose
        const nose = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        nose.setAttribute('d', 'M 100 66 Q 96 72, 100 74 Q 104 72, 100 66');
        nose.setAttribute('fill', 'rgba(15, 23, 42, 0.15)');
        nose.setAttribute('stroke', 'rgba(15, 23, 42, 0.20)');
        nose.setAttribute('stroke-width', '1');
        avatarSVG.appendChild(nose);
    }

    createGymGear() {
        // Sweatband
        const sweatband = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        sweatband.setAttribute('x', '72');
        sweatband.setAttribute('y', '46');
        sweatband.setAttribute('width', '56');
        sweatband.setAttribute('height', '10');
        sweatband.setAttribute('rx', '5');
        sweatband.setAttribute('fill', '#f97316');
        sweatband.setAttribute('stroke', '#0b1020');
        sweatband.setAttribute('stroke-width', '1');
        sweatband.id = 'sweatband';
        avatarSVG.appendChild(sweatband);
        
        // Energy aura
        const energyAura = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        energyAura.setAttribute('cx', '100');
        energyAura.setAttribute('cy', '142');
        energyAura.setAttribute('rx', '80');
        energyAura.setAttribute('ry', '100');
        energyAura.setAttribute('fill', 'none');
        energyAura.setAttribute('stroke', '#f39c12');
        energyAura.setAttribute('stroke-width', '3');
        energyAura.setAttribute('opacity', '0.6');
        energyAura.id = 'energyAura';
        avatarSVG.appendChild(energyAura);
    }

    updateAvatar(stats) {
        console.log('Gym Avatar update called with stats:', stats);
        this.stats = stats;
        
        // Update muscle definition
        const leftBicep = document.getElementById('leftBicep');
        const rightBicep = document.getElementById('rightBicep');
        const leftPec = document.getElementById('leftPec');
        const rightPec = document.getElementById('rightPec');
        const leftQuad = document.getElementById('leftQuad');
        const rightQuad = document.getElementById('rightQuad');
        const torso = document.getElementById('torso');
        const energyAura = document.getElementById('energyAura');
        const mouth = document.getElementById('mouth');
        const head = document.getElementById('head');
        const leftForearm = document.getElementById('leftForearm');
        const rightForearm = document.getElementById('rightForearm');
        
        console.log('Avatar elements found:', {
            leftBicep: !!leftBicep,
            rightBicep: !!rightBicep,
            leftPec: !!leftPec,
            rightPec: !!rightPec,
            leftQuad: !!leftQuad,
            rightQuad: !!rightQuad,
            torso: !!torso,
            energyAura: !!energyAura,
            mouth: !!mouth
        });
        
        // Muscle size adjustments - extremely dramatic scaling
        const muscleScale = 0.3 + (stats.muscle / 100) * 1.7; // 0.3 to 2.0 scale
        
        if (leftBicep && rightBicep) {
            const bicepSize = 18 * muscleScale;
            leftBicep.setAttribute('ry', bicepSize);
            rightBicep.setAttribute('ry', bicepSize);
            console.log('Bicep size updated to:', bicepSize);
            
            // Add veins if high muscle
            if (stats.muscle > 50) {
                this.addVeins(leftBicep, 'leftBicepVein');
                this.addVeins(rightBicep, 'rightBicepVein');
            }
        }
        
        if (leftPec && rightPec) {
            const pecSize = 15 * muscleScale;
            leftPec.setAttribute('ry', pecSize);
            rightPec.setAttribute('ry', pecSize);
            console.log('Pec size updated to:', pecSize);
        }
        
        if (leftQuad && rightQuad) {
            const quadSize = 20 * muscleScale;
            leftQuad.setAttribute('ry', quadSize);
            rightQuad.setAttribute('ry', quadSize);
            console.log('Quad size updated to:', quadSize);
        }
        
        // Forearm size also scales with muscle
        if (leftForearm && rightForearm) {
            const forearmSize = 15 * muscleScale;
            leftForearm.setAttribute('ry', forearmSize);
            rightForearm.setAttribute('ry', forearmSize);
            console.log('Forearm size updated to:', forearmSize);
        }
        
        // Fat adjustments - extremely dramatic scaling
        const fatScale = 0.5 + (stats.fat / 100) * 1.0; // 0.5 to 1.5 scale

        if (torso) {
            const halfWidth = 26 * fatScale;
            const topY = 96;
            const waistY = 154;
            const bottomY = 178;
            const topInset = 6;
            const waistInset = 2;
            const torsoPath = `M ${100 - (halfWidth - topInset)} ${topY} Q 100 ${topY - 12}, ${100 + (halfWidth - topInset)} ${topY} Q ${100 + halfWidth + 10} ${topY + 18}, ${100 + (halfWidth - waistInset)} ${waistY} Q ${100 + (halfWidth - 6)} ${bottomY}, 100 ${bottomY} Q ${100 - (halfWidth - 6)} ${bottomY}, ${100 - (halfWidth - waistInset)} ${waistY} Q ${100 - halfWidth - 10} ${topY + 18}, ${100 - (halfWidth - topInset)} ${topY} Z`;
            torso.setAttribute('d', torsoPath);
            console.log('Torso halfWidth updated to:', halfWidth);
            
            // Change torso color based on fat level
            if (stats.fat > 70) {
                torso.setAttribute('fill', '#f5e6d3'); // Very pale when high fat
            } else if (stats.fat < 30) {
                torso.setAttribute('fill', '#c49a6c'); // Very tan when low fat
            } else {
                torso.setAttribute('fill', '#e0c9a6'); // Normal
            }
        }
        
        // Energy aura - extremely visible with size changes
        if (energyAura) {
            const opacity = 0.2 + (stats.energy / 100) * 0.8; // 0.2 to 1.0
            const auraSize = 60 + (stats.energy / 100) * 40; // 60 to 100 radius
            energyAura.setAttribute('opacity', opacity);
            energyAura.setAttribute('rx', auraSize);
            energyAura.setAttribute('ry', auraSize + 20);
            console.log('Energy aura size:', auraSize, 'opacity:', opacity);
            
            if (stats.energy < 30) {
                energyAura.setAttribute('stroke', '#e74c3c');
                energyAura.setAttribute('stroke-width', '8');
            } else if (stats.energy < 60) {
                energyAura.setAttribute('stroke', '#f39c12');
                energyAura.setAttribute('stroke-width', '6');
            } else {
                energyAura.setAttribute('stroke', '#27ae60');
                energyAura.setAttribute('stroke-width', '4');
            }
        }
        
        // Facial expression based on health
        if (mouth) {
            if (stats.health < 30) {
                mouth.setAttribute('d', 'M 90 82 Q 100 74, 110 82'); // Tired/frowning
                mouth.setAttribute('stroke', '#e74c3c');
            } else if (stats.health < 60) {
                mouth.setAttribute('d', 'M 90 80 Q 100 82, 110 80'); // Neutral
                mouth.setAttribute('stroke', '#0b1020');
            } else {
                mouth.setAttribute('d', 'M 88 78 Q 100 90, 112 78'); // Confident/smile
                mouth.setAttribute('stroke', '#27ae60');
            }
        }
        
        // Head size based on overall fitness (health + muscle - fat)
        if (head) {
            const fitnessScore = (stats.health + stats.muscle - stats.fat) / 2;
            const headScale = 0.8 + (fitnessScore / 100) * 0.4; // 0.8 to 1.2
            const headSize = 35 * headScale;
            head.setAttribute('ry', headSize);
            console.log('Head size updated to:', headSize, 'fitness score:', fitnessScore);
        }
        
        // Color changes based on stats
        if (stats.muscle > 80) {
            // More vascular look
            if (leftBicep) leftBicep.setAttribute('fill', '#F8B88B');
            if (rightBicep) rightBicep.setAttribute('fill', '#F8B88B');
        }
        
        console.log('Gym avatar updated with stats:', stats);
    }

    addVeins(muscleElement, veinId) {
        // Remove existing veins
        const existingVein = document.getElementById(veinId);
        if (existingVein) existingVein.remove();
        
        // Add vein lines
        const vein = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const bbox = muscleElement.getBBox();
        vein.setAttribute('d', `M ${bbox.x + 2} ${bbox.y + bbox.height/3} Q ${bbox.x + bbox.width/2} ${bbox.y + bbox.height/2}, ${bbox.x + bbox.width - 2} ${bbox.y + bbox.height*2/3}`);
        vein.setAttribute('stroke', '#8B4513');
        vein.setAttribute('stroke-width', '1');
        vein.setAttribute('fill', 'none');
        vein.setAttribute('opacity', '0.6');
        vein.id = veinId;
        avatarSVG.appendChild(vein);
    }
}

// Initialize avatar when page loads
let gymAvatar;

function initAvatar() {
    gymAvatar = new GymAvatar('avatar-canvas');
    console.log('Gym avatar initialized');
}

function updateAvatar(stats) {
    if (gymAvatar) {
        gymAvatar.updateAvatar(stats);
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
