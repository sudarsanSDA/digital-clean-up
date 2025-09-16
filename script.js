document.addEventListener('DOMContentLoaded', () => {

    // === DATA: ITEMS & LEVELS ===
    const ICONS = {
        FILE: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="#007bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="#007bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        PHOTO: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" stroke="#28a745" stroke-width="2"/><circle cx="8.5" cy="8.5" r="1.5" fill="#28a745"/><path d="M21 15l-5-5L5 21" stroke="#28a745" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        BAD_APP: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a10 10 0 100 20 10 10 0 000-20z" fill="#dc3545"/><path d="M15.536 8.464a5 5 0 00-7.072 0m7.072 7.072a5 5 0 01-7.072 0M12 12h.01" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        JUNK: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 9l-1.995 11.346A2 2 0 0116.035 22h-8.07a2 2 0 01-1.97-1.654L4 9" stroke="#6c757d" stroke-width="2" stroke-linecap="round"/><path d="M2 5h20m-14 0V3.6a.6.6 0 01.6-.6h4.8a.6.6 0 01.6.6V5" stroke="#6c757d" stroke-width="2"/></svg>'
    };

    const levels = [
        [{ id: 101, name: 'Homework.docx', type: 'safe', target: 'folders-container', icon: ICONS.FILE }, { id: 102, name: 'FreeGames.exe', type: 'unsafe', target: 'trash-can', icon: ICONS.BAD_APP }, { id: 103, name: 'FamilyTrip.jpg', type: 'safe', target: 'folders-container', icon: ICONS.PHOTO }, { id: 104, name: 'Temp_2384.tmp', type: 'unsafe', target: 'trash-can', icon: ICONS.JUNK }],
        [{ id: 201, name: 'Project.pptx', type: 'safe', target: 'folders-container', icon: ICONS.FILE }, { id: 202, name: 'Cat_Photo.png', type: 'safe', target: 'folders-container', icon: ICONS.PHOTO }, { id: 203, name: 'ClickMe.url', type: 'unsafe', target: 'trash-can', icon: ICONS.BAD_APP }, { id: 204, name: 'Grandma.jpg', type: 'safe', target: 'folders-container', icon: ICONS.PHOTO }, { id: 205, name: 'InstallNow.dmg', type: 'unsafe', target: 'trash-can', icon: ICONS.BAD_APP }, { id: 206, name: 'cookie_log.txt', type: 'unsafe', target: 'trash-can', icon: ICONS.JUNK },],
        [{ id: 301, name: 'BookReport.pdf', type: 'safe', target: 'folders-container', icon: ICONS.FILE }, { id: 302, name: 'ad_tracker.dat', type: 'unsafe', target: 'trash-can', icon: ICONS.JUNK }, { id: 303, name: 'Art.psd', type: 'safe', target: 'folders-container', icon: ICONS.FILE }, { id: 304, name: 'DogPark.mov', type: 'safe', target: 'folders-container', icon: ICONS.PHOTO }, { id: 305, name: 'CoolGamez.zip', type: 'unsafe', target: 'trash-can', icon: ICONS.BAD_APP },],
        [...Array(2).fill(null).map((_, i) => ({ id: 400 + i, name: `cache_${i}.tmp`, type: 'unsafe', target: 'trash-can', icon: ICONS.JUNK })), { id: 407, name: 'ScienceFair.jpg', type: 'safe', target: 'folders-container', icon: ICONS.PHOTO }, { id: 408, name: 'NotAVirus.exe', type: 'unsafe', target: 'trash-can', icon: ICONS.BAD_APP }, { id: 409, name: 'MyDrawing.png', type: 'safe', target: 'folders-container', icon: ICONS.PHOTO },]
    ];

    // === GAME STATE ===
    let state = { currentLevel: 0, score: 0, itemsToClean: 0 };
    let draggedItem = null, touchClone = null, currentDropZone = null;

    // === DOM ELEMENTS ===
    const getEl = (id) => document.getElementById(id);
    const screens = { intro: getEl('intro-screen'), game: getEl('game-screen'), results: getEl('results-screen') };
    const levelDisplay = getEl('level-display');
    const itemsCountEl = getEl('items-count');
    const itemGrid = getEl('item-grid');
    const dropZones = Array.from(document.querySelectorAll('.drop-zone'));
    const bonusRoundEl = getEl('bonus-round');

    // === DRAG & DROP LOGIC (MOUSE) ===
    function onDragStart(e) { draggedItem = e.currentTarget; setTimeout(() => e.target.classList.add('dragging'), 0); }
    function onDragEnd(e) { e.target.classList.remove('dragging'); draggedItem = null; }
    function onDragOver(e) { e.preventDefault(); this.classList.add('drag-over'); }
    function onDragLeave(e) { this.classList.remove('drag-over'); }
    function onDrop(e) { e.preventDefault(); this.classList.remove('drag-over'); if (!draggedItem || this === getEl('item-source')) return; handleDrop(this.id === draggedItem.dataset.target, draggedItem); }

    // === DRAG & DROP LOGIC (TOUCH) ===
    function onTouchStart(e) {
        if (e.target.classList.contains('item')) {
            draggedItem = e.target;
            draggedItem.classList.add('dragging');
            touchClone = draggedItem.cloneNode(true);
            touchClone.classList.add('touch-clone');
            document.body.appendChild(touchClone);
            const touch = e.touches[0];
            moveClone(touch.clientX, touch.clientY);
            window.addEventListener('touchmove', onTouchMove, { passive: false });
            window.addEventListener('touchend', onTouchEnd);
        }
    }
    function onTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        moveClone(touch.clientX, touch.clientY);
        const elementUnder = document.elementFromPoint(touch.clientX, touch.clientY);
        const newDropZone = elementUnder ? elementUnder.closest('.drop-zone') : null;
        if (newDropZone !== currentDropZone) {
            if (currentDropZone) currentDropZone.classList.remove('drag-over');
            if (newDropZone && newDropZone.id !== 'item-source') newDropZone.classList.add('drag-over');
            currentDropZone = newDropZone;
        }
    }
    function onTouchEnd() {
        if (currentDropZone) {
            currentDropZone.classList.remove('drag-over');
            handleDrop(currentDropZone.id === draggedItem.dataset.target, draggedItem);
        }
        draggedItem.classList.remove('dragging');
        document.body.removeChild(touchClone);
        draggedItem = null; touchClone = null; currentDropZone = null;
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
    }
    function moveClone(x, y) { if (touchClone) { touchClone.style.left = `${x - touchClone.offsetWidth / 2}px`; touchClone.style.top = `${y - touchClone.offsetHeight / 2}px`; } }

    // === GAME LOGIC ===
    function handleDrop(isCorrect, item) {
        if (isCorrect) {
            state.score += 10;
            item.classList.add('correct-drop');
            setTimeout(() => { item.remove(); checkLevelProgress(); }, 300);
        } else {
            state.score = Math.max(0, state.score - 5);
            item.classList.add('incorrect-drop');
            setTimeout(() => item.classList.remove('incorrect-drop'), 500);
        }
    }
    function checkLevelProgress() { state.itemsToClean--; updateUI(); if (state.itemsToClean === 0) { if (state.currentLevel < levels.length - 1) { state.currentLevel++; loadLevel(); } else { startBonusRound(); } } }
    function startBonusRound() {
        itemGrid.innerHTML = ''; getEl('item-source').style.display = 'none'; getEl('drop-targets').style.display = 'none'; bonusRoundEl.classList.remove('hidden');
        document.querySelectorAll('.bonus-btn').forEach(btn => { btn.onclick = (e) => { e.target.disabled = true; e.target.textContent = 'Done!'; state.score += 25; if (Array.from(document.querySelectorAll('.bonus-btn')).every(b => b.disabled)) { setTimeout(showResultsScreen, 500); } }; });
    }
    function loadLevel() {
        levelDisplay.textContent = `Level ${state.currentLevel + 1}`;
        const currentItems = levels[state.currentLevel];
        state.itemsToClean = currentItems.length;
        itemGrid.innerHTML = '';
        currentItems.forEach(itemData => {
            const itemEl = document.createElement('div');
            itemEl.className = 'item';
            itemEl.draggable = true;
            itemEl.dataset.id = itemData.id;
            itemEl.dataset.target = itemData.target;
            itemEl.innerHTML = `${itemData.icon}<span>${itemData.name}</span>`;

            // Add mouse listeners directly to the item for desktop
            itemEl.addEventListener('dragstart', onDragStart);
            itemEl.addEventListener('dragend', onDragEnd);

            itemGrid.appendChild(itemEl);
        });
        updateUI();
    }
    function updateUI() { itemsCountEl.textContent = state.itemsToClean; }
    function showResultsScreen() {
        screens.game.classList.remove('active'); screens.results.classList.add('active');
        getEl('results-score').innerHTML = `You earned <strong>${state.score}</strong> Points!`;
        let message = '';
        if (state.score >= 150) message = "Perfectly organized! You're a true Digital Cleaner Pro!";
        else if (state.score >= 100) message = "Great job! Your digital space is sparkling clean and secure.";
        else message = "Good work! Keep practicing to become a cleaning expert.";
        getEl('results-message').textContent = message;
    }
    function startGame() { screens.intro.classList.remove('active'); screens.game.classList.add('active'); loadLevel(); }

    // === INITIALIZATION ===
    getEl('start-game-btn').addEventListener('click', startGame);
    getEl('play-again-btn').addEventListener('click', () => location.reload());

    // Setup listeners for drop zones (works for both mouse and touch logic)
    dropZones.forEach(zone => { zone.addEventListener('dragover', onDragOver); zone.addEventListener('dragleave', onDragLeave); zone.addEventListener('drop', onDrop); });

    // Setup listener for touch events on the item container
    itemGrid.addEventListener('touchstart', onTouchStart, { passive: false });
});