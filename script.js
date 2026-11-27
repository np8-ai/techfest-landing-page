// Initialize Lucide Icons
lucide.createIcons();

// 1. DYNAMIC 2D CANVAS PARTICLE & CONSTELLATION ENGINE (No 3D assets used!)
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initParticles();
});

const particles = [];
const particleCount = Math.min(Math.floor(window.innerWidth / 12), 90);
const mouse = { x: -1000, y: -1000, radius: 140 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;

  // Update spotlight mouse coordinates for cards
  document.querySelectorAll('.spotlight-card').forEach(card => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

window.addEventListener('mouseleave', () => {
  mouse.x = -1000;
  mouse.y = -1000;
});

class Particle {
  constructor() {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = (Math.random() - 0.5) * 0.8;
    this.size = Math.random() * 2 + 1;
    this.baseColor = Math.random() > 0.4 ? 'rgba(0, 242, 254,' : 'rgba(168, 85, 247,';
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;

    // Mouse avoidance/gravitational nudge
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < mouse.radius) {
      const force = (mouse.radius - dist) / mouse.radius;
      this.x -= (dx / dist) * force * 4;
      this.y -= (dy / dist) * force * 4;
    }
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.baseColor + '0.7)';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00f2fe';
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function initParticles() {
  particles.length = 0;
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
}
initParticles();

function renderParticles() {
  ctx.clearRect(0, 0, width, height);

  // Connect particles with cyber lines
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();

    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 110) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0, 242, 254, ${0.2 * (1 - dist / 110)})`;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(renderParticles);
}
renderParticles();


// 2. SYNTHESIZED WEB AUDIO FEEDBACK (Zero external audio assets)
let audioEnabled = true;
let audioCtx = null;

function playBeep(freq = 600, type = 'sine', duration = 0.08) {
  if (!audioEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (err) {}
}

const audioToggleBtn = document.getElementById('audioToggle');
const audioIcon = document.getElementById('audioIcon');
const audioLabel = document.getElementById('audioLabel');

if (audioToggleBtn) {
  audioToggleBtn.addEventListener('click', () => {
    audioEnabled = !audioEnabled;
    if (audioEnabled) {
      audioIcon.setAttribute('data-lucide', 'volume-2');
      audioLabel.textContent = 'AUDIO: ON';
      playBeep(880, 'sine', 0.12);
    } else {
      audioIcon.setAttribute('data-lucide', 'volume-x');
      audioLabel.textContent = 'AUDIO: OFF';
    }
    lucide.createIcons();
  });
}

// Add audio click feedback to buttons and links
document.querySelectorAll('button, a').forEach(el => {
  el.addEventListener('click', () => playBeep(520, 'triangle', 0.06));
});


// 3. COUNTDOWN TIMER SIMULATOR
let targetTime = Date.now() + (18 * 24 * 3600 + 7 * 3600 + 42 * 60 + 19) * 1000;
function updateCountdown() {
  const diff = Math.max(0, targetTime - Date.now());
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  const cdD = document.getElementById('cdDays');
  const cdH = document.getElementById('cdHours');
  const cdM = document.getElementById('cdMinutes');
  const cdS = document.getElementById('cdSeconds');

  if (cdD) cdD.textContent = String(d).padStart(2, '0');
  if (cdH) cdH.textContent = String(h).padStart(2, '0');
  if (cdM) cdM.textContent = String(m).padStart(2, '0');
  if (cdS) cdS.textContent = String(s).padStart(2, '0');
}
setInterval(updateCountdown, 1000);


// 4. ROBOWARS BOT INSPECTOR SWITCHER
const botData = {
  blaze: {
    name: "SPEC TELEMETRY: VORTEX STRIKER",
    title: "VORTEX-60",
    status: "KINETIC ENERGY: 42,000 JOULES",
    impact: "98% / CRITICAL",
    barImpact: "98%",
    durability: "94% / MIL-SPEC",
    barDurability: "94%",
    agility: "89% / ULTRA-RESPONSIVE",
    barAgility: "89%",
    icon: "shield-alert"
  },
  titan: {
    name: "SPEC TELEMETRY: KINETIC FLIPPER",
    title: "TITAN-FLIP-30",
    status: "LAUNCH FORCE: 1.5 TONS CO2",
    impact: "88% / HIGH IMPACT",
    barImpact: "88%",
    durability: "99% / HARDOX BULLETPROOF",
    barDurability: "99%",
    agility: "95% / HIGH TRACTION",
    barAgility: "95%",
    icon: "zap"
  }
};

window.selectBot = function(key) {
  playBeep(720, 'sawtooth', 0.1);
  const data = botData[key];
  document.getElementById('botHudName').textContent = data.name;
  document.getElementById('botSchematicTitle').textContent = data.title;
  document.getElementById('botSchematicStatus').textContent = data.status;
  document.getElementById('statImpact').textContent = data.impact;
  document.getElementById('barImpact').style.width = data.barImpact;
  document.getElementById('statDurability').textContent = data.durability;
  document.getElementById('barDurability').style.width = data.barDurability;
  document.getElementById('statAgility').textContent = data.agility;
  document.getElementById('barAgility').style.width = data.barAgility;

  if (key === 'blaze') {
    document.getElementById('btn-blaze').classList.add('border-red-500/40');
    document.getElementById('btn-titan').classList.remove('border-red-500/40');
  } else {
    document.getElementById('btn-titan').classList.add('border-red-500/40');
    document.getElementById('btn-blaze').classList.remove('border-red-500/40');
  }
};


// 5. TIMELINE FILTER DATA & INJECTION
const timelineEvents = {
  1: [
    { time: "09:00 AM", title: "Grand Inauguration Ceremony", tag: "CEREMONY", loc: "Convocation Hall", desc: "Opening address by Director IIT Bombay and Festival Chief Guest." },
    { time: "11:30 AM", title: "International Robowars: 30kg Qualifiers", tag: "ROBOWARS", loc: "Gymkhana Arena", desc: "Preliminary knockout rounds for 30kg combatants across 16 teams." },
    { time: "02:00 PM", title: "Keynote: Next Frontier in Generative Robotics", tag: "KEYNOTE", loc: "Main Auditorium", desc: "Global lead researchers dissect neuromorphic actuation and LLM-driven robotics." },
    { time: "07:30 PM", title: "Technoholix: Cybernetic Laser & Drone Symphony", tag: "NIGHT SHOW", loc: "Open Air Theatre (OAT)", desc: "500-drone synchronized aerial mesh over the Powai Lake skyline." }
  ],
  2: [
    { time: "10:00 AM", title: "HackAI 36-Hour Hackathon Pitching", tag: "COMPETITION", loc: "Lecture Hall Complex", desc: "Top 30 finalist teams demonstrate edge-AI models to venture partners." },
    { time: "01:00 PM", title: "Robowars: 60kg Quarter-Finals", tag: "ROBOWARS", loc: "Gymkhana Arena", desc: "Heavyweight steel gladiators collide in extreme combat." },
    { time: "04:30 PM", title: "World AI & Quantum Summit", tag: "SUMMIT", loc: "Convocation Hall", desc: "Distinguished panellists on quantum computing applications in deep space." },
    { time: "08:00 PM", title: "Technoholix: Holographic Stage Spectacular", tag: "NIGHT SHOW", loc: "Open Air Theatre (OAT)", desc: "International optical illusionists and synthwave performance." }
  ],
  3: [
    { time: "10:30 AM", title: "Aerospace Drone Soccer World Championship", tag: "ESPORTS", loc: "Indoor Gymkhana", desc: "High-speed duels inside spherical protective exoskeletons." },
    { time: "02:30 PM", title: "Robowars Grand Finals & Champion Crowning", tag: "FINALS", loc: "Gymkhana Arena", desc: "The definitive championship matches for 30kg and 60kg supremacy." },
    { time: "06:00 PM", title: "Valedictory & ₹50 Lakh Prize Distribution", tag: "AWARDS", loc: "Convocation Hall", desc: "Awarding honors to the world's most innovative students and creators." },
    { time: "09:00 PM", title: "EDM Grand Finale & Celebration", tag: "CLOSING", loc: "Gymkhana Grounds", desc: "Massive electronic music celebration concluding Techfest 2026." }
  ]
};

window.setDay = function(dayNumber) {
  playBeep(640, 'sine', 0.08);
  document.querySelectorAll('.day-tab').forEach((tab, index) => {
    if (index + 1 === dayNumber) {
      tab.className = "day-tab px-6 py-2.5 rounded-xl border border-cyan-400 bg-cyan-500/20 text-cyan-300 font-bold transition-all";
    } else {
      tab.className = "day-tab px-6 py-2.5 rounded-xl border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white transition-all";
    }
  });

  const container = document.getElementById('timelineContainer');
  const items = timelineEvents[dayNumber];
  container.innerHTML = items.map(ev => `
    <div class="glass-panel rounded-2xl p-6 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex items-start md:items-center space-x-4">
        <div class="font-mono text-cyan-400 font-bold text-sm bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-lg whitespace-nowrap">
          ${ev.time}
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="font-orbitron font-bold text-white text-base">${ev.title}</span>
            <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">${ev.tag}</span>
          </div>
          <p class="text-xs text-slate-400 mt-1">${ev.desc}</p>
        </div>
      </div>
      <div class="flex items-center gap-2 text-xs font-mono text-slate-400 md:self-center">
        <i data-lucide="map-pin" class="w-3.5 h-3.5 text-cyan-400"></i>
        <span>${ev.loc}</span>
      </div>
    </div>
  `).join('');
  lucide.createIcons();
};

// Render initial day 1
window.setDay(1);


// 6. PASS GENERATION FORM HANDLER
window.submitPass = function() {
  playBeep(880, 'sine', 0.2);
  const name = document.getElementById('regName').value;
  const college = document.getElementById('regCollege').value;
  const track = document.getElementById('regTrack').value;

  const confirmBox = document.getElementById('passConfirmation');
  const details = document.getElementById('passDetails');
  details.textContent = `Attendee: ${name} | Institution: ${college} | Track: ${track}`;
  confirmBox.classList.remove('hidden');
  confirmBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
};
