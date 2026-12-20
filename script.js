const RARITIES = {
    consumer:   { id: 'consumer',   name: 'Ширпотреб',      color: '#b0c3d9', mult: 1.50 },
    industrial: { id: 'industrial', name: 'Промышленное',   color: '#5e98d9', mult: 3.80 },
    milspec:    { id: 'milspec',    name: 'Армейское',      color: '#4b69ff', mult: 9.50 },
    restricted: { id: 'restricted', name: 'Запрещённое',    color: '#8847ff', mult: 24.0 },
    classified: { id: 'classified', name: 'Засекреченное',  color: '#d32ce6', mult: 68.0 },
    covert:     { id: 'covert',     name: 'Тайное',         color: '#eb4b4b', mult: 195.0 },
    gold:       { id: 'gold',       name: 'Эксклюзив',      color: '#ffd700', mult: 650.0 }
};

const WEAPON_MODELS = [
    { name: 'AK-47', type: 'rifle', base: 4.5 },
    { name: 'M4A4', type: 'rifle', base: 4.2 },
    { name: 'M4A1-S', type: 'rifle', base: 4.6 },
    { name: 'AWP', type: 'sniper', base: 6.5 },
    { name: 'Desert Eagle', type: 'pistol', base: 3.4 },
    { name: 'Glock-18', type: 'pistol', base: 1.8 },
    { name: 'USP-S', type: 'pistol', base: 2.1 },
    { name: 'P250', type: 'pistol', base: 1.5 },
    { name: 'Five-SeveN', type: 'pistol', base: 1.6 },
    { name: 'Tec-9', type: 'pistol', base: 1.6 },
    { name: 'CZ75-Auto', type: 'pistol', base: 1.8 },
    { name: 'R8 Revolver', type: 'pistol', base: 2.0 },
    { name: 'MP9', type: 'smg', base: 1.9 },
    { name: 'MAC-10', type: 'smg', base: 1.8 },
    { name: 'UMP-45', type: 'smg', base: 1.9 },
    { name: 'P90', type: 'smg', base: 2.4 },
    { name: 'MP5-SD', type: 'smg', base: 2.1 },
    { name: 'FAMAS', type: 'rifle', base: 2.3 },
    { name: 'Galil AR', type: 'rifle', base: 2.3 },
    { name: 'AUG', type: 'rifle', base: 2.8 },
    { name: 'SG 553', type: 'rifle', base: 2.8 },
    { name: 'SSG 08', type: 'sniper', base: 2.6 },
    { name: 'SCAR-20', type: 'sniper', base: 3.5 },
    { name: 'Нож-бабочка', type: 'knife', base: 11.5 },
    { name: 'Керамбит', type: 'knife', base: 12.2 },
    { name: 'Штык-нож M9', type: 'knife', base: 10.8 },
    { name: 'Нож Скелетный', type: 'knife', base: 10.2 },
    { name: 'Перчатки Спецназа', type: 'gloves', base: 9.8 }
];

const SKIN_THEMES = [
    { title: 'Азимов', c1: '#ff6b00', c2: '#ffffff' },
    { title: 'Неоновый гонщик', c1: '#ff007f', c2: '#00f0ff' },
    { title: 'История о драконе', c1: '#ffd700', c2: '#8b0000' },
    { title: 'Кровавая паутина', c1: '#d90429', c2: '#1a1a1a' },
    { title: 'Вулкан', c1: '#00b4d8', c2: '#e0fbfc' },
    { title: 'Гиперзверь', c1: '#7209b7', c2: '#4cc9f0' },
    { title: 'Градиент', c1: '#f72585', c2: '#fee440' },
    { title: 'Киберпанк', c1: '#fcee0a', c2: '#00f0ff' },
    { title: 'Ледяной уголь', c1: '#3a86ff', c2: '#14213d' },
    { title: 'Токсик', c1: '#38b000', c2: '#004b23' },
    { title: 'Золотая арабеска', c1: '#ffb703', c2: '#fb8500' },
    { title: 'Поток информации', c1: '#edf2f4', c2: '#ef233c' },
    { title: 'Огненный змей', c1: '#2b9348', c2: '#ff9f1c' },
    { title: 'Синий фосфор', c1: '#023e8a', c2: '#48cae4' },
    { title: 'Вой', c1: '#e63946', c2: '#ffb703' },
    { title: 'Медуза', c1: '#1d3557', c2: '#a8dadc' }
    , { title: 'Призрак', c1: '#6c757d', c2: '#dee2e6' },
    { title: 'Сафари', c1: '#a3b18a', c2: '#588157' },
    { title: 'Изумрудный', c1: '#00a86b', c2: '#50c878' },
    { title: 'Рубиновый', c1: '#9b111e', c2: '#ff2a55' },
    { title: 'Сапфировый', c1: '#0f52ba', c2: '#38b6ff' },
    { title: 'Чёрный глянец', c1: '#111111', c2: '#434343' },
    { title: 'Дикий лотос', c1: '#2d6a4f', c2: '#ff758f' },
    { title: 'Гунгнир', c1: '#0077b6', c2: '#caf0f8' },
    { title: 'Пламя Феникса', c1: '#ff4800', c2: '#ffaa00' },
    { title: 'Королевский трон', c1: '#ffd60a', c2: '#3c096c' }
];

function getWeaponSVG(type, c1, c2) {
    const gradId = 'g_' + Math.random().toString(36).substring(2, 8);
    let path = '';
    if (type === 'knife') {
        path = `<path d="M15,42 Q45,38 75,20 Q95,12 110,18 Q90,34 65,42 L45,48 L15,48 Z" fill="url(#${gradId})" stroke="#fff" stroke-width="1.5"/>`;
    } else if (type === 'pistol') {
        path = `<path d="M35,18 L85,18 L85,32 L58,32 L52,52 L34,52 L40,32 L35,32 Z" fill="url(#${gradId})" stroke="#fff" stroke-width="1.5"/>`;
    } else if (type === 'sniper') {
        path = `<path d="M10,32 L42,32 L48,22 L75,22 L78,30 L115,30 L115,35 L75,35 L68,45 L58,45 L60,36 L35,36 L22,48 L10,48 Z" fill="url(#${gradId})" stroke="#fff" stroke-width="1.3"/>`;
    } else if (type === 'gloves') {
        path = `<rect x="28" y="15" width="26" height="36" rx="8" fill="url(#${gradId})" stroke="#fff" stroke-width="1.5"/><rect x="64" y="15" width="26" height="36" rx="8" fill="url(#${gradId})" stroke="#fff" stroke-width="1.5"/>`;
    } else {
        path = `<path d="M12,30 L38,30 L45,22 L82,22 L86,28 L110,28 L110,34 L82,34 L76,48 L66,48 L68,35 L52,35 L48,46 L38,46 L40,35 L24,46 L12,46 Z" fill="url(#${gradId})" stroke="#fff" stroke-width="1.4"/>`;
    }
    return `<svg viewBox="0 0 120 64" xmlns="http://w3.org"><defs><linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>${path}</svg>`;
}

const ALL_SKINS = [];
const ALL_CASES = [];

function initDatabase() {
    let skinId = 1;
    const rarityKeys = Object.keys(RARITIES);

    for (let w = 0; w < WEAPON_MODELS.length; w++) {
        for (let t = 0; t < SKIN_THEMES.length; t++) {
            const weapon = WEAPON_MODELS[w];
            const theme = SKIN_THEMES[t];
            let rKey = rarityKeys[(w + t) % rarityKeys.length];
            if (weapon.type === 'knife' || weapon.type === 'gloves') {
                rKey = (t % 3 === 0) ? 'gold' : 'covert';
            }
            const rarity = RARITIES[rKey];
            const variance = 0.85 + ((w * 13 + t * 9) % 50) / 100;
            const rawPrice = Math.min(10000, weapon.base * rarity.mult * variance);

            ALL_SKINS.push({
                id: skinId++,
                name: `${weapon.name} | ${theme.title}`,
                type: weapon.type,
                rarity: rarity,
                basePrice: Number(rawPrice.toFixed(2)),
                svg: getWeaponSVG(weapon.type, theme.c1, theme.c2)
            });
        }
    }
    const caseTemplates = [
        { name: 'Стартовый Бонус', price: 0, free: true, icon: '🎁', cat: 'free' },
        { name: 'Спасательный Пак', price: 0, free: true, icon: '🆘', cat: 'free' },
        { name: 'Ежедневный Шанс', price: 0, free: true, icon: '🍀', cat: 'free' },
        { name: 'Армейский Ящик', price: 2.50, free: false, icon: '🪖', cat: 'cheap' },
        { name: 'Уличный Боец', price: 4.00, free: false, icon: '🛹', cat: 'cheap' },
        { name: 'Ночной Дозор', price: 6.50, free: false, icon: '🌙', cat: 'cheap' },
        { name: 'Токсичная Зона', price: 9.00, free: false, icon: '☣️', cat: 'cheap' },
        { name: 'Пустынный Ветер', price: 12.00, free: false, icon: '🏜️', cat: 'cheap' },
        { name: 'Холодная Сталь', price: 16.00, free: false, icon: '❄️', cat: 'cheap' },
        { name: 'Неоновый Токио', price: 22.00, free: false, icon: '🏮', cat: 'cheap' },
        { name: 'Кибер-Удар', price: 30.00, free: false, icon: '🤖', cat: 'mid' },
        { name: 'Хрома Премиум', price: 42.00, free: false, icon: '🌈', cat: 'mid' },
        { name: 'Гамма Импульс', price: 55.00, free: false, icon: '⚡', cat: 'mid' },
        { name: 'Операция Феникс', price: 70.00, free: false, icon: '🔥', cat: 'mid' },
        { name: 'Призрачный След', price: 90.00, free: false, icon: '👻', cat: 'mid' },
        { name: 'Кровавый Закат', price: 115.00, free: false, icon: '🌅', cat: 'mid' },
        { name: 'Глубокий Космос', price: 145.00, free: false, icon: '🚀', cat: 'mid' },
        { name: 'Хищник', price: 180.00, free: false, icon: '🦖', cat: 'mid' },
        { name: 'Азимов Коллекция', price: 220.00, free: false, icon: '🧡', cat: 'mid' },
        { name: 'Снайперский Арсенал', price: 280.00, free: false, icon: '🎯', cat: 'mid' }
    ];

    const vipCases = [
        { name: 'Тайное Оружие', price: 350.00, free: false, icon: '🕵️', cat: 'vip' },
        { name: 'Золотой Слиток', price: 450.00, free: false, icon: '🏆', cat: 'vip' },
        { name: 'Драконий Огонь', price: 580.00, free: false, icon: '🐉', cat: 'vip' },
        { name: 'Королевский Двор', price: 720.00, free: false, icon: '👑', cat: 'vip' },
        { name: 'Перчаточный Кейс', price: 890.00, free: false, icon: '🧤', cat: 'vip' },
        { name: 'Ножевой Беспредел', price: 1100.00, free: false, icon: '🗡️', cat: 'vip' },
        { name: 'Миллионер', price: 1350.00, free: false, icon: '💎', cat: 'vip' },
        { name: 'Олигарх', price: 1650.00, free: false, icon: '💰', cat: 'vip' },
        { name: 'Мажор Легенда', price: 2100.00, free: false, icon: '🌟', cat: 'vip' },
        { name: 'Абсолютный Джекпот', price: 2600.00, free: false, icon: '👑', cat: 'vip' },
        { name: 'Изумрудный Шторм', price: 65.00, free: false, icon: '✳️', cat: 'mid' },
        { name: 'Рубиновый Блеск', price: 125.00, free: false, icon: '♦️', cat: 'mid' },
        { name: 'Сапфировый Залп', price: 200.00, free: false, icon: '💠', cat: 'mid' },
        { name: 'Дикий Лотос', price: 400.00, free: false, icon: '🪷', cat: 'vip' },
        { name: 'Гунгнир Миф', price: 650.00, free: false, icon: '🔱', cat: 'vip' },
        { name: 'Чёрный Алмаз', price: 950.00, free: false, icon: '🖤', cat: 'vip' },
        { name: 'Секретный Бункер', price: 1450.00, free: false, icon: '☢️', cat: 'vip' },
        { name: 'Императорский', price: 1950.00, free: false, icon: '⚜️', cat: 'vip' },
        { name: 'Божественный Арсенал', price: 2800.00, free: false, icon: '⚡', cat: 'vip' },
        { name: 'Коллекционер $10,000', price: 3500.00, free: false, icon: '🏦', cat: 'vip' }
    ];

    [...caseTemplates, ...vipCases].forEach((tpl, idx) => {
        const items = [];
        const scale = tpl.free ? 0.08 : (tpl.price / 45.0);
        for (let i = 0; i < 16; i++) {
            const sourceSkin = ALL_SKINS[(idx * 19 + i * 41) % ALL_SKINS.length];
            const rawAdj = sourceSkin.basePrice * scale;
            const adjustedPrice = Math.min(10000, Math.max(0.15, Number(rawAdj.toFixed(2))));
            items.push({ ...sourceSkin, uid: `${idx}_${i}`, price: adjustedPrice });
        }
        items.sort((a, b) => a.price - b.price);
        const maxPrice = items[items.length - 1].price;
        let totalWeight = 0;

        items.forEach(item => {
            const inverseFactor = Math.pow(maxPrice / item.price, 0.76);
            item.weight = Math.max(2, Math.round(inverseFactor * 12));
            totalWeight += item.weight;
        });

        items.forEach(item => {
            item.chance = ((item.weight / totalWeight) * 100).toFixed(2);
        });

        ALL_CASES.push({ id: idx + 1, ...tpl, items, totalWeight });
    });
}

function generatePlayerId() {
    return 'CASE-' + Math.floor(100000 + Math.random() * 900000);
}

let state = {
    playerId: '',
    balance: 100.00,
    inventory: [],
    xp: 0,
    level: 1,
    soundEnabled: true,
    usedPromos: [],
    mail: [],
    unreadMail: false,
    stats: { casesOpened: 0, upgradesWon: 0, bestDrop: null },
    activeCase: null,
    multiplier: 1,
    isSpinning: false,
    lastWonItems: []
};

function loadState() {
    const saved = localStorage.getItem('caseit_save_v3');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            state.playerId = parsed.playerId || generatePlayerId();
            state.balance = typeof parsed.balance === 'number' ? parsed.balance : 100.00;
            state.inventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
            state.xp = parsed.xp || 0;
            state.level = parsed.level || 1;
            state.soundEnabled = parsed.soundEnabled !== undefined ? parsed.soundEnabled : true;
            state.usedPromos = Array.isArray(parsed.usedPromos) ? parsed.usedPromos : [];
            state.mail = Array.isArray(parsed.mail) ? parsed.mail : [];
            state.unreadMail = Boolean(parsed.unreadMail);
            if (parsed.stats) state.stats = { ...state.stats, ...parsed.stats };
        } catch (e) {}
    }
    if (!state.playerId) {
        state.playerId = generatePlayerId();
        state.mail.push({
            id: Date.now(),
            type: 'in',
            from: 'SYSTEM',
            to: state.playerId,
            amount: 100.00,
            note: 'Добро пожаловать в CASEit! Ваш ID готов к переводам.',
            date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        state.unreadMail = true;
        saveState();
    }
}

function saveState() {
    localStorage.setItem('caseit_save_v3', JSON.stringify({
        playerId: state.playerId,
        balance: state.balance,
        inventory: state.inventory,
        xp: state.xp,
        level: state.level,
        soundEnabled: state.soundEnabled,
        usedPromos: state.usedPromos,
        mail: state.mail,
        unreadMail: state.unreadMail,
        stats: state.stats
    }));
    updateWalletUI();
}

const SUPABASE_URL = 'https://jbkshkhvyzosfxkverwt.supabase.co';
const SUPABASE_KEY = 'sb_publishable_PmrkzDfPBZCQPCF_ADf3Bw_EUsuOnhy';
const sbClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

async function checkIncomingNetworkTransfers() {
    if (!state.playerId || !sbClient) return;
    const { data, error } = await sbClient
        .from('mail_transfers')
        .select('*')
        .eq('to_id', state.playerId)
        .eq('claimed', false);

    if (!error && data && data.length > 0) {
        for (const tr of data) {
            await sbClient.from('mail_transfers').update({ claimed: true }).eq('id', tr.id);
            state.balance = Number((state.balance + Number(tr.amount)).toFixed(2));
            state.mail.unshift({
                id: tr.id,
                type: 'in',
                from: tr.from_id,
                to: state.playerId,
                amount: Number(tr.amount),
                note: tr.note || 'Перевод по сети',
                date: new Date(tr.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });
            state.unreadMail = true;
            showToast(`✉️ Перевод +${formatMoney(tr.amount)} от ${tr.from_id}!`);
        }
        SoundEngine.playWin(true);
        saveState();
        if (document.getElementById('mail-modal').classList.contains('open')) renderMailList();
    }
}

async function sendMoneyByMail() {
    const toId = document.getElementById('mail-target-id').value.trim().toUpperCase();
    const amount = Number(parseFloat(document.getElementById('mail-send-amount').value).toFixed(2));
    const note = document.getElementById('mail-send-note').value.trim() || 'Перевод игроку';
    if (!toId || toId === state.playerId) return showToast('Укажите корректный ID другого игрока!');
    if (isNaN(amount) || amount < 1 || amount > state.balance) return showToast('Неверная сумма или недостаточно средств!');

    const { error } = await sbClient.from('mail_transfers').insert([
        { from_id: state.playerId, to_id: toId, amount: amount, note: note, claimed: false }
    ]);

    if (error) return showToast('❌ Ошибка отправки в Supabase!');

    state.balance = Number((state.balance - amount).toFixed(2));
    const date = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.mail.unshift({ id: Date.now(), type: 'out', from: state.playerId, to: toId, amount, note, date });

    document.getElementById('mail-send-amount').value = '';
    document.getElementById('mail-send-note').value = '';
    SoundEngine.playWin(false);
    saveState();
    renderMailList();
    showToast(`✉️ Перевод ${formatMoney(amount)} отправлен на ${toId}!`);
}

function formatMoney(val) {
    const num = Number(val);
    return '$' + (isNaN(num) ? 0 : num).toFixed(2);
}

function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
}

document.addEventListener('DOMContentLoaded', () => {
    initDatabase();
    loadState();
    checkIncomingNetworkTransfers();
    setInterval(checkIncomingNetworkTransfers, 5000);
    updateWalletUI();
    renderCases('all');
    startLiveFeed();
});


function showToast(msg) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
}

function updateWalletUI() {
    document.getElementById('user-balance').textContent = formatMoney(state.balance);
    document.getElementById('inv-count-badge').textContent = state.inventory.length;
    document.getElementById('btn-sound-toggle').textContent = state.soundEnabled ? '🔊' : '🔇';

    const dot = document.getElementById('mail-unread-dot');
    if (dot) dot.classList.toggle('hidden', !state.unreadMail);

    const xpNeeded = state.level * 100;
    const pct = Math.min(100, (state.xp / xpNeeded) * 100);
    document.getElementById('user-level').textContent = `LVL ${state.level}`;
    document.getElementById('user-xp-bar').style.width = `${pct}%`;
}

function triggerLogoSecret() {
    state.balance = Number((state.balance + 200).toFixed(2));
    SoundEngine.playWin(true);
    saveState();
    showToast('⚡ Секретный двойной тап по логотипу! Начислено +$200.00');
}

function switchTab(tabName) {
    if (state.isSpinning || upgState.isUpgrading) {
        showToast('Дождитесь окончания текущей анимации!');
        return;
    }
    document.querySelectorAll('.nav-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-section').forEach(s => {
        s.classList.toggle('active', s.id === 'tab-' + tabName);
    });
    if (tabName === 'inventory') renderInventory();
    if (tabName === 'upgrader') initUpgraderTab();
}

function renderCases(filter = 'all') {
    const grid = document.getElementById('cases-grid');
    grid.innerHTML = '';
    const filtered = ALL_CASES.filter(c => filter === 'all' ? true : c.cat === filter);

    filtered.forEach(c => {
        const card = document.createElement('div');
        card.className = `case-card ${c.free ? 'free-case' : ''}`;
        card.onclick = () => openCaseModal(c.id);
        card.innerHTML = `${c.free ? '<span class="case-badge-free">БЕСПЛАТНО</span>' : ''}<div class="case-visual">${c.icon}</div><div class="case-name">${c.name}</div><div class="case-price-btn">${c.free ? 'Открыть бесплатно' : formatMoney(c.price)}</div>`;
        grid.appendChild(card);
    });
}

function filterCases(cat, btnEl) {
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    renderCases(cat);
}

function openFreeCasesFilter() {
    switchTab('cases');
    const freePill = document.querySelector('.pill-free');
    filterCases('free', freePill);
}

function rollWeightedItem(caseObj) {
    let rand = Math.random() * caseObj.totalWeight;
    for (const item of caseObj.items) {
        if (rand < item.weight) return item;
        rand -= item.weight;
    }
    return caseObj.items[0];
}

function openCaseModal(caseId) {
    const caseObj = ALL_CASES.find(c => c.id === caseId);
    if (!caseObj) return;

    state.activeCase = caseObj;
    state.multiplier = 1;
    state.isSpinning = false;

    document.getElementById('modal-case-title').textContent = caseObj.name;
    document.getElementById('modal-case-tag').textContent = caseObj.free
        ? 'Бесплатный кейс — доступен всегда!'
        : `Цена за 1 шт: ${formatMoney(caseObj.price)}`;

    document.querySelectorAll('.mult-btn').forEach(btn => {
        const count = Number(btn.dataset.count);
        btn.classList.toggle('active', count === 1);
    });

    renderCaseContents(caseObj);
    resetModalToSpin();
    document.getElementById('case-modal').classList.add('open');
}

function closeCaseModal() {
    if (state.isSpinning) {
        showToast('Дождитесь взрыва кейса!');
        return;
    }
    document.getElementById('case-modal').classList.remove('open');
}
function setMultiplier(count) {
    if (state.isSpinning) return;
    state.multiplier = count;
    document.querySelectorAll('.mult-btn').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.count) === count);
    });
    resetModalToSpin();
}

function resetModalToSpin() {
    const stage = document.getElementById('case-boom-stage');
    const iconEl = document.getElementById('boom-case-icon');
    const flashEl = document.getElementById('boom-flash');
    const dropsGrid = document.getElementById('boom-drops-grid');

    stage.classList.remove('hidden');
    dropsGrid.classList.add('hidden');
    dropsGrid.innerHTML = '';

    iconEl.textContent = state.activeCase.icon;
    iconEl.className = 'boom-case-icon';
    flashEl.className = 'boom-flash';

    document.getElementById('spin-controls').classList.remove('hidden');
    document.getElementById('win-actions-bar').classList.add('hidden');

    const total = state.activeCase.price * state.multiplier;
    document.getElementById('spin-total-price').textContent = state.activeCase.free
        ? 'БЕСПЛАТНО'
        : formatMoney(total);
}

function startSpin() {
    if (state.isSpinning || !state.activeCase) return;

    const caseObj = state.activeCase;
    const totalCost = caseObj.price * state.multiplier;

    if (!caseObj.free) {
        if (state.balance < totalCost - 0.001) {
            showToast('Недостаточно средств!');
            return;
        }
        state.balance = Math.max(0, Number((state.balance - totalCost).toFixed(2)));
        saveState();
    }

    state.isSpinning = true;
    state.lastWonItems = [];
    document.getElementById('btn-start-spin').disabled = true;

    const iconEl = document.getElementById('boom-case-icon');
    const flashEl = document.getElementById('boom-flash');
    iconEl.classList.add('shaking');
    SoundEngine.scheduleTicks(650);
    for (let i = 0; i < state.multiplier; i++) {
        const wonSkin = rollWeightedItem(caseObj);
        state.lastWonItems.push({
            ...wonSkin,
            instanceId: Date.now() + '_' + i + '_' + Math.random().toString(36).substring(2, 6)
        });
    }

    setTimeout(() => {
        iconEl.classList.remove('shaking');
        iconEl.classList.add('exploding');
        flashEl.classList.add('active');
        SoundEngine.playBoom();
    }, 650);

    setTimeout(() => {
        state.isSpinning = false;
        document.getElementById('btn-start-spin').disabled = false;

        state.stats.casesOpened += state.multiplier;
        const hasRare = state.lastWonItems.some(i => i.rarity.id === 'covert' || i.rarity.id === 'gold');
        SoundEngine.playWin(hasRare);

        state.lastWonItems.forEach(item => {
            state.inventory.unshift(item);
            pushLiveDrop(item, 'Вы');
            addExperience(20, item);
        });
        saveState();
        showBoomDrops();
    }, 1050);
}

function showBoomDrops() {
    document.getElementById('case-boom-stage').classList.add('hidden');
    document.getElementById('spin-controls').classList.add('hidden');

    const dropsGrid = document.getElementById('boom-drops-grid');
    dropsGrid.innerHTML = '';

    let sum = 0;
    state.lastWonItems.forEach(item => {
        sum += item.price;
        const card = document.createElement('div');
        card.className = 'boom-drop-card';
        card.style.borderBottomColor = item.rarity.color;
        card.innerHTML = `${item.svg}<div class="skin-name">${item.name}</div><div class="skin-price">${formatMoney(item.price)}</div>`;
        dropsGrid.appendChild(card);
    });

    dropsGrid.classList.remove('hidden');
    document.getElementById('btn-sell-won').textContent = `Продать (${formatMoney(sum)})`;
    document.getElementById('win-actions-bar').classList.remove('hidden');
}

function keepWonItems() {
    showToast(`Сохранено в инвентарь: ${state.lastWonItems.length} шт.`);
    resetModalToSpin();
}
function sellWonItems() {
    let earned = 0;
    const idsToSell = new Set(state.lastWonItems.map(i => i.instanceId));
    state.inventory = state.inventory.filter(item => {
        if (idsToSell.has(item.instanceId)) { earned += item.price; return false; }
        return true;
    });
    state.balance = Number((state.balance + earned).toFixed(2));
    saveState();
    showToast(`Продано за ${formatMoney(earned)}!`);
    resetModalToSpin();
}

function renderCaseContents(caseObj) {
    const grid = document.getElementById('case-contents-grid');
    grid.innerHTML = '';
    [...caseObj.items].reverse().forEach(item => {
        const card = document.createElement('div');
        card.className = 'skin-card';
        card.style.borderBottomColor = item.rarity.color;
        card.innerHTML = `<span class="skin-chance">${item.chance}%</span><div class="skin-svg-box">${item.svg}</div><div class="skin-name">${item.name}</div><div class="skin-footer"><span class="skin-price">${formatMoney(item.price)}</span><span style="font-size:10px;color:${item.rarity.color}">${item.rarity.name}</span></div>`;
        grid.appendChild(card);
    });
}

function renderInventory() {
    const grid = document.getElementById('inventory-grid');
    const empty = document.getElementById('inventory-empty');
    const totalEl = document.getElementById('inv-total-value');
    const sellAllBtn = document.getElementById('btn-sell-all');
    const sellAllAmt = document.getElementById('sell-all-amount');

    grid.innerHTML = '';
    if (state.inventory.length === 0) {
        empty.classList.remove('hidden');
        totalEl.textContent = '$0.00';
        sellAllAmt.textContent = '$0.00';
        sellAllBtn.disabled = true;
        return;
    }

    empty.classList.add('hidden');
    sellAllBtn.disabled = false;
    let total = 0;

    state.inventory.forEach(item => {
        total += item.price;
        const card = document.createElement('div');
        card.className = 'skin-card';
        card.style.borderBottomColor = item.rarity.color;
        card.innerHTML = `<div class="skin-svg-box">${item.svg}</div><div class="skin-name">${item.name}</div><div class="skin-footer"><span class="skin-price">${formatMoney(item.price)}</span><button class="btn-sell-single" onclick="sellSingleItem('${item.instanceId}')">Продать</button></div>`;
        grid.appendChild(card);
    });

    totalEl.textContent = formatMoney(total);
    sellAllAmt.textContent = formatMoney(total);
}
function sellSingleItem(instanceId) {
    const idx = state.inventory.findIndex(i => i.instanceId === instanceId);
    if (idx === -1) return;
    const [sold] = state.inventory.splice(idx, 1);
    state.balance = Number((state.balance + sold.price).toFixed(2));
    saveState();
    renderInventory();
    showToast(`Продано: ${sold.name} (+${formatMoney(sold.price)})`);
}

function sellAllItems() {
    if (state.inventory.length === 0) return;
    const total = state.inventory.reduce((acc, item) => acc + item.price, 0);
    state.inventory = [];
    state.balance = Number((state.balance + total).toFixed(2));
    saveState();
    renderInventory();
    showToast(`Весь инвентарь продан за ${formatMoney(total)}!`);
}

let upgState = { mode: 'skins', selectedIds: [], balanceBet: 0, targetSkin: null, isUpgrading: false, sectorOffsetDeg: 0 };

function initUpgraderTab() {
    const slider = document.getElementById('upg-bal-slider');
    slider.max = state.balance.toFixed(2);
    if (upgState.balanceBet > state.balance) upgState.balanceBet = state.balance;
    slider.value = upgState.balanceBet;
    renderUpgradeArena();
    renderUpgradeMyInventory();
    renderUpgradeTargetPool();
}

function setUpgradeMode(mode) {
    if (upgState.isUpgrading) return;
    upgState.mode = mode;
    document.getElementById('mode-btn-skins').classList.toggle('active', mode === 'skins');
    document.getElementById('mode-btn-balance').classList.toggle('active', mode === 'balance');
    document.getElementById('upg-selected-slots').classList.toggle('hidden', mode !== 'skins');
    document.getElementById('upg-balance-box').classList.toggle('hidden', mode !== 'balance');
    if (mode === 'balance') {
        const slider = document.getElementById('upg-bal-slider');
        slider.max = state.balance.toFixed(2);
        if (upgState.balanceBet === 0 && state.balance > 0) upgState.balanceBet = Number((state.balance * 0.25).toFixed(2));
        slider.value = upgState.balanceBet;
    }
    renderUpgradeArena();
    renderUpgradeTargetPool();
}

function onUpgradeBalanceSlide(val) { if (!upgState.isUpgrading) { upgState.balanceBet = Number(parseFloat(val).toFixed(2)); renderUpgradeArena(); renderUpgradeTargetPool(); } }
function setUpgradeBalancePercent(pct) { if (!upgState.isUpgrading) { upgState.balanceBet = Number(((state.balance * pct) / 100).toFixed(2)); const s = document.getElementById('upg-bal-slider'); s.max = state.balance.toFixed(2); s.value = upgState.balanceBet; renderUpgradeArena(); renderUpgradeTargetPool(); } }
function onUpgradeSectorSlide(deg) { if (!upgState.isUpgrading) { upgState.sectorOffsetDeg = Number(deg); document.getElementById('upg-sector-deg').textContent = deg + '°'; document.getElementById('upg-wheel-svg').style.transform = `rotate(${-90 + upgState.sectorOffsetDeg}deg)`; } }
function getUpgradeInputSum() { return upgState.mode === 'balance' ? upgState.balanceBet : upgState.selectedIds.reduce((sum, id) => { const it = state.inventory.find(x => x.instanceId === id); return sum + (it ? it.price : 0); }, 0); }
function calculateUpgradeChance(inSum, tPrice) { return (inSum <= 0 || !tPrice || tPrice <= inSum) ? 0 : Math.min(85, Math.max(1, Number(((inSum / tPrice) * 92).toFixed(1)))); }

function renderUpgradeArena() {
    const inputSum = getUpgradeInputSum(); document.getElementById('upg-input-sum').textContent = formatMoney(inputSum);
    const slotsEl = document.getElementById('upg-selected-slots'); slotsEl.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const item = state.inventory.find(x => x.instanceId === upgState.selectedIds[i]), cell = document.createElement('div');
        if (item) { cell.className = 'upg-slot-cell filled'; cell.style.borderColor = item.rarity.color; cell.onclick = () => toggleUpgradeItem(item.instanceId); cell.innerHTML = `${item.svg}<span class="upg-slot-price">${formatMoney(item.price)}</span>`; }
        else { cell.className = 'upg-slot-cell'; cell.innerHTML = `<span style="color:#3a4259;font-size:18px;">+</span>`; }
        slotsEl.appendChild(cell);
    }
    document.getElementById('upg-bal-val').textContent = formatMoney(upgState.balanceBet);
    document.getElementById('upg-slot-counter').textContent = upgState.mode === 'skins' ? `Выбрано: ${upgState.selectedIds.length}/5` : `Доступно: ${formatMoney(state.balance)}`;
    const targetBox = document.getElementById('upg-target-display'), targetPriceEl = document.getElementById('upg-target-price');
    if (upgState.targetSkin) { targetPriceEl.textContent = formatMoney(upgState.targetSkin.basePrice); targetBox.innerHTML = `${upgState.targetSkin.svg}<div style="font-weight:800;font-size:14px;color:${upgState.targetSkin.rarity.color}">${upgState.targetSkin.name}</div><div style="font-size:11px;color:#8b95b0;margin-top:4px;">${upgState.targetSkin.rarity.name}</div>`; }
    else { targetPriceEl.textContent = '$0.00'; targetBox.innerHTML = `<div class="upg-empty-target">Выберите желаемый скин в списке справа внизу</div>`; }

    const chance = upgState.targetSkin ? calculateUpgradeChance(inputSum, upgState.targetSkin.basePrice) : 0, circ = 615.75;
    document.getElementById('upg-chance-arc').style.strokeDashoffset = circ - (chance / 100) * circ;
    document.getElementById('upg-chance-text').textContent = chance.toFixed(1) + '%';
    const labelEl = document.getElementById('upg-chance-label'), goBtn = document.getElementById('btn-start-upgrade');
    if (chance <= 0) { labelEl.textContent = inputSum <= 0 ? 'Выберите ставку' : 'Цель должна быть дороже'; goBtn.disabled = true; }
    else { labelEl.textContent = chance >= 60 ? 'Очень высокий шанс' : (chance >= 30 ? 'Средний шанс' : 'Низкий шанс'); goBtn.disabled = upgState.isUpgrading; }
}

function renderUpgradeMyInventory() {
    const grid = document.getElementById('upg-my-inventory'); grid.innerHTML = '';
    if (!state.inventory.length) { grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#8b95b0;padding:30px;font-size:13px;">В инвентаре пока нет скинов</div>`; return; }
    state.inventory.forEach(item => {
        const card = document.createElement('div'); card.className = `upg-mini-card ${upgState.selectedIds.includes(item.instanceId) ? 'selected' : ''}`; card.style.borderBottomColor = item.rarity.color;
        card.onclick = () => toggleUpgradeItem(item.instanceId); card.innerHTML = `<div class="upg-mini-price">${formatMoney(item.price)}</div>${item.svg}<div class="upg-mini-name">${item.name}</div>`; grid.appendChild(card);
    });
}

function renderUpgradeTargetPool() {
    const grid = document.getElementById('upg-target-pool'); grid.innerHTML = '';
    const inSum = getUpgradeInputSum(), rF = document.getElementById('upg-rarity-filter').value, sO = document.getElementById('upg-price-sort').value, q = document.getElementById('upg-search-input').value.trim().toLowerCase();
    let list = ALL_SKINS.filter(s => s.basePrice > Math.max(0.4, inSum) && (rF === 'all' || s.rarity.id === rF) && (!q || s.name.toLowerCase().includes(q))).sort((a, b) => sO === 'asc' ? a.basePrice - b.basePrice : b.basePrice - a.basePrice);
    list.slice(0, 96).forEach(skin => {
        const card = document.createElement('div'); card.className = `upg-mini-card ${upgState.targetSkin && upgState.targetSkin.id === skin.id ? 'selected' : ''}`; card.style.borderBottomColor = skin.rarity.color;
        card.onclick = () => { if (!upgState.isUpgrading) { upgState.targetSkin = skin; renderUpgradeArena(); renderUpgradeTargetPool(); } };
        card.innerHTML = `<div class="upg-mini-price">${formatMoney(skin.basePrice)}</div>${skin.svg}<div class="upg-mini-name">${skin.name}</div>`; grid.appendChild(card);
    });
}

function toggleUpgradeItem(id) { if (!upgState.isUpgrading) { if (upgState.mode !== 'skins') setUpgradeMode('skins'); const i = upgState.selectedIds.indexOf(id); if (i > -1) upgState.selectedIds.splice(i, 1); else if (upgState.selectedIds.length >= 5) return showToast('Максимум 5 скинов!'); else upgState.selectedIds.push(id); renderUpgradeArena(); renderUpgradeMyInventory(); renderUpgradeTargetPool(); } }
function clearUpgradeSelection() { if (!upgState.isUpgrading) { upgState.selectedIds = []; upgState.balanceBet = 0; document.getElementById('upg-bal-slider').value = 0; renderUpgradeArena(); renderUpgradeMyInventory(); renderUpgradeTargetPool(); } }
function clearUpgradeTarget() { if (!upgState.isUpgrading) { upgState.targetSkin = null; renderUpgradeArena(); renderUpgradeTargetPool(); } }
function selectUpgradeByMult(m) { const s = getUpgradeInputSum(); if (!upgState.isUpgrading && s > 0) { const c = ALL_SKINS.filter(x => x.basePrice >= s * m).sort((a, b) => a.basePrice - b.basePrice); if (c.length) { upgState.targetSkin = c[0]; renderUpgradeArena(); renderUpgradeTargetPool(); } } else showToast('Сначала выберите ставку!'); }
function selectUpgradeByChance(p) { const s = getUpgradeInputSum(); if (!upgState.isUpgrading && s > 0) { const d = (s * 92) / p, c = ALL_SKINS.filter(x => x.basePrice > s).sort((a, b) => Math.abs(a.basePrice - d) - Math.abs(b.basePrice - d)); if (c.length) { upgState.targetSkin = c[0]; renderUpgradeArena(); renderUpgradeTargetPool(); } } else showToast('Сначала выберите ставку!'); }

function startUpgrade() {
    if (upgState.isUpgrading || !upgState.targetSkin) return;
    const chance = calculateUpgradeChance(getUpgradeInputSum(), upgState.targetSkin.basePrice); if (chance <= 0) return;
    if (upgState.mode === 'balance') { if (state.balance < upgState.balanceBet - 0.001) return showToast('Недостаточно средств!'); state.balance = Math.max(0, Number((state.balance - upgState.balanceBet).toFixed(2))); saveState(); }
    const stopAngle = Math.random() * 360, span = (chance / 100) * 360, startDeg = upgState.sectorOffsetDeg, endDeg = (startDeg + span) % 360;
    const isWin = startDeg < endDeg ? (stopAngle >= startDeg && stopAngle <= endDeg) : (stopAngle >= startDeg || stopAngle <= endDeg);
    upgState.isUpgrading = true; document.getElementById('btn-start-upgrade').disabled = true; SoundEngine.scheduleTicks(3600);
    const ptr = document.getElementById('upg-pointer-orbit'); ptr.style.transition = 'none'; ptr.style.transform = 'rotate(0deg)';
    requestAnimationFrame(() => requestAnimationFrame(() => { ptr.style.transition = 'transform 3.6s cubic-bezier(0.14, 0.86, 0.24, 1)'; ptr.style.transform = `rotate(${360 * 6 + stopAngle}deg)`; }));
    setTimeout(() => {
        if (upgState.mode === 'skins') { const u = new Set(upgState.selectedIds); state.inventory = state.inventory.filter(i => !u.has(i.instanceId)); upgState.selectedIds = []; }
        else { upgState.balanceBet = Math.min(upgState.balanceBet, state.balance); document.getElementById('upg-bal-slider').max = state.balance.toFixed(2); document.getElementById('upg-bal-slider').value = upgState.balanceBet; }
        if (isWin) { const won = { ...upgState.targetSkin, price: upgState.targetSkin.basePrice, instanceId: Date.now() + '_upg_' + Math.random().toString(36).substring(2, 6) }; state.inventory.unshift(won); state.stats.upgradesWon++; SoundEngine.playWin(true); addExperience(45, won); pushLiveDrop(won, 'Вы (Апгрейд)'); showToast(`🎉 Успех! Получен ${won.name}`); }
        else { SoundEngine.playLose(); addExperience(12); showToast('💥 Неудача! Ставка сгорела.'); }
        upgState.isUpgrading = false; saveState(); renderUpgradeArena(); renderUpgradeMyInventory(); renderUpgradeTargetPool();
    }, 3750);
}
const SoundEngine = {
    ctx: null,
    init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); },
    playTick(p = 620) { if (!state.soundEnabled) return; this.init(); const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(p, this.ctx.currentTime); o.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.045); g.gain.setValueAtTime(0.12, this.ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.045); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + 0.05); },
    playBoom() { if (!state.soundEnabled) return; this.init(); const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(140, this.ctx.currentTime); o.frequency.exponentialRampToValueAtTime(32, this.ctx.currentTime + 0.45); g.gain.setValueAtTime(0.28, this.ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.46); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + 0.48); },
    playWin(r = false) { if (!state.soundEnabled) return; this.init(); const n = r ? [523.25, 659.25, 783.99, 1046.50] : [440, 554.37, 659.25]; n.forEach((f, i) => { const o = this.ctx.createOscillator(), g = this.ctx.createGain(), s = this.ctx.currentTime + i * 0.09; o.type = 'sine'; o.frequency.setValueAtTime(f, s); g.gain.setValueAtTime(0.15, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.35); o.connect(g); g.connect(this.ctx.destination); o.start(s); o.stop(s + 0.36); }); },
    playLose() { if (!state.soundEnabled) return; this.init(); const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(190, this.ctx.currentTime); o.frequency.linearRampToValueAtTime(85, this.ctx.currentTime + 0.35); g.gain.setValueAtTime(0.12, this.ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.36); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + 0.37); },
    scheduleTicks(ms) { let e = 0, d = 55; const s = () => { if (e < ms - 120) { this.playTick(580 + Math.random() * 140); e += d; d = Math.min(340, d * 1.075); setTimeout(s, d); } }; s(); }
};
function toggleSound() { state.soundEnabled = !state.soundEnabled; if (state.soundEnabled) SoundEngine.playTick(750); saveState(); showToast(state.soundEnabled ? '🔊 Звук включён' : '🔇 Звук выключен'); }
function addExperience(xp, item = null) { state.xp += xp; while (state.xp >= state.level * 100) { state.xp -= state.level * 100; state.level++; const r = Number((state.level * 25 + Math.floor(Math.random() * 35)).toFixed(2)); state.balance = Number((state.balance + r).toFixed(2)); showToast(`⭐ Уровень ${state.level}! Награда: +${formatMoney(r)}`); } if (item && (!state.stats.bestDrop || item.price > state.stats.bestDrop.price)) state.stats.bestDrop = { name: item.name, price: item.price }; saveState(); }
function openMailModal() { state.unreadMail = false; saveState(); document.getElementById('mail-my-id').textContent = state.playerId; renderMailList(); document.getElementById('mail-modal').classList.add('open'); }
function renderMailList() { const l = document.getElementById('mail-messages-list'); l.innerHTML = ''; if (!state.mail.length) { l.innerHTML = '<div style="color:#8b95b0;font-size:12px;">Писем пока нет</div>'; return; } state.mail.forEach(m => { const e = document.createElement('div'); e.className = 'mail-msg-card'; const i = m.type === 'in'; e.innerHTML = `<div class="mail-msg-top"><span>${i ? '📥 От: ' + m.from : '📤 Кому: ' + m.to}</span><span class="${i ? 'text-green' : ''}">${i ? '+' : '-'}${formatMoney(m.amount)}</span></div><div style="color:#8b95b0;">${m.note} • ${m.date}</div>`; l.appendChild(e); }); }
function sendMoneyByMail() { const to = document.getElementById('mail-target-id').value.trim().toUpperCase(), amt = Number(parseFloat(document.getElementById('mail-send-amount').value).toFixed(2)), note = document.getElementById('mail-send-note').value.trim() || 'Перевод игроку'; if (!to || to === state.playerId) return showToast('Укажите корректный ID другого игрока!'); if (isNaN(amt) || amt < 1 || amt > state.balance) return showToast('Неверная сумма или недостаточно средств!'); state.balance = Number((state.balance - amt).toFixed(2)); const date = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); state.mail.unshift({ id: Date.now(), type: 'out', from: state.playerId, to, amount: amt, note, date }); const raw = localStorage.getItem('caseit_global_transfers'), arr = raw ? JSON.parse(raw) : []; arr.push({ from: state.playerId, to, amount: amt, note, date, claimedBy: [] }); localStorage.setItem('caseit_global_transfers', JSON.stringify(arr)); document.getElementById('mail-send-amount').value = ''; document.getElementById('mail-send-note').value = ''; SoundEngine.playWin(false); saveState(); renderMailList(); showToast(`✉️ Отправлено ${formatMoney(amt)} на ID ${to}`); }
function openProfileModal() { document.getElementById('prof-player-id').textContent = state.playerId; document.getElementById('prof-lvl-num').textContent = state.level; document.getElementById('prof-xp-text').textContent = `${state.xp} / ${state.level * 100} XP`; document.getElementById('stat-cases-opened').textContent = state.stats.casesOpened; document.getElementById('stat-upgrades-won').textContent = state.stats.upgradesWon; document.getElementById('stat-best-drop').textContent = state.stats.bestDrop ? `${state.stats.bestDrop.name} (${formatMoney(state.stats.bestDrop.price)})` : 'Пока нет'; document.getElementById('profile-modal').classList.add('open'); }
function copyPlayerId() { navigator.clipboard?.writeText(state.playerId); showToast(`📋 ID скопирован: ${state.playerId}`); }
function openPromoModal() { document.getElementById('promo-code-input').value = ''; document.getElementById('promo-modal').classList.add('open'); }
function closeSubModal(id) { document.getElementById(id).classList.remove('open'); }
const PROMO_CODES = { 'CASEIT': 50, 'DAIWER': 100, 'START': 25, 'GOLD': 250 };
function redeemPromoCode() { const c = document.getElementById('promo-code-input').value.trim().toUpperCase(); if (!c || state.usedPromos.includes(c)) return showToast(c ? 'Уже использован!' : 'Введите код!'); if (!PROMO_CODES[c]) { SoundEngine.playLose(); return showToast('❌ Неверный код!'); } state.balance = Number((state.balance + PROMO_CODES[c]).toFixed(2)); state.usedPromos.push(c); SoundEngine.playWin(true); saveState(); closeSubModal('promo-modal'); showToast(`🎉 Промокод ${c}: +${formatMoney(PROMO_CODES[c])}`); }
function resetFullProgress() { if (confirm('Сбросить весь прогресс до начального?')) { localStorage.removeItem('caseit_save_v3'); location.reload(); } }
const BOT_NAMES = ['S1mple_Fan', 'KiberKot', 'ShadowPlay', 'LuckyStrike', 'ProGamer', 'Viper99', 'GhostRider'];
function pushLiveDrop(s, u) { const t = document.getElementById('live-drop-track'); if (!t || !s) return; const p = s.price !== undefined ? s.price : s.basePrice; const e = document.createElement('div'); e.className = 'live-item'; e.style.borderBottomColor = s.rarity.color; e.innerHTML = `${s.svg}<div class="live-item-info"><div class="live-item-name">${s.name}</div><div class="live-item-user">${u} • ${formatMoney(p)}</div></div>`; t.prepend(e); if (t.children.length > 14) t.lastElementChild.remove(); }
function startLiveFeed() { for (let i = 0; i < 8; i++) pushLiveDrop(ALL_SKINS[Math.floor(Math.random() * ALL_SKINS.length)], BOT_NAMES[i % BOT_NAMES.length]); setInterval(() => pushLiveDrop(ALL_SKINS[Math.floor(Math.random() * ALL_SKINS.length)], BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)]), 3500); }
