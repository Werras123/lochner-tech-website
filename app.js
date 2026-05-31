// Lochner Tech Web Application Logic
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHeroCanvas();
  initDashboard();
  initChillLocLogs();
  initContactForm();
});

// --- 1. MOBILE NAVIGATION ---
function initMobileNav() {
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mainHeader = document.querySelector('.main-header');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (mobileToggle && mainHeader) {
    mobileToggle.addEventListener('click', () => {
      mainHeader.classList.toggle('nav-active');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mainHeader.classList.remove('nav-active');
      });
    });
  }
}

// --- 2. HERO CANVAS NETWORK ANIMATION ---
function initHeroCanvas() {
  const canvas = document.getElementById('network-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let particles = [];
  const maxParticles = 65;
  const connectionDist = 120;
  
  const mouse = {
    x: null,
    y: null,
    radius: 180
  };

  function resizeCanvas() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
    initParticles();
  }

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.radius = Math.random() * 2 + 1;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off boundaries
      if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
      if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

      // Mouse interaction (gentle attraction)
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 0.5;
          this.y -= (dy / dist) * force * 0.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#06b6d4';
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow for lines
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Particle());
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDist) {
          const alpha = (1 - dist / connectionDist) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.update();
      p.draw();
    });

    drawConnections();
    animationFrameId = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resizeCanvas);
  
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  resizeCanvas();
  animate();
}

// --- 3. AUDIO SYNTHESIS: RELAY CLICK ---
// Synthesizes a realistic physical relay magnet click using Web Audio API
function playRelaySound(isOn) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    // 1. High frequency mechanical metal contact snap
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(isOn ? 2200 : 1800, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(isOn ? 300 : 250, ctx.currentTime + 0.01);
    
    gain1.gain.setValueAtTime(0.3, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.01);
    
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start();
    osc1.stop(ctx.currentTime + 0.015);

    // 2. Low-frequency casing/armature resonant thump
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(isOn ? 140 : 110, ctx.currentTime);
    osc2.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.035);
    
    gain2.gain.setValueAtTime(0.7, ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start();
    osc2.stop(ctx.currentTime + 0.04);

    // 3. Contact bounce / mechanical rattle (for ON state mainly)
    if (isOn) {
      const oscBounce = ctx.createOscillator();
      const gainBounce = ctx.createGain();
      oscBounce.type = 'triangle';
      oscBounce.frequency.setValueAtTime(900, ctx.currentTime + 0.007);
      oscBounce.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.015);
      
      gainBounce.gain.setValueAtTime(0.12, ctx.currentTime + 0.007);
      gainBounce.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.015);
      
      oscBounce.connect(gainBounce);
      gainBounce.connect(ctx.destination);
      oscBounce.start(ctx.currentTime + 0.007);
      oscBounce.stop(ctx.currentTime + 0.016);
    }
  } catch (e) {
    console.warn('Web Audio synthesis not supported or blocked by browser policy.', e);
  }
}

// --- 4. INTERACTIVE LIVE DASHBOARD ---
function initDashboard() {
  const relayCards = [
    { card: document.getElementById('card-r1'), name: 'LIGHTS', active: false },
    { card: document.getElementById('card-r2'), name: 'PUMP', active: false },
    { card: document.getElementById('card-r3'), name: 'FAN', active: false },
    { card: document.getElementById('card-r4'), name: 'GATE', active: false }
  ];

  const toggleButtons = document.querySelectorAll('.toggle-btn');
  const allOnBtn = document.getElementById('all-on-btn');
  const allOffBtn = document.getElementById('all-off-btn');
  const logTerminal = document.getElementById('log-terminal');
  const clearConsoleBtn = document.getElementById('clear-console');
  
  const liveTempEl = document.getElementById('live-temp');
  const liveHumEl = document.getElementById('live-hum');
  const chartCanvas = document.getElementById('telemetry-chart');

  // Initial simulation parameters
  let baseTemp = 24.0;
  let baseHum = 44.0;
  let tempHistory = Array(30).fill(24.0);
  let humHistory = Array(30).fill(44.0);
  let timeLabels = Array(30).fill('');

  // 1. MQTT Console Logger
  function addLog(message, type = 'info') {
    if (!logTerminal) return;
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const logRow = document.createElement('div');
    logRow.className = `log-row ${type}`;
    
    if (type === 'sys') {
      logRow.innerHTML = `<span class="log-time">[${timeStr}]</span> ${message}`;
    } else if (type === 'success') {
      logRow.innerHTML = `<span class="log-time">[${timeStr}]</span> <span class="cyan-glow">[MQTT]</span> ${message}`;
    } else {
      logRow.innerHTML = `<span class="log-time">[${timeStr}]</span> [MQTT] ${message}`;
    }

    logTerminal.appendChild(logRow);
    
    // Auto scroll to bottom
    logTerminal.scrollTop = logTerminal.scrollHeight;

    // Prune logs if too many
    if (logTerminal.children.length > 50) {
      logTerminal.removeChild(logTerminal.firstChild);
    }
  }

  // 2. Set Relay State Function
  function setRelayState(index, state, triggerSound = true) {
    const item = relayCards[index];
    if (!item) return;

    if (item.active !== state) {
      item.active = state;
      
      if (state) {
        item.card.classList.add('active');
        item.card.querySelector('.relay-status-text').textContent = 'OUTPUT ACTIVE';
      } else {
        item.card.classList.remove('active');
        item.card.querySelector('.relay-status-text').textContent = 'OUTPUT DE-ENERGIZED';
      }

      if (triggerSound) playRelaySound(state);
      
      const stateLabel = state ? 'HIGH (Active)' : 'LOW (Inactive)';
      const type = state ? 'success' : 'warn';
      addLog(`Topic: lochner/nodes/lt_4r_0001/relay/R${index + 1} set to ${stateLabel}`, type);
    }
  }

  // Bind Buttons
  toggleButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.getAttribute('data-relay'), 10);
      const isCurrentlyActive = relayCards[idx].active;
      setRelayState(idx, !isCurrentlyActive);
    });
  });

  if (allOnBtn) {
    allOnBtn.addEventListener('click', () => {
      addLog('Command: ALL OUTPUTS ENERGIZED', 'sys');
      relayCards.forEach((_, idx) => setRelayState(idx, true, true));
    });
  }

  if (allOffBtn) {
    allOffBtn.addEventListener('click', () => {
      addLog('Command: ALL OUTPUTS DE-ENERGIZED', 'sys');
      relayCards.forEach((_, idx) => setRelayState(idx, false, true));
    });
  }

  if (clearConsoleBtn && logTerminal) {
    clearConsoleBtn.addEventListener('click', () => {
      logTerminal.innerHTML = `<div class="log-row sys">[SYS] Console cleared. Listening for MQTT logs...</div>`;
    });
  }

  // --- 5. SCADA TELEMETRY CHART DRAWING (VANILLA CANVAS) ---
  let chartCtx = null;
  if (chartCanvas) {
    chartCtx = chartCanvas.getContext('2d');
  }

  function resizeChartCanvas() {
    if (!chartCanvas) return;
    const parent = chartCanvas.parentElement;
    chartCanvas.width = parent.clientWidth;
    chartCanvas.height = parent.clientHeight;
    drawChart();
  }

  function drawChart() {
    if (!chartCtx || !chartCanvas) return;
    const ctx = chartCtx;
    const w = chartCanvas.width;
    const h = chartCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const padding = { top: 15, right: 15, bottom: 20, left: 35 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Draw Grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    const yLines = 4;
    for (let i = 0; i <= yLines; i++) {
      const y = padding.top + (chartH / yLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      // y-axis ticks (temperature range roughly 15 to 30)
      ctx.fillStyle = '#64748b';
      ctx.font = '9px "Space Grotesk", monospace';
      ctx.textAlign = 'right';
      const val = 30 - ((30 - 15) / yLines) * i;
      ctx.fillText(val.toFixed(1) + '°C', padding.left - 8, y + 3);
    }

    // Vertical grid lines
    const xLines = 6;
    for (let i = 0; i < xLines; i++) {
      const x = padding.left + (chartW / (xLines - 1)) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, h - padding.bottom);
      ctx.stroke();
    }

    // Min and max limits in data
    const tempMin = 15;
    const tempMax = 30;
    const humMin = 20;
    const humMax = 70;

    function getX(index) {
      return padding.left + (chartW / (tempHistory.length - 1)) * index;
    }

    function getY(val, min, max) {
      const pct = (val - min) / (max - min);
      return padding.top + chartH * (1 - pct);
    }

    // 1. Draw Humidity Area & Line (Teal)
    ctx.beginPath();
    for (let i = 0; i < humHistory.length; i++) {
      const x = getX(i);
      const y = getY(humHistory[i], humMin, humMax);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Fill area under humidity
    ctx.lineTo(getX(humHistory.length - 1), padding.top + chartH);
    ctx.lineTo(getX(0), padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(13, 148, 136, 0.03)';
    ctx.fill();

    // 2. Draw Temperature Line (Cyan Glow)
    ctx.beginPath();
    for (let i = 0; i < tempHistory.length; i++) {
      const x = getX(i);
      const y = getY(tempHistory[i], tempMin, tempMax);
      if (i === 0) ctx.moveTo(x, y);
      else {
        // Curve fit
        const prevX = getX(i - 1);
        const prevY = getY(tempHistory[i - 1], tempMin, tempMax);
        const cpX1 = prevX + (x - prevX) / 2;
        const cpY1 = prevY;
        const cpX2 = prevX + (x - prevX) / 2;
        const cpY2 = y;
        ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, x, y);
      }
    }
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0; // Reset shadows

    // Draw Legend
    ctx.font = '10px "Space Grotesk", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(padding.left + 15, padding.top + 5, 8, 8);
    ctx.fillText('TEMP (L-SCALE)', padding.left + 28, padding.top + 12);

    ctx.fillStyle = '#0d9488';
    ctx.fillRect(padding.left + 140, padding.top + 5, 8, 8);
    ctx.fillText('HUMIDITY (R-SCALE)', padding.left + 153, padding.top + 12);
  }

  // Update telemetry metrics loop (1Hz)
  setInterval(() => {
    // Determine physics changes from relay inputs
    // R1: LIGHTS (+0.3°C thermal load over time)
    // R2: PUMP (+0.4% humidity increase)
    // R3: FAN (-0.5°C cooling load)
    // R4: GATE (no thermodynamic change)
    let tempTarget = baseTemp;
    let humTarget = baseHum;

    if (relayCards[0].active) tempTarget += 1.8; // Lights heat it up
    if (relayCards[1].active) humTarget += 8.0;   // Pump adds moisture
    if (relayCards[2].active) tempTarget -= 2.2;  // Fan cools down

    // Add noise & slowly interpolate toward target
    const noiseT = (Math.random() - 0.5) * 0.15;
    const noiseH = (Math.random() - 0.5) * 0.5;

    // Direct interpolation
    const currentTemp = tempHistory[tempHistory.length - 1];
    const currentHum = humHistory[humHistory.length - 1];

    let nextTemp = currentTemp + (tempTarget - currentTemp) * 0.05 + noiseT;
    let nextHum = currentHum + (humTarget - currentHum) * 0.05 + noiseH;

    // Boundaries
    nextTemp = Math.max(16, Math.min(29, nextTemp));
    nextHum = Math.max(30, Math.min(68, nextHum));

    // Update Arrays
    tempHistory.shift();
    tempHistory.push(nextTemp);

    humHistory.shift();
    humHistory.push(nextHum);

    // Update UI labels
    if (liveTempEl) liveTempEl.textContent = nextTemp.toFixed(1) + '°C';
    if (liveHumEl) liveHumEl.textContent = Math.round(nextHum) + '%';

    drawChart();
  }, 1000);

  window.addEventListener('resize', resizeChartCanvas);
  setTimeout(resizeChartCanvas, 100);
}

// --- 5. CHILL-LOC REAL-TIME COLD CHAIN LOGS ---
function initChillLocLogs() {
  const auditLogTerminal = document.getElementById('audit-log-terminal');
  if (!auditLogTerminal) return;

  const logPool = [
    { node: 'NODE_CHILL_01', msg: 'Temperature verified: {temp}°C (Normal)', type: 'info' },
    { node: 'NODE_CHILL_02', msg: 'Temperature verified: {temp}°C (Normal)', type: 'info' },
    { node: 'NODE_CHILL_01', msg: 'HACCP continuous audit token synced. Uptime 100%.', type: 'success' },
    { node: 'NODE_CHILL_03', msg: 'Temperature verified: {temp}°C (Normal)', type: 'info' },
    { node: 'NODE_CHILL_02', msg: 'Defrost cycle complete. Air flow dampers opened.', type: 'info' },
    { node: 'NODE_CHILL_01', msg: 'AC mains power stable. Battery backup 100% (Trickle charge).', type: 'success' },
    { node: 'NODE_CHILL_03', msg: 'Alert threshold check: OK. Variance < 0.2°C.', type: 'info' }
  ];

  function getFormattedTime() {
    const now = new Date();
    return now.toTimeString().split(' ')[0];
  }

  function appendChillLog() {
    const randomLog = logPool[Math.floor(Math.random() * logPool.length)];
    
    // Generate logical temperature depending on the node
    let temp = -18.5;
    if (randomLog.node === 'NODE_CHILL_01') temp = -18.3 - Math.random() * 0.4;
    if (randomLog.node === 'NODE_CHILL_02') temp = -20.1 - Math.random() * 0.3;
    if (randomLog.node === 'NODE_CHILL_03') temp = -18.8 - Math.random() * 0.2;

    let msg = randomLog.msg.replace('{temp}', temp.toFixed(1));
    
    const row = document.createElement('div');
    row.className = `log-row ${randomLog.type}`;
    row.innerHTML = `<span class="log-time">${getFormattedTime()}</span> [${randomLog.node}] ${msg}`;
    row.style.opacity = '0';
    row.style.transform = 'translateY(10px)';
    row.style.transition = 'all 0.4s ease-out';

    auditLogTerminal.appendChild(row);

    // Animate slide-in
    setTimeout(() => {
      row.style.opacity = '1';
      row.style.transform = 'translateY(0)';
    }, 50);

    // Prune old logs to prevent layout shifting/overflow
    while (auditLogTerminal.children.length > 10) {
      auditLogTerminal.removeChild(auditLogTerminal.firstChild);
    }
  }

  // Populate initial entries matching current time
  for (let i = 0; i < 5; i++) {
    setTimeout(appendChillLog, i * 200);
  }

  // Start loop
  setInterval(appendChillLog, 6000);
}

// --- 6. CTA CONTACT BRIEF SUBMISSION FORM ---
function initContactForm() {
  const form = document.getElementById('consultation-form');
  if (!form) return;

  const submitBtn = form.querySelector('.btn-submit');
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const app = document.getElementById('application').value;
    const nodes = document.getElementById('nodes').value || 'unspecified';

    // Disable button & animate loading
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Transmitting brief...';
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';

    setTimeout(() => {
      // Simulate successful transmission
      submitBtn.textContent = 'Brief Secured ✓';
      submitBtn.style.backgroundColor = 'var(--success)';
      submitBtn.style.color = '#fff';
      submitBtn.style.boxShadow = '0 0 15px var(--success-glow)';

      // Trigger console feedback in dashboard if visitor scrolls back up
      const dashboardLogger = document.getElementById('log-terminal');
      if (dashboardLogger) {
        const timeStr = new Date().toTimeString().split(' ')[0];
        const sysRow = document.createElement('div');
        sysRow.className = 'log-row success';
        sysRow.innerHTML = `[${timeStr}] [MQTT] Published consultation lead: <code>lochner/leads/web/${email}</code> (App: ${app}, Nodes: ${nodes})`;
        dashboardLogger.appendChild(sysRow);
        dashboardLogger.scrollTop = dashboardLogger.scrollHeight;
      }

      // Show toast alert
      showToast(`Thank you, Engineer ${name}. Your requirements brief has been secure-synced to our CAPE TOWN office. We will reach out shortly.`);
      
      // Reset form fields
      form.reset();

      // Reset button state
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
        submitBtn.style.backgroundColor = '';
        submitBtn.style.color = '';
        submitBtn.style.boxShadow = '';
      }, 5000);

    }, 1800);
  });
}

function showToast(message) {
  // Create toast container if it doesn't exist
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    // Styling the container dynamically or inside CSS
    Object.assign(container.style, {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      maxWidth: '450px'
    });
    document.body.appendChild(container);
  }

  // Create Toast
  const toast = document.createElement('div');
  Object.assign(toast.style, {
    backgroundColor: '#071530',
    border: '1px solid #00f0ff',
    boxShadow: '0 8px 30px rgba(0, 240, 255, 0.2), inset 0 0 10px rgba(0, 240, 255, 0.1)',
    color: '#f8fafc',
    padding: '16px 20px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontFamily: '"Outfit", sans-serif',
    lineHeight: '1.4',
    backdropFilter: 'blur(10px)',
    transform: 'translateX(100px)',
    opacity: 0,
    transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)'
  });

  toast.innerHTML = `<strong style="color:#00f0ff;display:block;margin-bottom:4px;font-family:'Space Grotesk',monospace;font-size:0.75rem;letter-spacing:0.1em;">TRANSMISSION SUCCESSFUL</strong>${message}`;
  container.appendChild(toast);

  // Trigger animation
  setTimeout(() => {
    toast.style.transform = 'translateX(0)';
    toast.style.opacity = 1;
  }, 100);

  // Auto remove
  setTimeout(() => {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = 0;
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 6500);
}
