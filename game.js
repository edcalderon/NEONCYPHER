// Game configuration
const config = {
    width: 800,
    height: 600, // Adjusted for a larger canvas
    playerSpeed: 5,
    terminalLines: 5,
    starSpeed: 2,
    numStars: 200
};

// Game state
const gameState = {
    mode: 'intro', // 'intro', 'game'
    player: {
        x: 400,
        y: 450, // Start player lower on the screen
        width: 32,
        height: 48,
        speed: 5,
        direction: 'up',
        isMoving: false,
        inventory: []
    },
    intro: {
        scrollPos: 600,
        text: [
            "The Cypherpunks have existed since September, 1992.",
            "In that time, a vast amount has been written on cryptography, key escrow, Clipper, the Net, the Information Superhighway, cyber terrorists, and crypto anarchy.",
            "We have found ourselves (or _placed_ ourselves) at the center of the storm.",
            "",
            "The year is 199X.",
            "The Information Superhighway is a battleground.",
            "Data flows like a river, but government and corporate entities are building dams.",
            "They call it 'key escrow'. They call it 'Clipper'.",
            "We call it control.",
            "",
            "You are a Cypherpunk.",
            "Your mission: navigate the neon grid, keep information free, and uphold the code.",
            "Welcome to the storm.",
            "",
            "[Press any key to begin]"
        ]
    },
    messages: [
        "> Booting CypherOS...",
        "> Welcome to the Neon Grid, Cypherpunk."
    ],
    npcs: [
        {
            id: 'tim',
            name: 'Tim May',
            x: 300,
            y: 200,
            dialog: ["The future is crypto-anarchy. The State cannot stop us."]
        },
        {
            id: 'eric',
            name: 'Eric Hughes',
            x: 500,
            y: 300,
            dialog: ["Privacy is necessary for an open society in the electronic age."]
        },
        {
            id: 'gilmore',
            name: 'John Gilmore',
            x: 150,
            y: 350,
            dialog: ["The Net interprets censorship as damage and routes around it."]
        }
    ],
    objects: [
        { x: 100, y: 100, type: 'terminal', text: '> Accessing Cypherpunk Archives...' },
        { x: 700, y: 400, type: 'data', value: 'PGP Key' }
    ],
    stars: []
};

// Initialize game
function init() {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = config.width;
    canvas.height = config.height - 100; // Leave space for terminal
    
    // Create stars for the background
    for (let i = 0; i < config.numStars; i++) {
        gameState.stars.push({
            x: Math.random() * config.width,
            y: Math.random() * (config.height - 100),
            z: Math.random() * config.width
        });
    }

    // Load assets
    const playerImg = new Image();
    playerImg.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCAzMiA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjQ4IiBmaWxsPSIjMDBmZjAwIiBmaWxsLW9wYWNpdHk9IjAuNSIvPgo8L3N2Zz4=';
    
    // Handle keyboard input
    const keys = {};
    window.addEventListener('keydown', (e) => {
        keys[e.key] = true;
        if (gameState.mode === 'intro') {
            gameState.mode = 'game';
        }
    });
    window.addEventListener('keyup', (e) => keys[e.key] = false);

    // Game loop
    function gameLoop() {
        update(keys);
        render(ctx, playerImg);
        requestAnimationFrame(gameLoop);
    }
    
    // Start game loop
    gameLoop();
}

// Update game state
function update(keys) {
    updateStars();

    if (gameState.mode === 'intro') {
        gameState.intro.scrollPos -= 0.5;
        if (gameState.intro.scrollPos < -400) { // Reset if it goes too far
            gameState.intro.scrollPos = 600;
        }
    } else if (gameState.mode === 'game') {
        updatePlayer(keys);
    }
}

function updateStars() {
    for (let i = 0; i < config.numStars; i++) {
        gameState.stars[i].z -= config.starSpeed;
        if (gameState.stars[i].z <= 0) {
            gameState.stars[i].z = config.width;
        }
    }
}

function updatePlayer(keys) {
    const player = gameState.player;
    player.isMoving = false;
    
    // Handle movement
    if (keys['ArrowUp'] || keys['w']) {
        player.y -= player.speed;
        player.direction = 'up';
        player.isMoving = true;
    }
    if (keys['ArrowDown'] || keys['s']) {
        player.y += player.speed;
        player.direction = 'down';
        player.isMoving = true;
    }
    if (keys['ArrowLeft'] || keys['a']) {
        player.x -= player.speed;
        player.direction = 'left';
        player.isMoving = true;
    }
    if (keys['ArrowRight'] || keys['d']) {
        player.x += player.speed;
        player.direction = 'right';
        player.isMoving = true;
    }
    
    // Keep player in bounds
    const gameHeight = config.height - 100;
    player.x = Math.max(0, Math.min(config.width - player.width, player.x));
    player.y = Math.max(0, Math.min(gameHeight - player.height, player.y));
    
    // Check for interactions
    if (keys[' '] || keys['Enter']) {
        checkInteractions();
        // Prevent holding down the key
        keys[' '] = false;
        keys['Enter'] = false;
    }
}

// Render game
function render(ctx, playerImg) {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, config.width, config.height);

    renderStars(ctx);

    if (gameState.mode === 'intro') {
        renderIntro(ctx);
    } else if (gameState.mode === 'game') {
        renderGame(ctx, playerImg);
    }
    
    // Update terminal
    updateTerminal();
}

function renderStars(ctx) {
    const centerX = config.width / 2;
    const centerY = (config.height - 100) / 2;
    ctx.fillStyle = '#0f0';

    for (let i = 0; i < config.numStars; i++) {
        const star = gameState.stars[i];
        const k = config.width / star.z;
        const px = (star.x - centerX) * k + centerX;
        const py = (star.y - centerY) * k + centerY;

        if (px >= 0 && px < config.width && py >= 0 && py < (config.height - 100)) {
            const size = (1 - star.z / config.width) * 5;
            ctx.fillRect(px, py, size, size);
        }
    }
}

function renderIntro(ctx) {
    ctx.fillStyle = '#0f0';
    ctx.font = '16px monospace';
    ctx.textAlign = 'center';
    const lines = gameState.intro.text;
    for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], config.width / 2, gameState.intro.scrollPos + i * 25);
    }
}

function renderGame(ctx, playerImg) {
    // Draw grid lines (optional, can be distracting with stars)
    /* ctx.strokeStyle = '#0a0a2a';
    ctx.lineWidth = 1;
    for (let x = 0; x < config.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, config.height);
        ctx.stroke();
    }
    for (let y = 0; y < config.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(config.width, y);
        ctx.stroke();
    } */

    // Draw objects
    gameState.objects.forEach(obj => {
        if (obj.type === 'terminal') {
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(obj.x, obj.y, 20, 20);
        } else if (obj.type === 'data') {
            ctx.fillStyle = '#00ffff';
            ctx.fillRect(obj.x, obj.y, 16, 16);
        }
    });
    
    // Draw NPCs
    gameState.npcs.forEach(npc => {
        ctx.fillStyle = '#ff00ff';
        ctx.fillRect(npc.x - 16, npc.y - 24, 32, 48);
        
        // Draw name
        ctx.fillStyle = '#0f0';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(npc.name, npc.x, npc.y - 30);
    });
    
    // Draw player
    ctx.drawImage(playerImg, gameState.player.x, gameState.player.y);
}

// Check for interactions
function checkInteractions() {
    const player = gameState.player;
    const interactionRange = 50;
    
    // Check NPCs
    gameState.npcs.forEach(npc => {
        const dx = npc.x - (player.x + player.width/2);
        const dy = npc.y - (player.y + player.height/2);
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance < interactionRange) {
            gameState.messages.push(`> ${npc.name}: \"${npc.dialog[0]}\"`);
        }
    });
    
    // Check objects
    gameState.objects.forEach(obj => {
        const dx = (obj.x + 10) - (player.x + player.width/2);
        const dy = (obj.y + 10) - (player.y + player.height/2);
        const distance = Math.sqrt(dx*dx + dy*dy);
        
        if (distance < interactionRange) {
            if (obj.type === 'terminal') {
                gameState.messages.push(`> ${obj.text}`);
            } else if (obj.type === 'data') {
                gameState.messages.push(`> Found: ${obj.value}`);
                player.inventory.push(obj.value);
                // Remove collected item
                gameState.objects = gameState.objects.filter(o => o !== obj);
            }
        }
    });
}

// Update terminal display
function updateTerminal() {
    const terminal = document.getElementById('terminal');
    const visibleMessages = gameState.messages.slice(-config.terminalLines);
    terminal.innerHTML = visibleMessages.join('<br>');
    terminal.scrollTop = terminal.scrollHeight;
}

// Start the game when the page loads
window.onload = init;
