// --- DOM Elements & State ---
const screens = {
    username: document.getElementById('username-screen'),
    menu: document.getElementById('menu-screen'),
    howto: document.getElementById('howto-screen'),
    settings: document.getElementById('settings-screen'),
    game: document.getElementById('game-screen'),
    gameover: document.getElementById('gameover-screen')
};

const usernameInput = document.getElementById('username-input');
const displayUsername = document.getElementById('display-username');
const menuHighscore = document.getElementById('menu-highscore');
const hudUsername = document.getElementById('hud-username');
const hudScore = document.getElementById('hud-score');
const hudBest = document.getElementById('hud-best');

const goUsername = document.getElementById('go-username');
const goScore = document.getElementById('go-score');
const goBest = document.getElementById('go-best');
const newHighscoreAlert = document.getElementById('new-highscore-alert');

const btnToggleSound = document.getElementById('btn-toggle-sound');

// Persistent Game State
let username = localStorage.getItem('cyberflap_username') || '';
let highscore = parseInt(localStorage.getItem('cyberflap_highscore')) || 0;
let soundEnabled = localStorage.getItem('cyberflap_sound') !== 'false';

// --- Web Audio API Synth Sound System ---
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(type) {
    if (!soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'flap') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'score') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880, now + 0.08); // A5
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
    } else if (type === 'click') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
    } else if (type === 'gameover') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.5);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
    } else if (type === 'highscore') {
        // Triumphant arpeggio
        [0, 0.1, 0.2, 0.3].forEach((delay, i) => {
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.connect(g);
            g.connect(audioCtx.destination);
            o.type = 'triangle';
            o.frequency.setValueAtTime(notes[i], now + delay);
            g.gain.setValueAtTime(0.2, now + delay);
            g.gain.linearRampToValueAtTime(0.01, now + delay + 0.2);
            o.start(now + delay);
            o.stop(now + delay + 0.2);
        });
    }
}

// --- Screen Switcher ---
function switchScreen(screenName) {
    playSound('click');
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    if (screens[screenName]) {
        screens[screenName].classList.add('active');
    }
}

// Update UI elements based on state
function updateUserDataDisplay() {
    displayUsername.textContent = username || 'PILOT';
    menuHighscore.textContent = highscore;
    hudBest.textContent = highscore;
}

// --- Initialize App & Event Listeners ---
window.addEventListener('DOMContentLoaded', () => {
    updateUserDataDisplay();
    btnToggleSound.textContent = soundEnabled ? 'ON' : 'OFF';
    btnToggleSound.classList.toggle('active', soundEnabled);

    if (username) {
        switchScreen('menu');
    } else {
        switchScreen('username');
    }
});

document.getElementById('btn-save-username').addEventListener('click', () => {
    const val = usernameInput.value.trim();
    if (val) {
        username = val;
        localStorage.setItem('cyberflap_username', username);
        updateUserDataDisplay();
        switchScreen('menu');
    } else {
        usernameInput.style.borderColor = 'var(--neon-pink)';
        setTimeout(() => usernameInput.style.borderColor = 'var(--neon-cyan)', 500);
    }
});

usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('btn-save-username').click();
});

document.getElementById('btn-play').addEventListener('click', () => {
    switchScreen('game');
    startGame();
});

document.getElementById('btn-how-to-play').addEventListener('click', () => switchScreen('howto'));
document.getElementById('btn-howto-back').addEventListener('click', () => switchScreen('menu'));

document.getElementById('btn-settings').addEventListener('click', () => switchScreen('settings'));
document.getElementById('btn-settings-back').addEventListener('click', () => switchScreen('menu'));

btnToggleSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem('cyberflap_sound', soundEnabled);
    btnToggleSound.textContent = soundEnabled ? 'ON' : 'OFF';
    btnToggleSound.classList.toggle('active', soundEnabled);
    playSound('click');
});

document.getElementById('btn-change-user').addEventListener('click', () => {
    usernameInput.value = username;
    switchScreen('username');
});

document.getElementById('btn-reset-score').addEventListener('click', () => {
    if (confirm('Purge highest score record?')) {
        highscore = 0;
        localStorage.setItem('cyberflap_highscore', 0);
        updateUserDataDisplay();
        playSound('click');
    }
});

document.getElementById('btn-restart').addEventListener('click', () => {
    switchScreen('game');
    startGame();
});

document.getElementById('btn-gameover-menu').addEventListener('click', () => {
    updateUserDataDisplay();
    switchScreen('menu');
});


// --- Canvas Game Engine ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'IDLE'; // IDLE, RUNNING, GAMEOVER
let score = 0;
let frameCount = 0;

// Game physics & objects
let bird = {
    x: 80,
    y: 200,
    radius: 14,
    velocity: 0,
    gravity: 0.38,
    lift: -7.2,
    rotation: 0
};

let pipes = [];
let particles = [];
let screenShakeTimer = 0;

// Resize canvas properly
function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function startGame() {
    resizeCanvas();
    gameState = 'RUNNING';
    score = 0;
    hudScore.textContent = score;
    frameCount = 0;
    pipes = [];
    particles = [];
    screenShakeTimer = 0;

    bird.x = canvas.width * 0.2;
    bird.y = canvas.height * 0.5;
    bird.velocity = 0;
    bird.rotation = 0;
}

// Input Handler for Flapping
function triggerFlap() {
    if (gameState === 'RUNNING') {
        bird.velocity = bird.lift;
        playSound('flap');
        createThrusterParticles();
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (screens.game.classList.contains('active')) {
            e.preventDefault();
            triggerFlap();
        }
    }
});

canvas.addEventListener('click', () => {
    triggerFlap();
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    triggerFlap();
}, { passive: false });


// Particle system
function createThrusterParticles() {
    for (let i = 0; i < 5; i++) {
        particles.push({
            x: bird.x - 12,
            y: bird.y + (Math.random() * 8 - 4),
            vx: -2 - Math.random() * 3,
            vy: Math.random() * 2 - 1,
            size: Math.random() * 3 + 1,
            color: '#00f3ff',
            alpha: 1,
            decay: 0.04
        });
    }
}

function createExplosionParticles(x, y) {
    for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 4 + 2,
            color: Math.random() > 0.5 ? '#ff0055' : '#f4ee00',
            alpha: 1,
            decay: 0.02
        });
    }
}


// --- Main Game Loop ---
function update() {
    if (gameState !== 'RUNNING') return;

    frameCount++;

    // Progressive speed scaling based on score
    const currentSpeed = 3.2 + Math.min(score * 0.12, 3.5);
    const spawnInterval = Math.max(75, 110 - Math.floor(score * 1.5));

    // Bird Physics
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;

    // Calculate smooth tilt rotation based on velocity
    bird.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (bird.velocity / 12)));

    // Pipe Spawning
    if (frameCount % spawnInterval === 0) {
        const minGapHeight = 130;
        const maxGapHeight = 170;
        const gapHeight = Math.floor(Math.random() * (maxGapHeight - minGapHeight + 1)) + minGapHeight;
        
        const minPipeY = 80;
        const maxPipeY = canvas.height - gapHeight - 120;
        const topHeight = Math.floor(Math.random() * (maxPipeY - minPipeY + 1)) + minPipeY;

        pipes.push({
            x: canvas.width,
            topHeight: topHeight,
            gap: gapHeight,
            width: 65,
            passed: false
        });
    }

    // Update Pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
        let p = pipes[i];
        p.x -= currentSpeed;

        // Score Check
        if (!p.passed && p.x + p.width < bird.x) {
            score++;
            hudScore.textContent = score;
            p.passed = true;
            playSound('score');
        }

        // Collision Detection (Precise bounding box with cyber bird core)
        const hitX = bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + p.width;
        const hitY = bird.y - bird.radius < p.topHeight || bird.y + bird.radius > p.topHeight + p.gap;

        if (hitX && hitY) {
            triggerGameOver();
        }

        // Remove offscreen pipes
        if (p.x + p.width < -50) {
            pipes.splice(i, 1);
        }
    }

    // Floor & Ceiling Collision
    if (bird.y + bird.radius >= canvas.height - 40 || bird.y - bird.radius <= 0) {
        triggerGameOver();
    }

    // Update Particles
    for (let i = particles.length - 1; i >= 0; i--) {
        let pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= pt.decay;
        if (pt.alpha <= 0) {
            particles.splice(i, 1);
        }
    }

    if (screenShakeTimer > 0) screenShakeTimer--;
}

function triggerGameOver() {
    gameState = 'GAMEOVER';
    screenShakeTimer = 15;
    createExplosionParticles(bird.x, bird.y);
    playSound('gameover');

    let isNewHigh = false;
    if (score > highscore) {
        highscore = score;
        localStorage.setItem('cyberflap_highscore', highscore);
        isNewHigh = true;
        setTimeout(() => playSound('highscore'), 300);
    }

    // Populate Game Over Screen
    goUsername.textContent = username;
    goScore.textContent = score;
    goBest.textContent = highscore;

    if (isNewHigh) {
        newHighscoreAlert.classList.remove('hidden');
    } else {
        newHighscoreAlert.classList.add('hidden');
    }

    setTimeout(() => {
        switchScreen('gameover');
    }, 600);
}


// --- Rendering Engine ---
function render() {
    ctx.save();

    // Screen Shake effect on crash
    if (screenShakeTimer > 0) {
        const shakeX = (Math.random() - 0.5) * 10;
        const shakeY = (Math.random() - 0.5) * 10;
        ctx.translate(shakeX, shakeY);
    }

    // Clear Canvas with cyber grid background
    ctx.fillStyle = '#050714';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Cyber Background Grid Lines
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.04)';
    ctx.lineWidth = 1;
    const gridSize = 40;
    const gridOffset = (frameCount * 1.5) % gridSize;

    for (let x = gridOffset; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Draw Pipes (Cyber Pillars)
    pipes.forEach(p => {
        // Top Pipe
        ctx.fillStyle = '#080c1e';
        ctx.fillRect(p.x, 0, p.width, p.topHeight);
        ctx.strokeStyle = '#00f3ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, 0, p.width, p.topHeight);

        // Top Pipe Cap Glowing Edge
        ctx.fillStyle = '#00f3ff';
        ctx.fillRect(p.x - 3, p.topHeight - 12, p.width + 6, 12);

        // Bottom Pipe
        const botY = p.topHeight + p.gap;
        const botHeight = canvas.height - botY - 40;
        ctx.fillStyle = '#080c1e';
        ctx.fillRect(p.x, botY, p.width, botHeight);
        ctx.strokeRect(p.x, botY, p.width, botHeight);

        // Bottom Pipe Cap Glowing Edge
        ctx.fillRect(p.x - 3, botY, p.width + 6, 12);

        // Vertical neon accent strips on pipes
        ctx.fillStyle = 'rgba(0, 243, 255, 0.3)';
        ctx.fillRect(p.x + p.width / 2 - 2, 0, 4, p.topHeight - 12);
        ctx.fillRect(p.x + p.width / 2 - 2, botY + 12, 4, botHeight - 12);
    });

    // Draw Ground / Cyber Floor
    const groundHeight = 40;
    ctx.fillStyle = '#03050f';
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, groundHeight);
    
    ctx.strokeStyle = '#ff0055';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - groundHeight);
    ctx.lineTo(canvas.width, canvas.height - groundHeight);
    ctx.stroke();

    // Moving grid marks on floor
    ctx.strokeStyle = 'rgba(255, 0, 85, 0.4)';
    const floorOffset = (frameCount * 3.5) % 30;
    for (let x = -floorOffset; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, canvas.height - groundHeight);
        ctx.lineTo(x - 15, canvas.height);
        ctx.stroke();
    }

    // Draw Particles
    particles.forEach(pt => {
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Draw Futuristic Drone Bird
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation);

    // Drone Outer Glow
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 15;

    // Body Polygon (Sci-Fi Fighter Drone)
    ctx.fillStyle = '#00f3ff';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-12, -11);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-12, 11);
    ctx.closePath();
    ctx.fill();

    // Inner cockpit core
    ctx.fillStyle = '#f4ee00';
    ctx.beginPath();
    ctx.arc(2, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    // Wing / Fin Accent
    ctx.fillStyle = '#ff0055';
    ctx.fillRect(-10, -3, 6, 6);

    ctx.restore();

    ctx.restore();
}

// Game Loop Tick
function loop() {
    update();
    render();
    requestAnimationFrame(loop);
}

// Start the loop
requestAnimationFrame(loop);