// Realistic Avatar System using Ready Player Me API
let scene, camera, renderer, avatar;
let bodyParts = {};
let avatarLoaded = false;

function initAvatar() {
    const container = document.getElementById('avatar-canvas');
    console.log('Avatar container:', container);
    if (!container) {
        console.log('Avatar container not found');
        return;
    }
    
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    
    // Camera setup
    let width = container.clientWidth || 400;
    let height = container.clientHeight || 400;
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 1.6, 2);
    
    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    console.log('Renderer created, size:', width, height);
    container.appendChild(renderer.domElement);
    console.log('Renderer appended to container');
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
    
    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
    directionalLight2.position.set(-5, 3, -5);
    scene.add(directionalLight2);
    
    // Load realistic avatar
    loadRealisticAvatar();
    
    // Start animation loop
    animate();
    console.log('Animation loop started');
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize);
}

function loadRealisticAvatar() {
    // Use a free Ready Player Me avatar URL
    const avatarUrl = 'https://models.readyplayer.me/632c8283e9a9b6e76a0c3f1a.glb';
    
    // Load GLTF loader - check if available
    let loader;
    try {
        if (typeof THREE !== 'undefined' && THREE.GLTFLoader) {
            loader = new THREE.GLTFLoader();
            console.log('GLTFLoader initialized successfully');
        } else {
            console.log('GLTFLoader not available, creating fallback');
            createFallbackAvatar();
            return;
        }
    } catch (error) {
        console.error('Error initializing GLTFLoader:', error);
        createFallbackAvatar();
        return;
    }
    
    // Check if loader has load method
    if (typeof loader.load !== 'function') {
        console.log('GLTFLoader load method not available, creating fallback');
        createFallbackAvatar();
        return;
    }
    
    loader.load(
        avatarUrl,
        function(gltf) {
            avatar = gltf.scene;
            
            // Position and scale the avatar
            avatar.position.set(0, 0, 0);
            avatar.scale.set(0.8, 0.8, 0.8);
            
            // Store body parts for modification
            storeBodyParts();
            
            scene.add(avatar);
            avatarLoaded = true;
            console.log('Realistic avatar loaded successfully');
            
            // Apply initial stats
            updateAvatar({
                fat: 50,
                muscle: 50,
                energy: 100,
                health: 100
            });
        },
        function(progress) {
            console.log('Loading progress:', (progress.loaded / progress.total * 100) + '%');
        },
        function(error) {
            console.error('Error loading avatar:', error);
            // Fallback to simple avatar if API fails
            createFallbackAvatar();
        }
    );
}

function storeBodyParts() {
    // Find and store body parts for modification
    avatar.traverse(function(child) {
        if (child.isMesh) {
            // Store common body part names
            if (child.name.toLowerCase().includes('body') || 
                child.name.toLowerCase().includes('torso')) {
                bodyParts.torso = child;
            }
            if (child.name.toLowerCase().includes('head')) {
                bodyParts.head = child;
            }
            if (child.name.toLowerCase().includes('arm')) {
                if (!bodyParts.leftArm && child.name.toLowerCase().includes('left')) {
                    bodyParts.leftArm = child;
                } else if (!bodyParts.rightArm && child.name.toLowerCase().includes('right')) {
                    bodyParts.rightArm = child;
                }
            }
            if (child.name.toLowerCase().includes('leg')) {
                if (!bodyParts.leftLeg && child.name.toLowerCase().includes('left')) {
                    bodyParts.leftLeg = child;
                } else if (!bodyParts.rightLeg && child.name.toLowerCase().includes('right')) {
                    bodyParts.rightLeg = child;
                }
            }
        }
    });
}

function createFallbackAvatar() {
    // Create a simple but more realistic fallback avatar
    avatar = new THREE.Group();
    
    const skinColor = 0xffdbac;
    const skinMaterial = new THREE.MeshPhongMaterial({ color: skinColor });
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.3, 32, 32);
    const head = new THREE.Mesh(headGeometry, skinMaterial);
    head.position.y = 1.6;
    avatar.add(head);
    bodyParts.head = head;
    
    // Body
    const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.8, 16);
    const body = new THREE.Mesh(bodyGeometry, skinMaterial);
    body.position.y = 0.8;
    avatar.add(body);
    bodyParts.torso = body;
    
    // Arms
    const armGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.6, 16);
    
    const leftArm = new THREE.Mesh(armGeometry, skinMaterial);
    leftArm.position.set(-0.4, 0.9, 0);
    leftArm.rotation.z = 0.3;
    avatar.add(leftArm);
    bodyParts.leftArm = leftArm;
    
    const rightArm = new THREE.Mesh(armGeometry, skinMaterial);
    rightArm.position.set(0.4, 0.9, 0);
    rightArm.rotation.z = -0.3;
    avatar.add(rightArm);
    bodyParts.rightArm = rightArm;
    
    // Legs
    const legGeometry = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 16);
    
    const leftLeg = new THREE.Mesh(legGeometry, skinMaterial);
    leftLeg.position.set(-0.15, 0, 0);
    avatar.add(leftLeg);
    bodyParts.leftLeg = leftLeg;
    
    const rightLeg = new THREE.Mesh(legGeometry, skinMaterial);
    rightLeg.position.set(0.15, 0, 0);
    avatar.add(rightLeg);
    bodyParts.rightLeg = rightLeg;
    
    scene.add(avatar);
    avatarLoaded = true;
    console.log('Fallback avatar created');
}

function createAvatar() {
    avatar = new THREE.Group();
    
    // Bitmoji-style skin color (will change based on health)
    const skinColor = 0xffdbac;
    const skinMaterial = new THREE.MeshPhongMaterial({ color: skinColor });
    
    // Bitmoji-style head - larger and more rounded
    const headGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    headGeometry.scale(1, 1.1, 0.85); // Bitmoji proportions
    const head = new THREE.Mesh(headGeometry, skinMaterial);
    head.position.y = 2.9;
    avatar.add(head);
    bodyParts.head = head;
    
    // Bitmoji-style hair - more stylized
    const hairGeometry = new THREE.SphereGeometry(0.52, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.7);
    const hairMaterial = new THREE.MeshPhongMaterial({ color: 0x2d1810 });
    const hair = new THREE.Mesh(hairGeometry, hairMaterial);
    hair.position.y = 3.05;
    avatar.add(hair);
    bodyParts.hair = hair;
    
    // Bitmoji-style face features
    // Large expressive eyes
    const eyeWhiteGeometry = new THREE.SphereGeometry(0.08, 16, 16);
    const eyeWhiteMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff });
    
    const leftEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
    leftEyeWhite.position.set(-0.15, 2.95, 0.38);
    avatar.add(leftEyeWhite);
    
    const rightEyeWhite = new THREE.Mesh(eyeWhiteGeometry, eyeWhiteMaterial);
    rightEyeWhite.position.set(0.15, 2.95, 0.38);
    avatar.add(rightEyeWhite);
    
    // Pupils
    const pupilGeometry = new THREE.SphereGeometry(0.04, 16, 16);
    const pupilMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });
    
    const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
    leftPupil.position.set(-0.15, 2.95, 0.42);
    avatar.add(leftPupil);
    
    const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
    rightPupil.position.set(0.15, 2.95, 0.42);
    avatar.add(rightPupil);
    
    // Bitmoji-style eyebrows
    const eyebrowGeometry = new THREE.BoxGeometry(0.12, 0.02, 0.01);
    const eyebrowMaterial = new THREE.MeshPhongMaterial({ color: 0x2d1810 });
    
    const leftEyebrow = new THREE.Mesh(eyebrowGeometry, eyebrowMaterial);
    leftEyebrow.position.set(-0.15, 3.05, 0.42);
    leftEyebrow.rotation.z = -0.1;
    avatar.add(leftEyebrow);
    
    const rightEyebrow = new THREE.Mesh(eyebrowGeometry, eyebrowMaterial);
    rightEyebrow.position.set(0.15, 3.05, 0.42);
    rightEyebrow.rotation.z = 0.1;
    avatar.add(rightEyebrow);
    
    // Bitmoji-style nose - simplified
    const noseGeometry = new THREE.SphereGeometry(0.06, 16, 16);
    noseGeometry.scale(1, 1.5, 0.8);
    const nose = new THREE.Mesh(noseGeometry, skinMaterial);
    nose.position.set(0, 2.85, 0.42);
    avatar.add(nose);
    
    // Bitmoji-style smile
    const smileGeometry = new THREE.TorusGeometry(0.12, 0.03, 8, 16, Math.PI);
    const smileMaterial = new THREE.MeshPhongMaterial({ color: 0xd2691e });
    const smile = new THREE.Mesh(smileGeometry, smileMaterial);
    smile.position.set(0, 2.75, 0.42);
    smile.rotation.x = Math.PI;
    avatar.add(smile);
    bodyParts.smile = smile;
    
    // Bitmoji-style body - stockier proportions
    const torsoGeometry = new THREE.BoxGeometry(1.1, 1.4, 0.5);
    torsoGeometry.scale(1, 1, 1.2);
    const torso = new THREE.Mesh(torsoGeometry, skinMaterial);
    torso.position.y = 1.7;
    avatar.add(torso);
    bodyParts.torso = torso;
    
    // Bitmoji-style belly (will scale based on fat)
    const bellyGeometry = new THREE.SphereGeometry(0.4, 32, 32);
    const belly = new THREE.Mesh(bellyGeometry, skinMaterial);
    belly.position.set(0, 1.4, 0.3);
    belly.scale.set(1, 1, 0.7);
    avatar.add(belly);
    bodyParts.belly = belly;
    
    // Bitmoji-style arms - thicker and shorter
    const armGeometry = new THREE.CylinderGeometry(0.18, 0.18, 1.0, 16);
    
    // Left arm
    const leftArm = new THREE.Mesh(armGeometry, skinMaterial);
    leftArm.position.set(-0.65, 1.8, 0);
    leftArm.rotation.z = 0.4;
    avatar.add(leftArm);
    bodyParts.leftArm = leftArm;
    
    // Right arm
    const rightArm = new THREE.Mesh(armGeometry, skinMaterial);
    rightArm.position.set(0.65, 1.8, 0);
    rightArm.rotation.z = -0.4;
    avatar.add(rightArm);
    bodyParts.rightArm = rightArm;
    
    // Bitmoji-style hands - larger
    const handGeometry = new THREE.SphereGeometry(0.12, 16, 16);
    
    const leftHand = new THREE.Mesh(handGeometry, skinMaterial);
    leftHand.position.set(-0.85, 1.2, 0);
    avatar.add(leftHand);
    
    const rightHand = new THREE.Mesh(handGeometry, skinMaterial);
    rightHand.position.set(0.85, 1.2, 0);
    avatar.add(rightHand);
    
    // Bitmoji-style legs - thicker
    const legGeometry = new THREE.CylinderGeometry(0.2, 0.2, 1.2, 16);
    
    // Left leg
    const leftLeg = new THREE.Mesh(legGeometry, skinMaterial);
    leftLeg.position.set(-0.25, 0.3, 0);
    avatar.add(leftLeg);
    bodyParts.leftLeg = leftLeg;
    
    // Right leg
    const rightLeg = new THREE.Mesh(legGeometry, skinMaterial);
    rightLeg.position.set(0.25, 0.3, 0);
    avatar.add(rightLeg);
    bodyParts.rightLeg = rightLeg;
    
    // Bitmoji-style feet - larger
    const footGeometry = new THREE.BoxGeometry(0.2, 0.1, 0.35);
    
    const leftFoot = new THREE.Mesh(footGeometry, skinMaterial);
    leftFoot.position.set(-0.25, -0.35, 0.15);
    avatar.add(leftFoot);
    
    const rightFoot = new THREE.Mesh(footGeometry, skinMaterial);
    rightFoot.position.set(0.25, -0.35, 0.15);
    avatar.add(rightFoot);
    
    // Bitmoji-style clothing
    // Hoodie/Sweatshirt
    const hoodieGeometry = new THREE.BoxGeometry(1.3, 1.2, 0.55);
    hoodieGeometry.scale(1, 1, 1.2);
    const hoodieMaterial = new THREE.MeshPhongMaterial({ color: 0x4a90e2 });
    const hoodie = new THREE.Mesh(hoodieGeometry, hoodieMaterial);
    hoodie.position.y = 1.7;
    avatar.add(hoodie);
    bodyParts.hoodie = hoodie;
    
    // Hoodie sleeves
    const sleeveGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.4, 16);
    
    const leftSleeve = new THREE.Mesh(sleeveGeometry, hoodieMaterial);
    leftSleeve.position.set(-0.65, 1.8, 0);
    leftSleeve.rotation.z = 0.4;
    avatar.add(leftSleeve);
    
    const rightSleeve = new THREE.Mesh(sleeveGeometry, hoodieMaterial);
    rightSleeve.position.set(0.65, 1.8, 0);
    rightSleeve.rotation.z = -0.4;
    avatar.add(rightSleeve);
    
    // Bitmoji-style pants/jeans
    const jeansGeometry = new THREE.BoxGeometry(0.8, 1.0, 0.5);
    const jeansMaterial = new THREE.MeshPhongMaterial({ color: 0x4169e1 });
    const jeans = new THREE.Mesh(jeansGeometry, jeansMaterial);
    jeans.position.y = 0.4;
    avatar.add(jeans);
    bodyParts.jeans = jeans;
    
    // Bitmoji-style shoes
    const shoeGeometry = new THREE.BoxGeometry(0.22, 0.12, 0.4);
    const shoeMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
    
    const leftShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    leftShoe.position.set(-0.25, -0.4, 0.2);
    avatar.add(leftShoe);
    
    const rightShoe = new THREE.Mesh(shoeGeometry, shoeMaterial);
    rightShoe.position.set(0.25, -0.4, 0.2);
    avatar.add(rightShoe);
    
    scene.add(avatar);
}

function updateAvatar(stats) {
    if (!avatar || !avatarLoaded) return;
    
    console.log('Updating avatar with stats:', stats);
    
    // Update body scale based on fat and muscle
    const fatScale = 0.8 + (stats.fat / 100) * 0.4;
    const muscleScale = 0.8 + (stats.muscle / 100) * 0.4;
    
    // Apply transformations to the whole avatar
    if (avatar) {
        // Scale body based on fat
        avatar.scale.y = 0.8 * (1 + (stats.fat - 50) / 100);
        
        // Scale width based on muscle
        avatar.scale.x = 0.8 * muscleScale;
        avatar.scale.z = 0.8 * muscleScale;
    }
    
    // Update individual body parts if available
    if (bodyParts.torso) {
        bodyParts.torso.scale.y = 1 + (stats.fat - 50) / 100;
        bodyParts.torso.scale.x = muscleScale;
        bodyParts.torso.scale.z = muscleScale;
    }
    
    if (bodyParts.leftArm) {
        bodyParts.leftArm.scale.x = muscleScale;
        bodyParts.leftArm.scale.z = muscleScale;
    }
    
    if (bodyParts.rightArm) {
        bodyParts.rightArm.scale.x = muscleScale;
        bodyParts.rightArm.scale.z = muscleScale;
    }
    
    if (bodyParts.leftLeg) {
        bodyParts.leftLeg.scale.x = muscleScale;
        bodyParts.leftLeg.scale.z = muscleScale;
    }
    
    if (bodyParts.rightLeg) {
        bodyParts.rightLeg.scale.x = muscleScale;
        bodyParts.rightLeg.scale.z = muscleScale;
    }
    
    // Update materials based on health and energy
    const healthFactor = stats.health / 100;
    const energyFactor = stats.energy / 100;
    
    // Update skin color based on health
    const skinColor = new THREE.Color();
    skinColor.setHSL(0.1, 0.5, 0.3 + healthFactor * 0.4);
    
    // Update clothing color based on energy
    const clothingColor = new THREE.Color();
    clothingColor.setHSL(0.6, 0.6, 0.2 + energyFactor * 0.4);
    
    // Apply color changes to all meshes
    avatar.traverse(function(child) {
        if (child.isMesh && child.material) {
            // Check if it's skin (based on common skin material names or colors)
            if (child.material.name && 
                (child.material.name.toLowerCase().includes('skin') || 
                 child.material.name.toLowerCase().includes('body'))) {
                child.material.color = skinColor;
            }
            
            // Check if it's clothing
            if (child.material.name && 
                (child.material.name.toLowerCase().includes('shirt') || 
                 child.material.name.toLowerCase().includes('cloth') ||
                 child.material.name.toLowerCase().includes('outfit'))) {
                child.material.color = clothingColor;
            }
        }
    });
    
    // Add visual feedback for low stats
    if (stats.health < 30) {
        // Make avatar look tired/weak
        if (avatar) {
            avatar.rotation.z = 0.1; // Slight slump
        }
    } else if (stats.energy > 80) {
        // Make avatar look energetic
        if (avatar) {
            avatar.rotation.z = -0.05; // Upright posture
        }
    } else {
        // Normal posture
        if (avatar) {
            avatar.rotation.z = 0;
        }
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    if (avatar) {
        // Gentle idle animation
        avatar.rotation.y += 0.005;
        avatar.position.y = Math.sin(Date.now() * 0.001) * 0.05;
    }
    
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

function onWindowResize() {
    const container = document.getElementById('avatar-canvas');
    if (!container) return;
    
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// Initialize avatar when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for the dashboard to fully load
    setTimeout(() => {
        initAvatar();
    }, 100);
});

// Also make updateAvatar globally available
window.updateAvatar = updateAvatar;
