const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

let events = [];
let correctOrder = [];

async function loadEvents() {
    try {
        const response = await fetch('data/events.json');
        const allEvents = await response.json();
        events = shuffleArray([...allEvents]).slice(0, 5);
        correctOrder = [...events].sort((a, b) => a.year - b.year);
        renderEvents();
    } catch (error) {
        console.error('Ошибка загрузки:', error);
    }
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function renderEvents() {
    const list = document.getElementById('events-list');
    list.innerHTML = '';
    
    events.forEach((event) => {
        const li = document.createElement('li');
        li.dataset.id = event.id;
        li.innerHTML = `
            <span class="drag-handle">☰</span>
            <span class="event-text">${event.event}</span>
        `;
        list.appendChild(li);
    });
    
    Sortable.create(list, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        onEnd: () => document.getElementById('result').classList.add('hidden')
    });
}

function checkOrder() {
    const listItems = document.querySelectorAll('#events-list li');
    const currentOrder = Array.from(listItems).map(li => parseInt(li.dataset.id));
    const correctIds = correctOrder.map(e => e.id);
    
    const resultDiv = document.getElementById('result');
    resultDiv.classList.remove('hidden');
    
    if (JSON.stringify(currentOrder) === JSON.stringify(correctIds)) {
        resultDiv.className = 'result success';
        resultDiv.textContent = '🎉 Правильно!';
        if (tg.initData) {
            tg.sendData(JSON.stringify({ success: true, score: 100 }));
        }
    } else {
        resultDiv.className = 'result error';
        resultDiv.textContent = '❌ Неправильно. Попробуйте ещё раз!';
        setTimeout(showCorrectOrder, 1500);
    }
}

function showCorrectOrder() {
    const list = document.getElementById('events-list');
    list.innerHTML = '';
    correctOrder.forEach(event => {
        const li = document.createElement('li');
        li.dataset.id = event.id;
        li.style.background = '#d4edda';
        li.style.borderColor = '#c3e6cb';
        li.innerHTML = `
            <span class="drag-handle">✓</span>
            <span class="event-text">${event.event}</span>
        `;
        list.appendChild(li);
    });
}

function resetGame() {
    events = shuffleArray([...correctOrder]);
    renderEvents();
    document.getElementById('result').classList.add('hidden');
}

document.getElementById('check-btn').addEventListener('click', checkOrder);
document.getElementById('reset-btn').addEventListener('click', resetGame);

loadEvents();
