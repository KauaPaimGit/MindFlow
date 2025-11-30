// techniques.js - Timers para exercícios
let breathInterval;
let pomoInterval;
let stretchInterval;
let breathAnimationId;

document.addEventListener('DOMContentLoaded', () => {
    const timerDisplay = document.getElementById('timer-display');
    const startBreath = document.getElementById('start-breath');
    const pauseBreath = document.getElementById('pause-breath');
    const resetBreath = document.getElementById('reset-breath');
    const canvas = document.getElementById('breath-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;

    // Respiração 4-7-8
    let breathCycle = 0;
    let breathPhase = 0; // 0: inspire, 1: segure, 2: expire
    let breathTime = 0;
    let animationRadius = 50;

    function drawBreathCircle(radius) {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.arc(100, 100, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 123, 255, 0.3)';
        ctx.fill();
        ctx.strokeStyle = 'var(--primary)';
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    function updateBreath() {
        const phases = ['Inspire', 'Segure', 'Expire'];
        const times = [4, 7, 8];
        timerDisplay.textContent = `${phases[breathPhase]}: ${times[breathPhase] - breathTime}s`;
        breathTime++;
        // Animate circle
        if (breathPhase === 0) { // Inspire
            animationRadius = 50 + (breathTime / 4) * 30;
        } else if (breathPhase === 1) { // Segure
            animationRadius = 80;
        } else { // Expire
            animationRadius = 80 - (breathTime / 8) * 30;
        }
        drawBreathCircle(animationRadius);
        if (breathTime >= times[breathPhase]) {
            breathTime = 0;
            breathPhase++;
            if (breathPhase > 2) {
                breathPhase = 0;
                breathCycle++;
                if (breathCycle >= 4) {
                    clearInterval(breathInterval);
                    timerDisplay.textContent = 'Concluído!';
                    drawBreathCircle(50);
                    return;
                }
            }
        }
    }

    startBreath.addEventListener('click', () => {
        if (breathInterval) return;
        breathInterval = setInterval(updateBreath, 1000);
        // Play sound (simple beep)
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance('Inspire');
            window.speechSynthesis.speak(utterance);
        }
    });

    pauseBreath.addEventListener('click', () => {
        clearInterval(breathInterval);
        breathInterval = null;
    });

    resetBreath.addEventListener('click', () => {
        clearInterval(breathInterval);
        breathInterval = null;
        breathCycle = 0;
        breathPhase = 0;
        breathTime = 0;
        animationRadius = 50;
        timerDisplay.textContent = 'Pronto para começar';
        drawBreathCircle(50);
    });

    // Initial draw
    drawBreathCircle(50);

    // Box Breathing
    let boxInterval;
    const boxDot = document.getElementById('box-dot');
    const boxDisplay = document.getElementById('box-timer-display');
    const startBox = document.getElementById('start-box');
    const stopBox = document.getElementById('stop-box');

    if (startBox) {
        startBox.addEventListener('click', () => {
            if (boxInterval) return;
            
            let phase = 0; // 0: Inspire, 1: Segure, 2: Expire, 3: Segure
            let second = 0;
            const phases = ['Inspire', 'Segure', 'Expire', 'Segure'];
            
            // Set initial transition for 1s steps
            boxDot.style.transition = 'top 1s linear, left 1s linear';
            
            // Reset position
            boxDot.style.top = '-10px';
            boxDot.style.left = '-10px';

            function runBoxTick() {
                second++;
                if (second > 4) {
                    second = 1;
                    phase = (phase + 1) % 4;
                }

                boxDisplay.textContent = `${phases[phase]} (${second}s)`;

                // Calculate position based on phase and second (1-4)
                // Range is -10px to 90px (total delta 100px)
                // Step is 25px
                const step = 25;
                const start = -10;
                const currentPos = start + (second * step);

                if (phase === 0) { // Top: Left to Right
                    boxDot.style.top = '-10px';
                    boxDot.style.left = `${currentPos}px`;
                } else if (phase === 1) { // Right: Top to Bottom
                    boxDot.style.left = '90px';
                    boxDot.style.top = `${currentPos}px`;
                } else if (phase === 2) { // Bottom: Right to Left
                    boxDot.style.top = '90px';
                    boxDot.style.left = `${90 - (second * 25)}px`;
                } else if (phase === 3) { // Left: Bottom to Top
                    boxDot.style.left = '-10px';
                    boxDot.style.top = `${90 - (second * 25)}px`;
                }
            }

            boxDisplay.textContent = "Prepare-se...";
            runBoxTick(); 
            boxInterval = setInterval(runBoxTick, 1000);
        });

        stopBox.addEventListener('click', () => {
            clearInterval(boxInterval);
            boxInterval = null;
            boxDisplay.textContent = 'Parado';
            boxDot.style.transition = 'none';
            boxDot.style.top = '-10px';
            boxDot.style.left = '-10px';
        });
    }

    // Pomodoro
    const pomoTimer = document.getElementById('pomodoro-timer');
    const startPomo = document.getElementById('start-pomo');
    const pausePomo = document.getElementById('pause-pomo');
    const resetPomo = document.getElementById('reset-pomo');
    const pomoWorkInput = document.getElementById('pomo-work');
    const pomoBreakInput = document.getElementById('pomo-break');
    const pomoStatus = document.getElementById('pomo-status');

    let pomoTime = 25 * 60;
    let isWork = true;

    function updatePomoDisplay() {
        const min = Math.floor(pomoTime / 60);
        const sec = pomoTime % 60;
        pomoTimer.textContent = `${min}:${sec.toString().padStart(2, '0')}`;
    }

    function updatePomo() {
        pomoTime--;
        updatePomoDisplay();

        if (pomoTime < 0) {
            clearInterval(pomoInterval);
            pomoInterval = null;
            if (isWork) {
                // Switch to Break
                const breakMin = parseInt(pomoBreakInput.value) || 5;
                pomoTime = breakMin * 60;
                isWork = false;
                pomoStatus.textContent = 'Modo: Pausa Relaxante';
                pomoTimer.style.color = 'var(--accent)';
                UI.showToast('Hora da pausa!');
                // Auto-start break? Or wait? Let's wait for user or auto-start. 
                // Standard pomodoro usually rings and waits, but let's auto-start for flow or just stop.
                // Let's stop and let user click start to acknowledge.
                startPomo.textContent = "Iniciar Pausa";
            } else {
                // Switch to Work
                const workMin = parseInt(pomoWorkInput.value) || 25;
                pomoTime = workMin * 60;
                isWork = true;
                pomoStatus.textContent = 'Modo: Foco Total';
                pomoTimer.style.color = 'var(--primary)';
                UI.showToast('Hora de trabalhar!');
                startPomo.textContent = "Iniciar Foco";
            }
            updatePomoDisplay();
        }
    }

    startPomo.addEventListener('click', () => {
        if (pomoInterval) return;
        if (startPomo.textContent.includes("Iniciar")) {
             // If starting fresh or after reset, ensure time matches input if we haven't started yet
             // But if we are paused, we just resume.
        }
        pomoInterval = setInterval(updatePomo, 1000);
        pomoStatus.textContent = isWork ? 'Focando...' : 'Relaxando...';
    });

    pausePomo.addEventListener('click', () => {
        clearInterval(pomoInterval);
        pomoInterval = null;
        pomoStatus.textContent = 'Pausado';
    });

    resetPomo.addEventListener('click', () => {
        clearInterval(pomoInterval);
        pomoInterval = null;
        isWork = true;
        const workMin = parseInt(pomoWorkInput.value) || 25;
        pomoTime = workMin * 60;
        updatePomoDisplay();
        pomoStatus.textContent = 'Pronto para focar';
        pomoTimer.style.color = 'var(--primary)';
        startPomo.textContent = "Iniciar";
    });

    // Update timer if inputs change and timer is NOT running
    [pomoWorkInput, pomoBreakInput].forEach(input => {
        if(input) {
            input.addEventListener('change', () => {
                if (!pomoInterval && isWork) {
                    const workMin = parseInt(pomoWorkInput.value) || 25;
                    pomoTime = workMin * 60;
                    updatePomoDisplay();
                }
            });
        }
    });

    // Alongamentos - timer visual
    document.querySelectorAll('.stretch-card button').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.stretch-card');
            const totalTime = parseInt(card.dataset.time) || 60;
            let timeLeft = totalTime;
            const bar = card.querySelector('.visual-timer-fill');
            
            // Reset if already running (simple check)
            if (btn.textContent.includes('Restam')) return;

            btn.disabled = true;
            bar.style.width = '100%';
            
            const interval = setInterval(() => {
                timeLeft--;
                const percentage = (timeLeft / totalTime) * 100;
                bar.style.width = `${percentage}%`;
                btn.textContent = `Restam ${timeLeft}s`;

                if (timeLeft <= 0) {
                    clearInterval(interval);
                    btn.textContent = 'Concluído!';
                    btn.disabled = false;
                    setTimeout(() => {
                        btn.textContent = `Iniciar ${totalTime}s`;
                        bar.style.width = '0%';
                    }, 3000);
                }
            }, 1000);
        });
    });

    // Modo calmo
    const calmModeBtn = document.getElementById('calm-mode');
    if (calmModeBtn) {
        calmModeBtn.addEventListener('click', () => {
            document.body.classList.toggle('calm');
        });
    }

    // Diário Guiado
    const gratitudeBtn = document.getElementById('gratitude-btn');
    const reflectionBtn = document.getElementById('reflection-btn');
    const historyBtn = document.getElementById('history-btn');
    const journalOutput = document.getElementById('journal-output');
    const journalHistory = document.getElementById('journal-history');

    if (gratitudeBtn) {
        gratitudeBtn.addEventListener('click', () => {
            journalOutput.innerHTML = `
                <h3>Exercício de Gratidão</h3>
                <p>Registre 3 coisas pelas quais você é grato hoje:</p>
                <ol>
                    <li><input type="text" placeholder="1."></li>
                    <li><input type="text" placeholder="2."></li>
                    <li><input type="text" placeholder="3."></li>
                </ol>
                <button class="btn" onclick="saveGratitude()">Salvar</button>
            `;
            journalHistory.style.display = 'none';
        });
    }

    if (reflectionBtn) {
        reflectionBtn.addEventListener('click', () => {
            journalOutput.innerHTML = `
                <h3>Reflexão Diária</h3>
                <p>O que me deixou feliz hoje?</p>
                <textarea rows="2" placeholder="Descreva..."></textarea>
                <p>O que me estressou hoje?</p>
                <textarea rows="2" placeholder="Descreva..."></textarea>
                <button class="btn" onclick="saveReflection()">Salvar</button>
            `;
            journalHistory.style.display = 'none';
        });
    }

    if (historyBtn) {
        historyBtn.addEventListener('click', () => {
            journalOutput.innerHTML = '';
            if (journalHistory.style.display === 'block') {
                journalHistory.style.display = 'none';
                historyBtn.textContent = 'Ver Histórico';
            } else {
                renderHistory();
                journalHistory.style.display = 'block';
                historyBtn.textContent = 'Ocultar Histórico';
            }
        });
    }

    function renderHistory() {
        const gratitudes = Storage.get('gratitude') || [];
        const reflections = Storage.get('reflection') || [];
        // Combine and sort by date desc
        const all = [
            ...gratitudes.map(g => ({ ...g, type: 'Gratidão' })),
            ...reflections.map(r => ({ ...r, type: 'Reflexão' }))
        ].sort((a, b) => new Date(b.date) - new Date(a.date));

        if (all.length === 0) {
            journalHistory.innerHTML = '<p style="text-align:center; color:var(--text-low);">Nenhum registro encontrado.</p>';
            return;
        }

        journalHistory.innerHTML = all.map(entry => {
            let content = '';
            if (entry.type === 'Gratidão') {
                content = `<ul>${entry.items.map(i => `<li>${i}</li>`).join('')}</ul>`;
            } else {
                content = `<p><strong>Feliz:</strong> ${entry.happy}</p><p><strong>Estresse:</strong> ${entry.stress}</p>`;
            }
            return `
                <div class="journal-entry">
                    <span class="journal-date">${new Date(entry.date).toLocaleDateString()} - ${entry.type}</span>
                    ${content}
                </div>
            `;
        }).join('');
    }

    window.saveGratitude = () => {
        const items = Array.from(journalOutput.querySelectorAll('input')).map(i => i.value).filter(v => v);
        if (items.length) {
            Storage.push('gratitude', { date: new Date().toISOString(), items });
            UI.showToast('Gratidão salva!');
            journalOutput.innerHTML = '';
        }
    };

    window.saveReflection = () => {
        const happy = journalOutput.querySelectorAll('textarea')[0].value;
        const stress = journalOutput.querySelectorAll('textarea')[1].value;
        if (happy || stress) {
            Storage.push('reflection', { date: new Date().toISOString(), happy, stress });
            UI.showToast('Reflexão salva!');
            journalOutput.innerHTML = '';
        }
    };

    // Mini-Meditação
    let meditationInterval;
    let meditationTime = 120; // 2 minutes
    const meditationTimer = document.getElementById('meditation-timer');
    const startMeditation = document.getElementById('start-meditation');
    const meditationInstructions = document.getElementById('meditation-instructions');
    const voiceToggle = document.getElementById('voice-toggle');
    const meditationVisual = document.getElementById('meditation-visual');

    const meditationSteps = [
        "Sente-se em uma posição confortável. Mantenha a coluna ereta e, quando estiver pronto, feche suavemente os olhos.",
        "Comece a trazer sua atenção para a sua respiração. Inspire profundamente pelo nariz, sentindo o ar preencher seus pulmões.",
        "Agora, expire lentamente pela boca, soltando todo o ar e relaxando os ombros.",
        "Continue respirando no seu ritmo natural. Sinta o movimento do seu peito e abdômen.",
        "Se algum pensamento surgir, apenas observe-o sem julgar, e deixe-o passar como uma nuvem no céu.",
        "Traga sua atenção de volta para o aqui e agora. Sinta o peso do seu corpo na cadeira.",
        "Aos poucos, comece a movimentar os dedos das mãos e dos pés. Quando se sentir pronto, abra os olhos devagar."
    ];

    function speak(text) {
        if (voiceToggle && voiceToggle.checked && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel(); // Stop previous
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'pt-BR';
            utterance.rate = 0.9; // Slightly slower
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
        }
    }

    if (startMeditation) {
        startMeditation.addEventListener('click', () => {
            if (meditationInterval) return;
            meditationTime = 120;
            let stepIndex = 0;
            
            // Initial state
            meditationInstructions.textContent = meditationSteps[stepIndex];
            speak(meditationSteps[stepIndex]);
            if (meditationVisual) meditationVisual.classList.add('active');
            
            // Calculate time per step based on total time
            const stepDuration = Math.floor(120 / meditationSteps.length);

            meditationInterval = setInterval(() => {
                meditationTime--;
                const min = Math.floor(meditationTime / 60);
                const sec = meditationTime % 60;
                meditationTimer.textContent = `${min}:${sec.toString().padStart(2, '0')}`;
                
                // Check if it's time for the next step
                const elapsed = 120 - meditationTime;
                const currentStep = Math.floor(elapsed / stepDuration);

                if (currentStep > stepIndex && currentStep < meditationSteps.length) {
                    stepIndex = currentStep;
                    meditationInstructions.textContent = meditationSteps[stepIndex];
                    speak(meditationSteps[stepIndex]);
                }

                if (meditationTime <= 0) {
                    clearInterval(meditationInterval);
                    meditationInterval = null;
                    meditationTimer.textContent = 'Concluído!';
                    const finalMsg = 'Parabéns! Você completou sua prática de hoje.';
                    meditationInstructions.textContent = finalMsg;
                    speak(finalMsg);
                    if (meditationVisual) meditationVisual.classList.remove('active');
                }
            }, 1000);
        });
    }

    // Sound Player (Web Audio API Generator)
    let soundTimeout;
    const soundTimerInput = document.getElementById('sound-timer');
    const setSoundTimerBtn = document.getElementById('set-sound-timer');
    const soundTimerDisplay = document.getElementById('sound-timer-display');
    const focusMixBtn = document.getElementById('focus-mix-btn');

    // Audio Context & Generators
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;
    const activeSounds = {}; // { type: { source, gain, lfo? } }

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new AudioContext();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function createNoiseBuffer(isWhite = false) {
        const bufferSize = audioCtx.sampleRate * 2; // 2 seconds
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            if (isWhite) {
                data[i] = white;
            } else {
                // Pink noise approximation (1/f)
                data[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = data[i];
                data[i] *= 3.5; // Compensate for gain loss
            }
        }
        return buffer;
    }

    function playSound(type, volume) {
        initAudio();
        if (activeSounds[type]) return; // Already playing

        // Create buffer based on type
        const buffer = createNoiseBuffer(type === 'white');
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const gainNode = audioCtx.createGain();
        gainNode.gain.value = volume;

        const filter = audioCtx.createBiquadFilter();
        
        // Sound Profiles
        if (type === 'rain') {
            filter.type = 'lowpass';
            filter.frequency.value = 800;
            source.connect(filter);
            filter.connect(gainNode);
        } else if (type === 'ocean') {
            filter.type = 'lowpass';
            filter.frequency.value = 400;
            // Ocean Wave LFO
            const lfo = audioCtx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.value = 0.15; // 0.15 Hz wave cycle
            const lfoGain = audioCtx.createGain();
            lfoGain.gain.value = 0.3; // Modulation depth
            lfo.connect(lfoGain);
            lfoGain.connect(gainNode.gain);
            lfo.start();
            activeSounds[type] = { source, gain: gainNode, lfo }; // Store LFO to stop it
            
            source.connect(filter);
            filter.connect(gainNode);
        } else if (type === 'wind') {
            // Wind: Bandpass filter modulated by LFO
            filter.type = 'bandpass';
            filter.frequency.value = 400;
            filter.Q.value = 0.5; // Wide band

            const lfo = audioCtx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.value = 0.1; // Slow gusts
            const lfoGain = audioCtx.createGain();
            lfoGain.gain.value = 200; // Modulate frequency by +/- 200Hz
            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);
            lfo.start();
            
            activeSounds[type] = { source, gain: gainNode, lfo };

            source.connect(filter);
            filter.connect(gainNode);
        } else if (type === 'brown') {
            // Pure Brown Noise (Deep Rumble)
            filter.type = 'lowpass';
            filter.frequency.value = 300; // Cut off high hiss
            source.connect(filter);
            filter.connect(gainNode);
        } else if (type === 'white') {
            // Pure White Noise (Static)
            // No filter needed, or very slight lowpass to soften harshness
            filter.type = 'lowpass';
            filter.frequency.value = 10000; 
            source.connect(filter);
            filter.connect(gainNode);
        } else if (type === 'binaural') {
            // Binaural Beats (Theta 6Hz - Deep Relaxation)
            // Requires 2 oscillators, not the noise buffer
            
            const oscLeft = audioCtx.createOscillator();
            const oscRight = audioCtx.createOscillator();
            const merger = audioCtx.createChannelMerger(2);

            oscLeft.type = 'sine';
            oscLeft.frequency.value = 200; // Base freq
            
            oscRight.type = 'sine';
            oscRight.frequency.value = 206; // 200 + 6Hz beat

            // Connect directly to merger inputs: 0=Left, 1=Right
            oscLeft.connect(merger, 0, 0);
            oscRight.connect(merger, 0, 1);

            merger.connect(gainNode);
            
            oscLeft.start();
            oscRight.start();

            activeSounds[type] = { source: { stop: () => { oscLeft.stop(); oscRight.stop(); } }, gain: gainNode };
            gainNode.connect(audioCtx.destination);
            return; // Skip default connect
        }

        gainNode.connect(audioCtx.destination);
        if (type !== 'binaural') source.start();
        
        if (!activeSounds[type]) { // If not ocean/wind/binaural (already set)
            activeSounds[type] = { source, gain: gainNode };
        }
    }

    function stopSound(type) {
        if (activeSounds[type]) {
            activeSounds[type].source.stop();
            if (activeSounds[type].lfo) activeSounds[type].lfo.stop();
            delete activeSounds[type];
        }
    }

    // UI Handlers
    document.querySelectorAll('.toggle-sound').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.sound-card');
            const type = card.dataset.sound;
            const volume = parseFloat(card.querySelector('.sound-volume').value);
            
            if (activeSounds[type]) {
                stopSound(type);
                card.classList.remove('playing');
            } else {
                playSound(type, volume);
                card.classList.add('playing');
            }
        });
    });

    document.querySelectorAll('.sound-volume').forEach(input => {
        input.addEventListener('input', (e) => {
            const card = e.target.closest('.sound-card');
            const type = card.dataset.sound;
            if (activeSounds[type]) {
                activeSounds[type].gain.gain.value = e.target.value;
            }
        });
    });

    if (setSoundTimerBtn) {
        setSoundTimerBtn.addEventListener('click', () => {
            const mins = parseInt(soundTimerInput.value);
            if (mins > 0) {
                clearTimeout(soundTimeout);
                soundTimerDisplay.textContent = `Parando em ${mins} min...`;
                soundTimeout = setTimeout(() => {
                    Object.keys(activeSounds).forEach(type => {
                        stopSound(type);
                        document.querySelector(`.sound-card[data-sound="${type}"]`).classList.remove('playing');
                    });
                    soundTimerDisplay.textContent = 'Sons parados.';
                }, mins * 60 * 1000);
            }
        });
    }

    if (focusMixBtn) {
        focusMixBtn.addEventListener('click', () => {
            // Stop all first
            Object.keys(activeSounds).forEach(type => {
                stopSound(type);
                document.querySelector(`.sound-card[data-sound="${type}"]`).classList.remove('playing');
            });
            
            // Play Rain and Forest
            const rainCard = document.querySelector('.sound-card[data-sound="rain"]');
            const windCard = document.querySelector('.sound-card[data-sound="wind"]');
            
            if (rainCard && windCard) {
                // Update UI sliders
                rainCard.querySelector('.sound-volume').value = 0.3;
                windCard.querySelector('.sound-volume').value = 0.2;
                
                playSound('rain', 0.3);
                playSound('wind', 0.2);
                
                rainCard.classList.add('playing');
                windCard.classList.add('playing');
                
                UI.showToast('Modo Foco ativado (Chuva + Vento)');
            }
        });
    }

    // Remove old window.toggleSound if exists to avoid conflicts
    window.toggleSound = null;
});
