// StudyCal - Plain JavaScript Application
// No Node.js required - runs directly in browser

// ============================================
// State Management
// ============================================
let currentUser = null;

// ============================================
// Utility Functions
// ============================================

// Show a specific page and hide others
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show requested page
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
    }
}

// Show error message
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorElement.classList.add('hidden');
        }, 5000);
    }
}

// Show success message
function showSuccess(elementId, message) {
    const successElement = document.getElementById(elementId);
    if (successElement) {
        successElement.textContent = message;
        successElement.classList.remove('hidden');
        
        setTimeout(() => {
            successElement.classList.add('hidden');
        }, 5000);
    }
}

// Hide error message
function hideError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.classList.add('hidden');
    }
}

// Hide success message
function hideSuccess(elementId) {
    const successElement = document.getElementById(elementId);
    if (successElement) {
        successElement.classList.add('hidden');
    }
}

// Save user to localStorage
function saveUser(user) {
    localStorage.setItem('studyCalendarUser', JSON.stringify(user));
    currentUser = user;
}

// Load user from localStorage
function loadUser() {
    const savedUser = localStorage.getItem('studyCalendarUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            return currentUser;
        } catch (e) {
            console.error('Error loading user:', e);
            return null;
        }
    }
    return null;
}

// Remove user from localStorage
function clearUser() {
    localStorage.removeItem('studyCalendarUser');
    currentUser = null;
}

// ============================================
// Authentication Functions
// ============================================

// Handle login form submission
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const loginBtn = document.getElementById('login-btn');
    
    hideError('login-error');
    
    // Validate inputs
    if (!email || !password) {
        showError('login-error', 'Please fill in all fields.');
        return;
    }
    
    // Check if user exists in localStorage
    const storedUsers = JSON.parse(localStorage.getItem('studyCalendarUsers') || '[]');
    const user = storedUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Login successful
        loginBtn.disabled = true;
        loginBtn.textContent = 'Logging in...';
        
        // Simulate network delay
        setTimeout(() => {
            saveUser({
                name: user.name,
                email: user.email,
                id: user.id
            });
            
            loginBtn.disabled = false;
            loginBtn.textContent = 'Log In';
            
            // Redirect to dashboard
            updateDashboard();
            showPage('dashboard-page');
            
            // Start notification system
            startNotificationSystem();
        }, 1000);
    } else {
        showError('login-error', 'Invalid email or password. Please try again.');
    }
});

// Handle register form submission
document.getElementById('register-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const registerBtn = document.getElementById('register-btn');
    
    hideError('register-error');
    
    // Validate inputs
    if (!name || !email || !password) {
        showError('register-error', 'Please fill in all fields.');
        return;
    }
    
    if (password.length < 6) {
        showError('register-error', 'Password must be at least 6 characters long.');
        return;
    }
    
    // Check if email already exists
    const storedUsers = JSON.parse(localStorage.getItem('studyCalendarUsers') || '[]');
    const existingUser = storedUsers.find(u => u.email === email);
    
    if (existingUser) {
        showError('register-error', 'An account with this email already exists. Please login instead.');
        return;
    }
    
    // Create new user
    registerBtn.disabled = true;
    registerBtn.textContent = 'Creating account...';
    
    // Simulate network delay
    setTimeout(() => {
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password, // In real app, this should be hashed
            createdAt: new Date().toISOString()
        };
        
        storedUsers.push(newUser);
        localStorage.setItem('studyCalendarUsers', JSON.stringify(storedUsers));
        
        registerBtn.disabled = false;
        registerBtn.textContent = 'Sign Up';
        
        // Auto-login after registration
        saveUser({
            name: newUser.name,
            email: newUser.email,
            id: newUser.id
        });
        
        updateDashboard();
        showPage('dashboard-page');
    }, 1000);
});

// Handle reset password form submission
document.getElementById('reset-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const email = document.getElementById('reset-email').value.trim();
    const password = document.getElementById('reset-password').value;
    const confirmPassword = document.getElementById('reset-confirm-password').value;
    const resetBtn = document.getElementById('reset-btn');

    hideError('reset-error');
    hideSuccess('reset-success');

    if (!email || !password || !confirmPassword) {
        showError('reset-error', 'Please fill in all fields.');
        return;
    }

    if (password.length < 6) {
        showError('reset-error', 'Password must be at least 6 characters long.');
        return;
    }

    if (password !== confirmPassword) {
        showError('reset-error', 'Passwords do not match.');
        return;
    }

    const storedUsers = JSON.parse(localStorage.getItem('studyCalendarUsers') || '[]');
    const userIndex = storedUsers.findIndex(u => u.email === email);

    if (userIndex === -1) {
        showError('reset-error', 'No account was found with that email.');
        return;
    }

    resetBtn.disabled = true;
    resetBtn.textContent = 'Resetting...';

    setTimeout(() => {
        storedUsers[userIndex].password = password;
        localStorage.setItem('studyCalendarUsers', JSON.stringify(storedUsers));

        resetBtn.disabled = false;
        resetBtn.textContent = 'Reset Password';

        document.getElementById('reset-form').reset();
        showSuccess('reset-success', 'Password reset successfully. Redirecting to login...');

        setTimeout(() => {
            showPage('login-page');
        }, 1200);
    }, 1000);
});

// Handle logout
function logout() {
    clearUser();
    showPage('login-page');
}

// ============================================
// Dashboard Functions
// ============================================

function updateDashboard() {
    if (!currentUser) return;
    
    // Update user name displays
    const userNameElements = document.querySelectorAll('#user-name, #dashboard-user-name');
    userNameElements.forEach(el => {
        el.textContent = currentUser.name || 'User';
    });
    
    // Load and display user stats
    loadUserStats();
    
    // Load and display weekly report
    updateWeeklyReport();
}

function loadUserStats() {
    if (!currentUser) return;
    
    // Get user stats from localStorage
    const statsKey = `studyCalendarStats_${currentUser.id}`;
    const stats = JSON.parse(localStorage.getItem(statsKey) || '{}');
    
    // Update stats display
    const statsElements = document.querySelectorAll('.grid .bg-white .text-3xl');
    if (statsElements.length >= 3) {
        statsElements[0].textContent = stats.studyHours || 0;
        statsElements[1].textContent = stats.tasksCompleted || 0;
        statsElements[2].textContent = (stats.studyStreak || 0) + ' days';
    }
}

function getWeekShortLabel(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function getWeeklyReportData() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);

    const report = {
        totalHours: 0,
        completedTasks: 0,
        scheduledTasks: 0,
        activeDays: 0,
        daily: []
    };

    for (let i = 0; i < 7; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        const tasks = getTasksForDate(date);
        const dailyHours = tasks.reduce((sum, task) => {
            if (task.startHour !== undefined && task.endHour !== undefined) {
                return sum + Math.max(0, task.endHour - task.startHour);
            }
            return sum;
        }, 0);
        const completedTasks = tasks.filter(task => task.completed).length;

        report.totalHours += dailyHours;
        report.completedTasks += completedTasks;
        report.scheduledTasks += tasks.length;
        if (tasks.length > 0) {
            report.activeDays += 1;
        }

        report.daily.push({
            day: getWeekShortLabel(date),
            date: date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
            hours: dailyHours,
            tasks: tasks.length,
            completed: completedTasks,
            isToday: date.getTime() === today.getTime()
        });
    }

    return report;
}

function updateWeeklyReport() {
    if (!currentUser) return;

    const report = getWeeklyReportData();
    const weeklyHours = document.getElementById('weekly-hours');
    const weeklyTasks = document.getElementById('weekly-tasks');
    const weeklyCompleted = document.getElementById('weekly-completed');
    const weeklyDays = document.getElementById('weekly-days');
    const weeklyDaysContainer = document.getElementById('weekly-report-days');

    if (weeklyHours) weeklyHours.textContent = report.totalHours;
    if (weeklyTasks) weeklyTasks.textContent = report.scheduledTasks;
    if (weeklyCompleted) weeklyCompleted.textContent = report.completedTasks;
    if (weeklyDays) weeklyDays.textContent = report.activeDays + ' days';

    if (weeklyDaysContainer) {
        weeklyDaysContainer.innerHTML = report.daily.map(dayInfo => {
            return `
                <div class="rounded-xl p-4 text-center ${dayInfo.isToday ? 'bg-purple-50 border border-purple-200' : 'bg-slate-50'}">
                    <p class="text-xs text-gray-500">${dayInfo.day}</p>
                    <p class="text-lg font-semibold text-gray-900 mt-2">${dayInfo.hours}h</p>
                    <p class="text-xs text-gray-500">${dayInfo.tasks} tasks</p>
                    <p class="text-xs text-green-600 mt-1">${dayInfo.completed} done</p>
                </div>
            `;
        }).join('');
    }
}

function saveUserStats(stats) {
    if (!currentUser) return;
    
    const statsKey = `studyCalendarStats_${currentUser.id}`;
    localStorage.setItem(statsKey, JSON.stringify(stats));
    loadUserStats();
}

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Show loading screen initially
    const loadingScreen = document.getElementById('loading-screen');
    
    // Simulate initialization delay
    setTimeout(() => {
        // Hide loading screen
        loadingScreen.style.display = 'none';
        
        // Check if user is already logged in
        const user = loadUser();
        
        if (user) {
            // User is logged in, show dashboard
            updateDashboard();
            showPage('dashboard-page');
        } else {
            // No user logged in, show login page
            showPage('login-page');
        }

        const refreshWeeklyBtn = document.getElementById('refresh-weekly-report');
        if (refreshWeeklyBtn) {
            refreshWeeklyBtn.addEventListener('click', updateWeeklyReport);
        }
    }, 1000);
});

// ============================================
// Calendar Functionality
// ============================================

let currentCalendarDate = new Date();
let selectedCalendarDate = null;

// Course colors for visual distinction
const courseColors = {
    'Math': '#3B82F6',
    'Science': '#10B981',
    'English': '#F59E0B',
    'History': '#8B5CF6',
    'Programming': '#EF4444',
    'Language': '#EC4899',
    'Other': '#6B7280'
};

// Format date to YYYY-MM-DD
function formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Format date for display
function formatDateDisplay(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Get month name and year
function getMonthName(date) {
    const options = { year: 'numeric', month: 'long' };
    return date.toLocaleDateString('en-US', options);
}

// Get tasks for a specific date
function getTasksForDate(date) {
    if (!currentUser) return [];
    const dateKey = formatDateKey(date);
    const tasksKey = `studyCalendarTasks_${currentUser.id}_${dateKey}`;
    return JSON.parse(localStorage.getItem(tasksKey) || '[]');
}

// Save tasks for a specific date
function saveTasksForDate(date, tasks) {
    if (!currentUser) return;
    const dateKey = formatDateKey(date);
    const tasksKey = `studyCalendarTasks_${currentUser.id}_${dateKey}`;
    localStorage.setItem(tasksKey, JSON.stringify(tasks));
}

// Get hour label (12-hour format)
function getHourLabel(hour) {
    if (hour === 0) return '12:00 AM';
    if (hour === 12) return '12:00 PM';
    if (hour < 12) return `${hour}:00 AM`;
    return `${hour - 12}:00 PM`;
}

// Check if an hour slot is booked for a specific date
function isHourBooked(date, hour, excludeTaskId = null) {
    const tasks = getTasksForDate(date);
    return tasks.some(task => {
        if (task.id === excludeTaskId) return false;
        if (!task.completed && task.startHour !== undefined && task.endHour !== undefined) {
            return hour >= task.startHour && hour < task.endHour;
        }
        return false;
    });
}

// Get task for a specific hour
function getTaskForHour(date, hour) {
    const tasks = getTasksForDate(date);
    return tasks.find(task => {
        if (!task.completed && task.startHour !== undefined && task.endHour !== undefined) {
            return hour >= task.startHour && hour < task.endHour;
        }
        return false;
    });
}

// Render hourly schedule in modal
function renderHourlySchedule() {
    if (!selectedCalendarDate) return;
    
    const scheduleContainer = document.getElementById('hourly-schedule');
    if (!scheduleContainer) return;
    
    scheduleContainer.innerHTML = '';
    
    for (let hour = 0; hour < 24; hour++) {
        const task = getTaskForHour(selectedCalendarDate, hour);
        const isBooked = !!task;
        const hourLabel = getHourLabel(hour);
        
        const hourSlot = document.createElement('div');
        hourSlot.className = `flex items-center p-2 rounded-lg border transition-all cursor-pointer ${
            isBooked 
                ? 'bg-purple-50 border-purple-200 hover:bg-purple-100' 
                : 'bg-white border-gray-200 hover:bg-gray-50'
        }`;
        
        if (!isBooked) {
            hourSlot.onclick = () => assignTaskToHour(hour);
        }
        
        let content = `<div class="w-24 text-sm font-medium text-gray-700">${hourLabel}</div>`;
        
        if (isBooked && task) {
            const color = courseColors[task.course] || '#6B7280';
            content += `<div class="flex-1 flex items-center space-x-2">
                <div class="px-2 py-1 rounded text-xs font-medium" style="background-color: ${color}40; color: ${color}">
                    ${task.title} (${task.startHour}-${task.endHour}h)
                </div>
            </div>`;
        } else {
            content += `<div class="flex-1 text-sm text-gray-400 italic">Free slot - Click to assign</div>`;
        }
        
        hourSlot.innerHTML = content;
        scheduleContainer.appendChild(hourSlot);
    }
}

// Assign task to a specific hour (opens modal with pre-filled hour)
function assignTaskToHour(hour) {
    if (!selectedCalendarDate) return;
    
    // Open the main task modal
    openTaskModal(selectedCalendarDate);
    
    // Pre-fill the hour fields
    setTimeout(() => {
        const startHourSelect = document.getElementById('new-task-start-hour');
        const endHourSelect = document.getElementById('new-task-end-hour');
        
        if (startHourSelect && endHourSelect) {
            startHourSelect.value = hour;
            endHourSelect.value = Math.min(hour + 1, 23);
        }
    }, 100);
}

// Populate hour selects
function populateHourSelects() {
    const startHourSelect = document.getElementById('new-task-start-hour');
    const endHourSelect = document.getElementById('new-task-end-hour');
    
    if (!startHourSelect || !endHourSelect) return;
    
    startHourSelect.innerHTML = '';
    endHourSelect.innerHTML = '';
    
    for (let hour = 0; hour < 24; hour++) {
        const option1 = document.createElement('option');
        option1.value = hour;
        option1.textContent = getHourLabel(hour);
        startHourSelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = hour;
        option2.textContent = getHourLabel(hour);
        endHourSelect.appendChild(option2);
    }
    
    // Set default values
    startHourSelect.value = 9; // 9 AM
    endHourSelect.value = 10; // 10 AM
}

// Render the calendar
function renderCalendar() {
    const calendarDays = document.getElementById('calendar-days');
    const currentMonthEl = document.getElementById('current-month');
    
    if (!calendarDays || !currentMonthEl) return;
    
    // Update month display
    currentMonthEl.textContent = getMonthName(currentCalendarDate);
    
    // Get calendar data
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Clear calendar
    calendarDays.innerHTML = '';
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'min-h-24 p-2 border border-gray-200 bg-gray-50';
        calendarDays.appendChild(emptyCell);
    }
    
    // Add days of the month
    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const dateKey = formatDateKey(date);
        const tasks = getTasksForDate(date);
        const completedTasks = tasks.filter(t => t.completed).length;
        const allCompleted = tasks.length > 0 && completedTasks === tasks.length;
        const isToday = date.getTime() === today.getTime();
        
        // Calculate total scheduled hours for the day
        const scheduledHours = tasks.reduce((sum, task) => {
            if (task.startHour !== undefined && task.endHour !== undefined && !task.completed) {
                return sum + (task.endHour - task.startHour);
            }
            return sum;
        }, 0);
        
        const dayCell = document.createElement('div');
        dayCell.className = `min-h-24 p-2 border border-gray-200 cursor-pointer transition-all hover:bg-gray-50 relative ${
            isToday ? 'bg-blue-50 border-blue-300' : 
            allCompleted ? 'bg-green-50 border-green-300' : 
            tasks.length > 0 ? 'bg-yellow-50 border-yellow-300' : ''
        }`;
        dayCell.onclick = () => openTaskModal(date);
        
        // Day number and task count
        let content = `<div class="flex justify-between items-start mb-1">
            <span class="text-sm font-semibold ${isToday ? 'text-blue-600' : 'text-gray-700'}">${day}</span>`;
        
        if (scheduledHours > 0) {
            content += `<span class="text-xs text-purple-600 font-medium">${scheduledHours}h scheduled</span>`;
        } else if (tasks.length > 0) {
            content += `<span class="text-xs text-gray-500">${completedTasks}/${tasks.length}</span>`;
        }
        content += `</div>`;
        
        // Show first 2 tasks
        tasks.slice(0, 2).forEach(task => {
            const color = courseColors[task.course] || '#6B7280';
            const timeStr = task.startHour !== undefined ? ` (${getHourLabel(task.startHour)})` : '';
            content += `<div class="text-xs px-1 py-0.5 rounded truncate mb-1" style="background-color: ${task.completed ? '#d1fae5' : color + '40'}; color: ${task.completed ? '#065f46' : color}">
                ${task.completed ? '✓ ' : ''}${task.title}${timeStr}
            </div>`;
        });
        
        if (tasks.length > 2) {
            content += `<div class="text-xs text-gray-500">+${tasks.length - 2} more</div>`;
        }
        
        dayCell.innerHTML = content;
        calendarDays.appendChild(dayCell);
    }
}

// Open task modal for a specific date
function openTaskModal(date) {
    selectedCalendarDate = date;
    const modal = document.getElementById('task-modal');
    const modalDate = document.getElementById('modal-date');
    const tasksList = document.getElementById('modal-tasks-list');
    
    if (!modal || !modalDate || !tasksList) return;
    
    // Set date in modal
    modalDate.textContent = formatDateDisplay(date);
    
    // Populate hour selects
    populateHourSelects();
    
    // Render hourly schedule
    renderHourlySchedule();
    
    // Load and display tasks
    renderModalTasks();
    
    // Show modal
    modal.classList.remove('hidden');
}

// Close task modal
function closeTaskModal() {
    const modal = document.getElementById('task-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    selectedCalendarDate = null;
    
    // Clear form
    document.getElementById('new-task-title').value = '';
    document.getElementById('new-task-course').value = '';
    document.getElementById('new-task-duration').value = '1';
}

// Render tasks in modal
function renderModalTasks() {
    if (!selectedCalendarDate) return;
    
    const tasksList = document.getElementById('modal-tasks-list');
    const tasks = getTasksForDate(selectedCalendarDate);
    
    if (tasks.length === 0) {
        tasksList.innerHTML = `<div class="text-center py-8 text-gray-500">
            <svg class="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2"/>
            </svg>
            <p>No tasks yet. Add your first task!</p>
        </div>`;
        return;
    }
    
    tasksList.innerHTML = tasks.map(task => {
        const color = courseColors[task.course] || '#6B7280';
        return `<div class="p-3 rounded-lg border transition-all ${
            task.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
        }">
            <div class="flex items-start justify-between">
                <div class="flex items-start space-x-3 flex-1">
                    <button onclick="toggleTask('${task.id}')" class="mt-1 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        task.completed
                            ? 'bg-green-500 border-green-500 text-white'
                            : 'border-gray-300 hover:border-purple-500'
                    }">
                        ${task.completed ? '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}
                    </button>
                    <div class="flex-1">
                        <p class="font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}">${task.title}</p>
                        <div class="flex items-center space-x-2 mt-1">
                            <span class="text-xs px-2 py-0.5 rounded" style="background-color: ${color}20; color: ${color}">${task.course}</span>
                            <span class="text-xs text-gray-500">${task.duration}h</span>
                        </div>
                    </div>
                </div>
                <button onclick="deleteTask('${task.id}')" class="p-1 text-gray-400 hover:text-red-500 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
        </div>`;
    }).join('');
}

// Add new task with simplified repeat
function addTask() {
    if (!selectedCalendarDate) return;
    
    // Check if date is in the past
    if (isPastDate(selectedCalendarDate)) {
        alert('Cannot add tasks to past dates.');
        return;
    }
    
    const title = document.getElementById('new-task-title').value.trim();
    const course = document.getElementById('new-task-course').value;
    const startHour = parseInt(document.getElementById('new-task-start-hour').value);
    const endHour = parseInt(document.getElementById('new-task-end-hour').value);
    const repeat = document.getElementById('repeat-task').checked;
    const repeatDays = parseInt(document.getElementById('repeat-days').value) || 7;
    
    if (!title || !course) {
        alert('Please fill in all fields');
        return;
    }
    
    if (endHour <= startHour) {
        alert('End time must be after start time');
        return;
    }
    
    // Check for conflicts on the selected date
    for (let h = startHour; h < endHour; h++) {
        if (isHourBooked(selectedCalendarDate, h)) {
            alert(`The time slot ${getHourLabel(h)} is already booked.`);
            return;
        }
    }
    
    const duration = endHour - startHour;
    const tasks = getTasksForDate(selectedCalendarDate);
    const newTask = {
        id: Date.now().toString(),
        title: title,
        course: course,
        duration: duration,
        startHour: startHour,
        endHour: endHour,
        completed: false,
        color: courseColors[course] || '#6B7280'
    };
    
    tasks.push(newTask);
    saveTasksForDate(selectedCalendarDate, tasks);
    
    // Handle repeat functionality
    if (repeat) {
        const startDate = new Date(selectedCalendarDate);
        startDate.setDate(startDate.getDate() + 1); // Start from next day
        
        // Add task for the next X days
        for (let i = 0; i < repeatDays; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            
            if (!isPastDate(date)) {
                const dayTasks = getTasksForDate(date);
                // Check for conflicts
                let hasConflict = false;
                for (let h = startHour; h < endHour; h++) {
                    if (isHourBooked(date, h)) {
                        hasConflict = true;
                        break;
                    }
                }
                
                if (!hasConflict) {
                    dayTasks.push({
                        ...newTask,
                        id: Date.now().toString() + '_' + formatDateKey(date)
                    });
                    saveTasksForDate(date, dayTasks);
                }
            }
        }
    }
    
    // Refresh UI
    renderHourlySchedule();
    renderModalTasks();
    renderCalendar();
    loadUserStats();
    
    // Clear form
    document.getElementById('new-task-title').value = '';
    document.getElementById('new-task-course').value = '';
    document.getElementById('new-task-start-hour').value = 9;
    document.getElementById('new-task-end-hour').value = 10;
    document.getElementById('repeat-task').checked = false;
}

// Toggle task completion
function toggleTask(taskId) {
    if (!selectedCalendarDate) return;
    
    const tasks = getTasksForDate(selectedCalendarDate);
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
        const wasCompleted = task.completed;
        task.completed = !wasCompleted;
        
        saveTasksForDate(selectedCalendarDate, tasks);
        
        // Update stats
        if (!wasCompleted && task.completed) {
            // Task completed - add to stats
            addStudySession(task.duration);
        } else {
            // Task uncompleted - subtract from stats
            subtractStudySession(task.duration);
        }
        
        renderModalTasks();
        renderCalendar();
        loadUserStats();
    }
}

// Delete task
function deleteTask(taskId) {
    if (!selectedCalendarDate) return;
    
    const tasks = getTasksForDate(selectedCalendarDate);
    const task = tasks.find(t => t.id === taskId);
    
    if (task && task.completed) {
        // If task was completed, subtract from stats
        subtractStudySession(task.duration);
    }
    
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    saveTasksForDate(selectedCalendarDate, updatedTasks);
    
    renderModalTasks();
    renderCalendar();
    loadUserStats();
}

// Update stats from completed task
function updateStatsFromTask(task) {
    // This will be called when a task is first added and completed
    // Stats are updated when task is toggled
}

// Add study session (already exists, but we'll enhance it)
function addStudySession(hours) {
    if (!currentUser) return;
    
    const statsKey = `studyCalendarStats_${currentUser.id}`;
    const stats = JSON.parse(localStorage.getItem(statsKey) || '{}');
    
    stats.studyHours = (stats.studyHours || 0) + hours;
    stats.tasksCompleted = (stats.tasksCompleted || 0) + 1;
    
    // Update streak
    const today = formatDateKey(new Date());
    if (stats.lastStudyDate !== today) {
        const yesterday = formatDateKey(new Date(Date.now() - 86400000));
        if (stats.lastStudyDate === yesterday) {
            stats.studyStreak = (stats.studyStreak || 0) + 1;
        } else {
            stats.studyStreak = 1;
        }
        stats.lastStudyDate = today;
    }
    
    localStorage.setItem(statsKey, JSON.stringify(stats));
}

// Subtract study session (for when tasks are unchecked)
function subtractStudySession(hours) {
    if (!currentUser) return;
    
    const statsKey = `studyCalendarStats_${currentUser.id}`;
    const stats = JSON.parse(localStorage.getItem(statsKey) || '{}');
    
    stats.studyHours = Math.max(0, (stats.studyHours || 0) - hours);
    stats.tasksCompleted = Math.max(0, (stats.tasksCompleted || 0) - 1);
    
    localStorage.setItem(statsKey, JSON.stringify(stats));
}

// Reset stats (for testing)
function resetStats() {
    if (!currentUser) return;
    
    const statsKey = `studyCalendarStats_${currentUser.id}`;
    localStorage.removeItem(statsKey);
    loadUserStats();
    renderCalendar();
}

// ============================================
// Event Listeners for Calendar
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Calendar navigation
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const todayBtn = document.getElementById('today-btn');
    const closeModalBtn = document.getElementById('close-modal');
    const addTaskBtn = document.getElementById('add-task-btn');
    
    if (prevMonthBtn) {
        prevMonthBtn.addEventListener('click', function() {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
            renderCalendar();
        });
    }
    
    if (nextMonthBtn) {
        nextMonthBtn.addEventListener('click', function() {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
            renderCalendar();
        });
    }
    
    if (todayBtn) {
        todayBtn.addEventListener('click', function() {
            currentCalendarDate = new Date();
            renderCalendar();
        });
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeTaskModal);
    }
    
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', addTask);
    }
    
    // Close modal when clicking outside
    const modal = document.getElementById('task-modal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeTaskModal();
            }
        });
    }
});

// Check if a date is in the past
function isPastDate(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
}

// ============================================
// Notification System
// ============================================

// Request browser notification permission
function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support desktop notifications');
        return false;
    }
    
    if (Notification.permission === 'granted') {
        return true;
    }
    
    if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Notification permission granted');
                return true;
            }
        });
    }
    
    return false;
}

// Send browser notification
function sendBrowserNotification(title, body, taskTime) {
    if (Notification.permission === 'granted') {
        const notification = new Notification(title, {
            body: body,
            icon: 'https://cdn-icons-png.flaticon.com/512/2232/2232688.png', // Book icon
            tag: taskTime, // Prevent duplicate notifications
            requireInteraction: true
        });
        
        notification.onclick = function() {
            window.focus();
            notification.close();
        };
        
        return true;
    }
    
    return false;
}

// Send email notification using EmailJS
function sendEmailNotification(userEmail, taskTitle, taskTime, course) {
    // Check if EmailJS is initialized with a real key
    if (typeof emailjs === 'undefined') {
        console.log('EmailJS not initialized');
        return false;
    }
    
    const templateParams = {
        to_email: userEmail,
        task_title: taskTitle,
        task_time: taskTime,
        course: course,
        message: `Time to start your ${course} study session: ${taskTitle}`
    };
    
    // Replace with your EmailJS service ID and template ID
    emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams)
        .then(function(response) {
            console.log('Email sent successfully!', response.status, response.text);
        }, function(error) {
            console.log('Failed to send email...', error);
        });
}

// Check for upcoming tasks and send notifications
function checkUpcomingTasks() {
    if (!currentUser) return;
    
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Get today's tasks
    const tasks = getTasksForDate(today);
    
    tasks.forEach(task => {
        if (task.completed) return;
        
        const startHour = task.startHour;
        const startMinute = 0; // Assuming tasks start at exact hours
        
        // Check if it's 5 minutes before the task
        const minutesUntilTask = (startHour * 60 + startMinute) - (currentHour * 60 + currentMinute);
        
        if (minutesUntilTask === 5 || minutesUntilTask === 0) {
            const timeStr = getHourLabel(startHour);
            const title = `📚 Time for ${task.title}!`;
            const body = `Your ${task.course} study session starts at ${timeStr}`;
            
            // Send browser notification
            sendBrowserNotification(title, body, `${today.getTime()}_${task.id}`);
            
            // Send email notification (if user has email set up)
            if (currentUser.email) {
                sendEmailNotification(currentUser.email, task.title, timeStr, task.course);
            }
        }
    });
}

// Start notification checker (runs every minute)
function startNotificationSystem() {
    // Request permission on login
    if (currentUser) {
        requestNotificationPermission();
    }
    
    // Check for upcoming tasks every minute
    setInterval(checkUpcomingTasks, 60000);
    
    // Also check immediately
    checkUpcomingTasks();
}

// Make functions globally available
window.showPage = showPage;
window.logout = logout;
window.addStudySession = addStudySession;
window.resetStats = resetStats;
window.openTaskModal = openTaskModal;
window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.closeTaskModal = closeTaskModal;
window.addTask = addTask;
window.requestNotificationPermission = requestNotificationPermission;
