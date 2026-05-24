const textarea = document.getElementById("textInput");
const charCountEl = document.getElementById("charCount");
const voiceSelect = document.getElementById("voiceSelect");
const rateInput = document.getElementById("rate");
const pitchInput = document.getElementById("pitch");
const rateValue = document.getElementById("rateValue");
const pitchValue = document.getElementById("pitchValue");
const buttonsDiv = document.getElementById("buttons");
const speakBtn = document.getElementById("speakBtn");
const visualizer = document.getElementById("visualizer");
const barsContainer = document.getElementById("bars");
const clearBtn = document.getElementById("clearBtn");

let voices = [];
let isSpeaking = false;
let isPaused = false;

// Load voices
function loadVoices() {
    voices = speechSynthesis.getVoices();
    voiceSelect.innerHTML = "";
    voices.forEach((v, i) => {
        const opt = document.createElement("option");
        opt.value = i;
        opt.textContent = `${v.name} (${v.lang})`;
        voiceSelect.appendChild(opt);
    });
}

loadVoices();
speechSynthesis.onvoiceschanged = loadVoices;

// Char count
textarea.addEventListener("input", () => {
    const len = textarea.value.length;
    charCountEl.textContent = `${len.toLocaleString()}/5,000`;
    speakBtn.disabled = !textarea.value.trim();
    clearBtn.classList.toggle("hidden", !textarea.value || isSpeaking);
});

// Sliders
rateInput.addEventListener("input", () => {
    rateValue.textContent = parseFloat(rateInput.value).toFixed(1) + "x";
});

pitchInput.addEventListener("input", () => {
    pitchValue.textContent = parseFloat(pitchInput.value).toFixed(1);
});

// Create visualizer bars
function createBars() {
    barsContainer.innerHTML = "";
    for (let i = 0; i < 12; i++) {
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.background = `hsl(${175 + i * 12}, 70%, 55%)`;
        bar.style.setProperty("--bar-height", `${16 + Math.random() * 16}px`);
        bar.style.animationDuration = `${0.4 + Math.random() * 0.3}s`;
        bar.style.animationDelay = `${i * 0.05}s`;
        barsContainer.appendChild(bar);
    }
}

function showSpeakingUI() {
    isSpeaking = true;
    buttonsDiv.innerHTML = "";

    const pauseBtn = document.createElement("button");
    pauseBtn.className = "btn-pause";
    pauseBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg><span>Pause</span>`;
    pauseBtn.style.animation = "btnEnter 0.3s ease-out";

    pauseBtn.addEventListener("click", () => {
        if (isPaused) {
            speechSynthesis.resume();
            isPaused = false;
            pauseBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg><span>Pause</span>`;
            visualizer.classList.remove("hidden");
        } else {
            speechSynthesis.pause();
            isPaused = true;
            pauseBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="6 3 20 12 6 21 6 3"/></svg><span>Resume</span>`;
            visualizer.classList.add("hidden");
        }
    });

    const stopBtn = document.createElement("button");
    stopBtn.className = "btn-stop";
    stopBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`;
    stopBtn.style.animation = "btnEnter 0.3s 0.1s ease-out both";
    stopBtn.addEventListener("click", handleStop);

    buttonsDiv.appendChild(pauseBtn);
    buttonsDiv.appendChild(stopBtn);

    createBars();
    visualizer.classList.remove("hidden");
    clearBtn.classList.add("hidden");
}

function showIdleUI() {
    isSpeaking = false;
    isPaused = false;
    buttonsDiv.innerHTML = "";

    const btn = document.createElement("button");
    btn.className = "btn-speak";
    btn.id = "speakBtn";
    btn.disabled = !textarea.value.trim();
    btn.innerHTML = `<div class="btn-shimmer"></div><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span>Convert to Speech</span>`;
    btn.addEventListener("click", handleSpeak);
    buttonsDiv.appendChild(btn);

    visualizer.classList.add("hidden");
    clearBtn.classList.toggle("hidden", !textarea.value);
}

function handleSpeak() {
    if (!textarea.value.trim()) return;
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textarea.value);
    const idx = parseInt(voiceSelect.value);
    if (voices[idx]) utterance.voice = voices[idx];
    utterance.rate = parseFloat(rateInput.value);
    utterance.pitch = parseFloat(pitchInput.value);
    utterance.onend = showIdleUI;
    speechSynthesis.speak(utterance);
    showSpeakingUI();
}

function handleStop() {
    speechSynthesis.cancel();
    showIdleUI();
}

// Initial speak button listener
speakBtn.addEventListener("click", handleSpeak);

// Clear
clearBtn.addEventListener("click", () => {
    textarea.value = "";
    charCountEl.textContent = "0/5,000";
    clearBtn.classList.add("hidden");
    const btn = document.getElementById("speakBtn") || buttonsDiv.querySelector(".btn-speak");
    if (btn) btn.disabled = true;
});
