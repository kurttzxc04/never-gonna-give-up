// ===== Global Variables =====
let player;
let selectedDate = null;
let currentMonth = new Date();
let tasksData = {};

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initCountdown();
    initCalendar();
    initTabs();
    loadTasksFromStorage();
});

// ===== YouTube IFrame API =====
function onYouTubeIframeAPIReady() {
    player = new YT.Player('youtubePlayer', {
        height: '100%',
        width: '100%',
        videoId: 'dQw4w9WgXcQ',
        playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 1,
            modestbranding: 1,
            rel: 0
        },
        events: {
            'onReady': onPlayerReady
        }
    });
}

function onPlayerReady(event) {
    // Video will auto-play muted
    console.log('YouTube player ready');
}

// ===== Clock Functionality =====
function initClock() {
    updateClock();
    setInterval(updateClock, 1000);
    
    const clockContainer = document.getElementById('clockContainer');
    clockContainer.addEventListener('click', openCalendar);
    clockContainer.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            openCalendar();
        }
    });
}

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;
}

// ===== Countdown Timer =====
function initCountdown() {
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

function updateCountdown() {
    const targetDate = new Date('2026-12-31T23:59:59');
    const now = new Date();
    const difference = targetDate - now;
    
    if (difference <= 0) {
        document.getElementById('daysValue').textContent = '000';
        document.getElementById('hoursValue').textContent = '00';
        document.getElementById('minutesValue').textContent = '00';
        document.getElementById('secondsValue').textContent = '00';
        return;
    }
    
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);
    
    document.getElementById('daysValue').textContent = String(days).padStart(3, '0');
    document.getElementById('hoursValue').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutesValue').textContent = String(minutes).padStart(2, '0');
    document.getElementById('secondsValue').textContent = String(seconds).padStart(2, '0');
}

// ===== Calendar Modal =====
function initCalendar() {
    const closeBtn = document.getElementById('closeModal');
    const modal = document.getElementById('calendarModal');
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskInput = document.getElementById('taskInput');
    
    closeBtn.addEventListener('click', closeCalendar);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeCalendar();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeCalendar();
    });
    
    prevBtn.addEventListener('click', () => {
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        renderCalendar();
    });
    
    nextBtn.addEventListener('click', () => {
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        renderCalendar();
    });
    
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
}

function openCalendar() {
    const modal = document.getElementById('calendarModal');
    modal.classList.add('active');
    currentMonth = new Date();
    renderCalendar();
}

function closeCalendar() {
    const modal = document.getElementById('calendarModal');
    modal.classList.remove('active');
}

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const monthDisplay = document.getElementById('currentMonth');
    
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    monthDisplay.textContent = `${monthNames[month]} ${year}`;
    
    // Remove existing date cells (keep headers)
    const existingDates = grid.querySelectorAll('.calendar-date');
    existingDates.forEach(date => date.remove());
    
    // Get first day of month and total days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Add previous month's trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayNum = daysInPrevMonth - i;
        const dateCell = createDateCell(dayNum, true, false);
        grid.appendChild(dateCell);
    }
    
    // Add current month's days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        date.setHours(0, 0, 0, 0);
        
        const isToday = date.getTime() === today.getTime();
        const isPast = date < today;
        const dateCell = createDateCell(day, false, isToday, isPast, date);
        grid.appendChild(dateCell);
    }
    
    // Add next month's leading days to fill grid
    const totalCells = grid.children.length - 7; // Subtract headers
    const remainingCells = 42 - totalCells; // 6 rows * 7 days
    for (let day = 1; day <= remainingCells; day++) {
        const dateCell = createDateCell(day, true, false);
        grid.appendChild(dateCell);
    }
}

function createDateCell(day, isOtherMonth, isToday, isPast, dateObj) {
    const cell = document.createElement('div');
    cell.className = 'calendar-date';
    
    if (isOtherMonth) cell.classList.add('other-month');
    if (isToday) cell.classList.add('today');
    if (isPast) cell.classList.add('past');
    
    const numberDiv = document.createElement('div');
    numberDiv.className = 'calendar-date-number';
    numberDiv.textContent = day;
    cell.appendChild(numberDiv);
    
    if (!isOtherMonth && dateObj) {
        const dateKey = formatDateKey(dateObj);
        const indicators = document.createElement('div');
        indicators.className = 'calendar-date-indicators';
        
        if (tasksData[dateKey]) {
            const hasCompleted = tasksData[dateKey].some(t => t.completed);
            const hasIncomplete = tasksData[dateKey].some(t => !t.completed);
            
            if (hasCompleted) {
                const dot = document.createElement('div');
                dot.className = 'task-indicator completed';
                indicators.appendChild(dot);
            }
            
            if (hasIncomplete) {
                const dot = document.createElement('div');
                dot.className = 'task-indicator incomplete';
                indicators.appendChild(dot);
            }
        }
        
        cell.appendChild(indicators);
        
        cell.addEventListener('click', () => selectDate(dateObj));
    }
    
    return cell;
}

function selectDate(date) {
    selectedDate = date;
    
    // Update UI
    document.querySelectorAll('.calendar-date').forEach(cell => {
        cell.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    // Update task panel
    const dateKey = formatDateKey(date);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    document.getElementById('taskDateHeader').textContent = 
        `Tasks for ${monthNames[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    
    renderTasks();
}

// ===== Task Management =====
function addTask() {
    const input = document.getElementById('taskInput');
    const taskText = input.value.trim();
    
    if (!taskText || !selectedDate) return;
    
    const dateKey = formatDateKey(selectedDate);
    
    if (!tasksData[dateKey]) {
        tasksData[dateKey] = [];
    }
    
    tasksData[dateKey].push({
        id: generateId(),
        text: taskText,
        completed: false
    });
    
    input.value = '';
    saveTasksToStorage();
    renderTasks();
    renderCalendar();
}

function toggleTask(dateKey, taskId) {
    const task = tasksData[dateKey].find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        renderCalendar();
    }
}

function deleteTask(dateKey, taskId) {
    tasksData[dateKey] = tasksData[dateKey].filter(t => t.id !== taskId);
    if (tasksData[dateKey].length === 0) {
        delete tasksData[dateKey];
    }
    saveTasksToStorage();
    renderTasks();
    renderCalendar();
}

function renderTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = '';
    
    if (!selectedDate) {
        taskList.innerHTML = '<p style="color: var(--text-muted); text-align: center;">Select a date to view tasks</p>';
        return;
    }
    
    const dateKey = formatDateKey(selectedDate);
    const tasks = tasksData[dateKey] || [];
    
    if (tasks.length === 0) {
        taskList.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No tasks for this date</p>';
        return;
    }
    
    tasks.forEach(task => {
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        
        const checkbox = document.createElement('div');
        checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
        checkbox.addEventListener('click', () => toggleTask(dateKey, task.id));
        
        const text = document.createElement('div');
        text.className = `task-text ${task.completed ? 'completed' : ''}`;
        text.textContent = task.text;
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.addEventListener('click', () => deleteTask(dateKey, task.id));
        
        taskItem.appendChild(checkbox);
        taskItem.appendChild(text);
        taskItem.appendChild(deleteBtn);
        taskList.appendChild(taskItem);
    });
}

// ===== Active Tabs Feature (Mock) =====
function initTabs() {
    const addBtn = document.getElementById('addTabBtn');
    addBtn.addEventListener('click', addMockTab);
    
    // Add some default mock tabs
    const defaultTabs = [
        'YouTube - Never Gonna Give You Up',
        'GitHub - Project Repository',
        'Stack Overflow - JavaScript Help',
        'MDN Web Docs - Web APIs',
        'Google Calendar'
    ];
    
    defaultTabs.forEach(title => addTabToList(title));
}

function addMockTab() {
    const titles = [
        'New Tab - Browser',
        'Documentation - Reading',
        'Music - Spotify',
        'Email - Inbox',
        'Social Media - Updates',
        'News - Latest Headlines',
        'Shopping - Cart'
    ];
    
    const randomTitle = titles[Math.floor(Math.random() * titles.length)];
    addTabToList(randomTitle);
}

function addTabToList(title) {
    const tabsList = document.getElementById('tabsList');
    
    const tabItem = document.createElement('div');
    tabItem.className = 'tab-item';
    
    const tabTitle = document.createElement('div');
    tabTitle.className = 'tab-title';
    tabTitle.textContent = title;
    tabTitle.title = title; // Show full title on hover
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'tab-remove';
    removeBtn.innerHTML = '×';
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        tabItem.style.animation = 'slideOutLeft 0.3s ease-out';
        setTimeout(() => tabItem.remove(), 300);
    });
    
    tabItem.appendChild(tabTitle);
    tabItem.appendChild(removeBtn);
    tabsList.appendChild(tabItem);
}

// ===== Utility Functions =====
function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ===== LocalStorage Functions =====
function saveTasksToStorage() {
    try {
        localStorage.setItem('tasksData', JSON.stringify(tasksData));
    } catch (e) {
        console.error('Failed to save tasks to localStorage:', e);
    }
}

function loadTasksFromStorage() {
    try {
        const stored = localStorage.getItem('tasksData');
        if (stored) {
            tasksData = JSON.parse(stored);
        }
    } catch (e) {
        console.error('Failed to load tasks from localStorage:', e);
        tasksData = {};
    }
}

// Add CSS animation for tab removal
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutLeft {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-100px);
        }
    }
`;
document.head.appendChild(style);
