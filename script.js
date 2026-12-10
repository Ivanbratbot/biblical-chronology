const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

let events = [];
let currentEventIndex = 0;
let placedEvents = [];
let lives = 5;
let perfectMode = false;

// Уровни игрока
const levels = [
    { min: 0, max: 5, name: 'Адам и Ева' },
    { min: 6, max: 10, name: 'Падший ангел' },
    { min: 11, max: 15, name: 'Ангел' },
    { min: 16, max: 20, name: 'Архангел' },
    { min: 21, max: 25, name: 'Серафим и херувим' },
    { min: 26, max: 30, name: 'Библеист' }
];

// Загрузка событий
async function loadEvents() {
    try {
        const response = await fetch('data/events.json');
        const allEvents = await response.json();
        events = shuffleArray([...allEvents]);
    } catch (error) {
        console.error('Ошибка загрузки событий:', error);
    }
}

// Перемешивание массива
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Начало игры
function startGame(isPerfect = false) {
    perfectMode = isPerfect;
    currentEventIndex = 0;
    placedEvents = [];
    lives = 5;
    
    loadEvents().then(() => {
        showScreen('game-screen');
        updateGameUI();
    });
}

// Показать экран
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Обновить игровой интерфейс
function updateGameUI() {
    if (currentEventIndex >= events.length || lives <= 0) {
        endGame();
        return;
    }

    const currentEvent = events[currentEventIndex];
    
    document.getElementById('current-round').textContent = currentEventIndex + 1;
    document.getElementById('event-number').textContent = currentEventIndex + 1;
    document.getElementById('event-title').textContent = currentEvent.event;
    document.getElementById('event-hint').textContent = currentEvent.hint || '';
    
    updateLives();
    renderTimeline();
    renderSlots();
}

// Обновить жизни
function updateLives() {
    const hearts = '❤️'.repeat(lives) + '🖤'.repeat(5 - lives);
    document.getElementById('lives').textContent = hearts;
}

// Отрисовать таймлайн
function renderTimeline() {
    const container = document.getElementById('placed-events');
    container.innerHTML = '';
    
    placedEvents.forEach((event, index) => {
        const div = document.createElement('div');
        div.className = 'placed-event';
        div.textContent = event.event;
        div.style.left = `${(index / (events.length - 1)) * 100}%`;
        container.appendChild(div);
    });
}

// Отрисовать слоты
function renderSlots() {
    const container = document.getElementById('slots-container');
    container.innerHTML = '';
    
    const totalSlots = events.length;
    
    for (let i = 0; i < totalSlots; i++) {
        const slot = document.createElement('div');
        slot.className = 'slot';
        slot.dataset.position = i + 1;
        
        if (isSlotFilled(i)) {
            slot.classList.add('filled');
        } else {
            slot.addEventListener('click', () => placeEvent(i));
        }
        
        container.appendChild(slot);
    }
}

// Проверить, заполнен ли слот
function isSlotFilled(position) {
    return placedEvents.some((event, index) => index === position);
}

// Разместить событие
function placeEvent(position) {
    const currentEvent = events[currentEventIndex];
    const correctPosition = getCorrectPosition(currentEvent);
    
    placedEvents.splice(position, 0, currentEvent);
    currentEventIndex++;
    
    if (position === correctPosition) {
        // Правильно
        showFeedback(true);
    } else {
        // Неправильно
        lives--;
        showFeedback(false);
        
        if (lives <= 0) {
            setTimeout(() => endGame(), 1000);
            return;
        }
    }
    
    setTimeout(() => updateGameUI(), 1000);
}

// Получить правильную позицию
function getCorrectPosition(event) {
    const sortedEvents = [...events].sort((a, b) => a.year - b.year);
    return sortedEvents.findIndex(e => e.id === event.id);
}

// Показать обратную связь
function showFeedback(isCorrect) {
    const slots = document.querySelectorAll('.slot');
    const lastPlacedIndex = placedEvents.length - 1;
    
    if (slots[lastPlacedIndex]) {
        slots[lastPlacedIndex].classList.add(isCorrect ? 'correct' : 'incorrect');
    }
}

// Конец игры
function endGame() {
    const roundsSurvived = currentEventIndex;
    const level = getLevel(roundsSurvived);
    
    document.getElementById('rounds-survived').textContent = roundsSurvived;
    document.getElementById('player-level').textContent = level.name;
    
    showScreen('result-screen');
    
    // Отправить результат боту
    if (tg.initData) {
        tg.sendData(JSON.stringify({ 
            rounds: roundsSurvived,
            level: level.name,
            perfect: perfectMode && roundsSurvived === 30
        }));
    }
}

// Получить уровень
function getLevel(rounds) {
    return levels.find(level => rounds >= level.min && rounds <= level.max) || levels[0];
}

// Обработчики кнопок
document.getElementById('start-btn').addEventListener('click', () => startGame(false));
document.getElementById('retry-btn').addEventListener('click', () => startGame(false));
document.getElementById('perfect-btn').addEventListener('click', () => startGame(true));

// Инициализация
showScreen('start-screen');
