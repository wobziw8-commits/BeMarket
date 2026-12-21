// ==========================================
// 1. ВСТАВЬТЕ СВОИ ДАННЫЕ ИЗ SUPABASE НИЖЕ:
// ==========================================
const SUPABASE_URL = 'https://jbkshkhvyzosfxkverwt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_PmrkzDfPBZCQPCF_ADf3Bw_EUsuOnhy';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let channel = null;
let role = null; // 'tower' (хост) или 'runner' (клиент)
let gameRunning = false;
let lastSyncTime = 0;

// Состояние мира
let state = {
    runner: { x: 400, y: 300 },
    monster: { x: 80, y: 80, stunned: false },
    spotlight: { x: 400, y: 300, active: false, battery: 100 },
    fuels: [
        { x: 110, y: 510, collected: false },
        { x: 700, y: 110, collected: false },
        { x: 690, y: 520, collected: false }
    ],
    towerZone: { x: 400, y: 300, radius: 42 },
    fuelCount: 0,
    status: 'playing' // 'playing', 'win', 'lose'
};

// Препятствия (деревья)
const trees = [
    { x: 250, y: 200, r: 25 }, { x: 550, y: 200, r: 30 },
    { x: 250, y: 420, r: 30 }, { x: 550, y: 420, r: 25 },
    { x: 400, y: 130, r: 20 }, { x: 400, y: 480, r: 20 },
    { x: 150, y: 300, r: 22 }, { x: 650, y: 300, r: 22 }
];

const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

// --- ПОДКЛЮЧЕНИЕ К КОМНАТЕ SUPABASE ---
document.getElementById('btn-tower').onclick = () => joinRoom('tower');
document.getElementById('btn-runner').onclick = () => joinRoom('runner');

function joinRoom(selectedRole) {
    const roomCode = document.getElementById('room-code').value.trim().toLowerCase();
    if (!roomCode) return alert('Введите код вышки!');
    if (SUPABASE_URL.includes('ВАШ-ПРОЕКТ')) {
        return alert('Сначала вставьте SUPABASE_URL и SUPABASE_ANON_KEY в начало файла game.js!');
    }

    role = selectedRole;
    document.getElementById('btn-tower').disabled = true;
    document.getElementById('btn-runner').disabled = true;
    const statusEl = document.getElementById('lobby-status');
    statusEl.classList.remove('hidden');
    statusEl.innerText = 'Ожидание второго игрока на частоте...';

    channel = supabaseClient.channel(`vyshka-room-${roomCode}`, {
        config: {
            presence: { key: role },
            broadcast: { self: false }
        }
    });

    // Отслеживаем вход обоих игроков
    channel.on('presence', { event: 'sync' }, () => {
        const presenceState = channel.presenceState();
        const hasTower = Boolean(presenceState['tower']);
        const hasRunner = Boolean(presenceState['runner']);

        if (hasTower && hasRunner && !gameRunning) {
            startGame();
        } else if (!gameRunning) {
            statusEl.innerText = hasTower
                ? 'Вышка занята. Ждём выжившего в лесу...'
                : 'Выживший внизу. Ждём смотрителя на вышке...';
        }
    });

    // Получаем игровые пакеты от напарника
    channel.on('broadcast', { event: 'sync_state' }, ({ payload }) => {
        if (role === 'tower' && payload.runner) {
            state.runner = payload.runner;
        } else if (role === 'runner' && payload.world) {
            const myLocalPos = { ...state.runner };
            state = payload.world;
            state.runner = myLocalPos;
        }
    });

    channel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
            await channel.track({ role: role, online_at: new Date().toISOString() });
        }
    });
}

// --- ЗАПУСК ИГРЫ ---
function startGame() {
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('game-container').classList.remove('hidden');

    if (role === 'tower') {
        document.getElementById('role-title').innerText = 'ВЫШКА (РАДАР)';
        document.getElementById('controls-hint').innerText = 'Зажмите ЛКМ для прожектора. Свет замораживает Тварь!';

        canvas.addEventListener('mousemove', e => {
            const rect = canvas.getBoundingClientRect();
            state.spotlight.x = (e.clientX - rect.left) * (canvas.width / rect.width);
            state.spotlight.y = (e.clientY - rect.top) * (canvas.height / rect.height);
        });
        canvas.addEventListener('mousedown', () => state.spotlight.active = true);
        canvas.addEventListener('mouseup', () => state.spotlight.active = false);
    } else {
        document.getElementById('role-title').innerText = 'ЛЕС (ВЫЖИВШИЙ)';
        document.getElementById('controls-hint').innerText = 'WASD / Стрелки — движение. Соберите 3 канистры и вернитесь в центр.';
    }

    gameRunning = true;
    requestAnimationFrame(gameLoop);
}

// --- ИГРОВОЙ ЦИКЛ ---
function gameLoop(timestamp) {
    if (!gameRunning) return;

    if (role === 'runner') {
        updateRunner();
    } else if (role === 'tower') {
        updateHostWorld();
    }

    // Синхронизация ~25 раз в секунду
    if (timestamp - lastSyncTime > 40 && channel) {
        lastSyncTime = timestamp;
        if (role === 'runner') {
            channel.send({
                type: 'broadcast',
                event: 'sync_state',
                payload: { runner: state.runner }
            });
        } else if (role === 'tower') {
            channel.send({
                type: 'broadcast',
                event: 'sync_state',
                payload: { world: state }
            });
        }
    }

    checkEndGame();
    draw();
    requestAnimationFrame(gameLoop);
}

function updateRunner() {
    if (state.status !== 'playing') return;
    const speed = 2.6;
    let nx = state.runner.x;
    let ny = state.runner.y;

    if (keys['KeyW'] || keys['ArrowUp']) ny -= speed;
    if (keys['KeyS'] || keys['ArrowDown']) ny += speed;
    if (keys['KeyA'] || keys['ArrowLeft']) nx -= speed;
    if (keys['KeyD'] || keys['ArrowRight']) nx += speed;

    nx = Math.max(15, Math.min(canvas.width - 15, nx));
    ny = Math.max(15, Math.min(canvas.height - 15, ny));

    const blocked = trees.some(t => Math.hypot(nx - t.x, ny - t.y) < t.r + 10);
    if (!blocked) {
        state.runner.x = nx;
        state.runner.y = ny;
    }
}

function updateHostWorld() {
    if (state.status !== 'playing') return;

    // Расход и зарядка батареи прожектора
    if (state.spotlight.active && state.spotlight.battery > 0) {
        state.spotlight.battery = Math.max(0, state.spotlight.battery - 0.35);
    } else {
        state.spotlight.active = false;
        state.spotlight.battery = Math.min(100, state.spotlight.battery + 0.16);
    }

    // Проверка ослепления монстра
    const distToLight = Math.hypot(state.monster.x - state.spotlight.x, state.monster.y - state.spotlight.y);
    state.monster.stunned = state.spotlight.active && distToLight < 75;

    // Охота монстра
    if (!state.monster.stunned) {
        const angle = Math.atan2(state.runner.y - state.monster.y, state.runner.x - state.monster.x);
        state.monster.x += Math.cos(angle) * 1.35;
        state.monster.y += Math.sin(angle) * 1.35;
    }

    // Подбор канистр
    state.fuels.forEach(f => {
        if (!f.collected && Math.hypot(state.runner.x - f.x, state.runner.y - f.y) < 25) {
            f.collected = true;
            state.fuelCount++;
        }
    });

    // Проверка победы
    const distToTower = Math.hypot(state.runner.x - state.towerZone.x, state.runner.y - state.towerZone.y);
    if (state.fuelCount >= 3 && distToTower < state.towerZone.radius) {
        state.status = 'win';
    }

    // Проверка поражения
    const distToMonster = Math.hypot(state.runner.x - state.monster.x, state.runner.y - state.monster.y);
    if (distToMonster < 20) {
        state.status = 'lose';
    }
}

function checkEndGame() {
    document.getElementById('objective').innerText = `Топливо: ${state.fuelCount} / 3`;
    document.getElementById('battery').innerText = `Заряд: ${Math.floor(state.spotlight.battery)}%`;

    if (state.status !== 'playing') {
        gameRunning = false;
        if (role === 'tower' && channel) {
            channel.send({ type: 'broadcast', event: 'sync_state', payload: { world: state } });
        }
        const endScreen = document.getElementById('game-over');
        const endTitle = document.getElementById('end-title');
        endScreen.classList.remove('hidden');
        if (state.status === 'win') {
            endScreen.style.borderColor = '#33ff33';
            endScreen.style.color = '#33ff33';
            endTitle.innerText = 'ГЕНЕРАТОР ЗАПУЩЕН. ВЫ СПАСЛИСЬ!';
        } else {
            endTitle.innerText = 'ТВАРЬ ДОБРАЛАСЬ ДО НАПАРНИКА';
        }
    }
}

// --- ОТРИСОВКА ---
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Зона вышки в центре
    ctx.beginPath();
    ctx.arc(state.towerZone.x, state.towerZone.y, state.towerZone.radius, 0, Math.PI * 2);
    ctx.strokeStyle = state.fuelCount >= 3 ? '#33ff33' : '#1f4d1f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Деревья
    ctx.fillStyle = '#0f240f';
    trees.forEach(t => {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fill();
    });

    // Канистры
    state.fuels.forEach(f => {
        if (!f.collected) {
            ctx.fillStyle = '#ffcc00';
            ctx.fillRect(f.x - 8, f.y - 8, 16, 16);
        }
    });

    // Выживший внизу
    ctx.fillStyle = '#33ff33';
    ctx.beginPath();
    ctx.arc(state.runner.x, state.runner.y, 10, 0, Math.PI * 2);
    ctx.fill();

    // Монстр
    if (role === 'tower' || state.monster.stunned) {
        ctx.fillStyle = state.monster.stunned ? '#ffffff' : '#ff3333';
        ctx.beginPath();
        ctx.arc(state.monster.x, state.monster.y, 12, 0, Math.PI * 2);
        ctx.fill();
    }

    // Луч прожектора
    if (state.spotlight.active) {
        const grad = ctx.createRadialGradient(
            state.spotlight.x, state.spotlight.y, 10,
            state.spotlight.x, state.spotlight.y, 75
        );
        grad.addColorStop(0, 'rgba(255, 255, 200, 0.35)');
        grad.addColorStop(1, 'rgba(255, 255, 200, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(state.spotlight.x, state.spotlight.y, 75, 0, Math.PI * 2);
        ctx.fill();
    }

    // Туман войны для игрока внизу
    if (role === 'runner') {
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.96)';
        ctx.beginPath();
        ctx.rect(0, 0, canvas.width, canvas.height);
        ctx.arc(state.runner.x, state.runner.y, 85, 0, Math.PI * 2, true);
        if (state.spotlight.active) {
            ctx.arc(state.spotlight.x, state.spotlight.y, 75, 0, Math.PI * 2, true);
        }
        ctx.fill();
        ctx.restore();
    }
}
