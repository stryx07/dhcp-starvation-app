// Socket.IO connection
const socket = io();

// DOM Elements
const attackForm = document.getElementById('attackForm');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const interfaceSelect = document.getElementById('interface');
const targetIpInput = document.getElementById('targetIp');
const persistentCheckbox = document.getElementById('persistent');
const eventLog = document.getElementById('eventLog');
const clearLogBtn = document.getElementById('clearLogBtn');
const connectionStatus = document.getElementById('connectionStatus');
const refreshInterfacesBtn = document.getElementById('refreshInterfaces');

// State
let isAttackRunning = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadInterfaces();
    setupEventListeners();
});

// Socket.IO Event Handlers
socket.on('connect', () => {
    console.log('Connected to server');
    updateConnectionStatus(true);
    socket.emit('request_status');
});

socket.on('disconnect', () => {
    console.log('Disconnected from server');
    updateConnectionStatus(false);
});

socket.on('connection_response', (data) => {
    console.log('Connection response:', data);
});

socket.on('attack_event', (event) => {
    addEventToLog(event);
});

socket.on('attack_stats', (stats) => {
    updateStats(stats);
});

socket.on('attack_status', (data) => {
    updateAttackStatus(data.status);
});

// Update connection status indicator
function updateConnectionStatus(connected) {
    const indicator = connectionStatus.querySelector('.status-indicator');
    const text = connectionStatus.querySelector('span:last-child');

    if (connected) {
        connectionStatus.classList.remove('disconnected');
        connectionStatus.classList.add('connected');
        indicator.classList.remove('inactive');
        indicator.classList.add('active');
        text.textContent = 'Connected';
    } else {
        connectionStatus.classList.remove('connected');
        connectionStatus.classList.add('disconnected');
        indicator.classList.remove('active');
        indicator.classList.add('inactive');
        text.textContent = 'Disconnected';
    }
}

// Load available network interfaces
async function loadInterfaces() {
    try {
        if (refreshInterfacesBtn) {
            refreshInterfacesBtn.disabled = true;
            refreshInterfacesBtn.innerHTML = '<span>⏳...</span>';
        }

        interfaceSelect.innerHTML = '<option value="">Loading interfaces...</option>';

        const response = await fetch('/api/interfaces');
        const data = await response.json();

        if (data.success) {
            interfaceSelect.innerHTML = '<option value="">Select an interface...</option>';

            if (data.interfaces.length === 0) {
                interfaceSelect.innerHTML = '<option value="">No interfaces found</option>';
            }

            data.interfaces.forEach(iface => {
                const option = document.createElement('option');
                option.value = iface.name;
                option.textContent = `${iface.name} (${iface.ip}) - ${iface.mac}`;
                interfaceSelect.appendChild(option);
            });
        } else {
            interfaceSelect.innerHTML = '<option value="">Error loading interfaces</option>';
            showNotification('Error loading interfaces: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error loading interfaces:', error);
        interfaceSelect.innerHTML = '<option value="">Error loading interfaces</option>';
        showNotification('Failed to load network interfaces', 'error');
    } finally {
        if (refreshInterfacesBtn) {
            refreshInterfacesBtn.disabled = false;
            refreshInterfacesBtn.innerHTML = '🔄 Refresh';
        }
    }
}

// Setup event listeners
function setupEventListeners() {
    attackForm.addEventListener('submit', handleStartAttack);
    stopBtn.addEventListener('click', handleStopAttack);
    clearLogBtn.addEventListener('click', clearEventLog);
    if (refreshInterfacesBtn) {
        refreshInterfacesBtn.addEventListener('click', loadInterfaces);
    }
}

// Handle start attack
async function handleStartAttack(e) {
    e.preventDefault();

    const interface = interfaceSelect.value;
    const targetIp = targetIpInput.value.trim();
    const persistent = persistentCheckbox.checked;

    if (!interface) {
        showNotification('Please select a network interface', 'error');
        return;
    }

    startBtn.disabled = true;
    startBtn.innerHTML = '<span class="loading"></span> <span>Starting...</span>';

    try {
        const response = await fetch('/api/attack/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                interface: interface,
                target_ip: targetIp,
                persistent: persistent
            })
        });

        const data = await response.json();

        if (data.success) {
            isAttackRunning = true;
            updateUIForRunningAttack();
            showNotification('Attack started successfully', 'success');
        } else {
            showNotification('Failed to start attack: ' + data.error, 'error');
            startBtn.disabled = false;
            startBtn.innerHTML = '<span>🚀 Start Attack</span>';
        }
    } catch (error) {
        console.error('Error starting attack:', error);
        showNotification('Failed to start attack', 'error');
        startBtn.disabled = false;
        startBtn.innerHTML = '<span>🚀 Start Attack</span>';
    }
}

// Handle stop attack
async function handleStopAttack() {
    stopBtn.disabled = true;
    stopBtn.innerHTML = '<span class="loading"></span> <span>Stopping...</span>';

    try {
        const response = await fetch('/api/attack/stop', {
            method: 'POST'
        });

        const data = await response.json();

        if (data.success) {
            isAttackRunning = false;
            updateUIForStoppedAttack();
            showNotification('Attack stopped', 'info');
        } else {
            showNotification('Failed to stop attack: ' + data.error, 'error');
        }
    } catch (error) {
        console.error('Error stopping attack:', error);
        showNotification('Failed to stop attack', 'error');
    } finally {
        stopBtn.disabled = false;
        stopBtn.innerHTML = '<span>🛑 Stop Attack</span>';
    }
}

// Update UI for running attack
function updateUIForRunningAttack() {
    startBtn.style.display = 'none';
    stopBtn.style.display = 'block';
    interfaceSelect.disabled = true;
    targetIpInput.disabled = true;
    persistentCheckbox.disabled = true;

    // Update status badge
    const statusBadge = document.querySelector('.status-badge');
    statusBadge.className = 'status-badge active';
    statusBadge.innerHTML = '<span class="status-indicator active"></span><span>Active</span>';
}

// Update UI for stopped attack
function updateUIForStoppedAttack() {
    startBtn.style.display = 'block';
    startBtn.disabled = false;
    startBtn.innerHTML = '<span>🚀 Start Attack</span>';
    stopBtn.style.display = 'none';
    interfaceSelect.disabled = false;
    targetIpInput.disabled = false;
    persistentCheckbox.disabled = false;

    // Update status badge
    const statusBadge = document.querySelector('.status-badge');
    statusBadge.className = 'status-badge inactive';
    statusBadge.innerHTML = '<span class="status-indicator inactive"></span><span>Inactive</span>';
}

// Update attack status
function updateAttackStatus(status) {
    isAttackRunning = status.is_running;

    if (status.is_running) {
        updateUIForRunningAttack();
    } else {
        updateUIForStoppedAttack();
    }

    // Update stats
    updateStats(status.stats);

    // Update config display
    if (status.config.interface) {
        document.getElementById('currentInterface').textContent = status.config.interface;
        document.getElementById('currentTarget').textContent = status.config.target_ip || 'Auto-detect';
        document.getElementById('currentMode').textContent = status.config.persistent ? 'Persistent' : 'Temporary';
    }

    // Update event log
    if (status.recent_events && status.recent_events.length > 0) {
        // Clear empty state
        const emptyState = eventLog.querySelector('.empty-state');
        if (emptyState) {
            emptyState.remove();
        }

        // Add events
        status.recent_events.forEach(event => {
            addEventToLog(event, false);
        });
    }
}

// Update statistics
function updateStats(stats) {
    document.getElementById('statDiscovers').textContent = stats.discovers_sent || 0;
    document.getElementById('statRequests').textContent = stats.requests_sent || 0;
    document.getElementById('statIPs').textContent = stats.ips_acquired || 0;
    document.getElementById('statARPs').textContent = stats.arp_replies_sent || 0;
    document.getElementById('elapsedTime').textContent = formatTime(stats.elapsed_time || 0);
}

// Format time
function formatTime(seconds) {
    if (seconds < 60) {
        return `${seconds}s`;
    } else if (seconds < 3600) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    } else {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${mins}m`;
    }
}

// Add event to log
function addEventToLog(event, scrollToBottom = true) {
    // Remove empty state if present
    const emptyState = eventLog.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    const eventItem = document.createElement('div');
    eventItem.className = `event-item ${event.type}`;

    eventItem.innerHTML = `
        <div>
            <span class="event-timestamp">${event.timestamp}</span>
            <span class="event-type ${event.type}">${event.type}</span>
        </div>
        <div class="event-message">${escapeHtml(event.message)}</div>
    `;

    eventLog.appendChild(eventItem);

    // Limit log size
    const maxEvents = 100;
    while (eventLog.children.length > maxEvents) {
        eventLog.removeChild(eventLog.firstChild);
    }

    // Scroll to bottom
    if (scrollToBottom) {
        eventLog.scrollTop = eventLog.scrollHeight;
    }
}

// Clear event log
function clearEventLog() {
    eventLog.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">📭</div>
            <p>Event log cleared.</p>
        </div>
    `;
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: var(--glass-bg);
        backdrop-filter: blur(20px);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius-md);
        color: var(--text-primary);
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;

    // Set border color based on type
    const colors = {
        success: 'var(--success)',
        error: 'var(--error)',
        warning: 'var(--warning)',
        info: 'var(--info)'
    };
    notification.style.borderLeftColor = colors[type] || colors.info;
    notification.style.borderLeftWidth = '4px';

    notification.textContent = message;
    document.body.appendChild(notification);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        to {
            opacity: 0;
            transform: translateX(400px);
        }
    }
`;
document.head.appendChild(style);
