// mood.js - Lógica do diário de humor
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('mood-form');
    const scoreInput = document.getElementById('mood-score');
    const desc = document.getElementById('mood-desc');
    const emojiDisplay = document.getElementById('mood-emoji');
    const saveBtn = document.getElementById('save-btn');
    const speechBtn = document.getElementById('speech-btn');
    const noteTextarea = document.getElementById('note');
    const gratitudeInput = document.getElementById('gratitude');

    const emojis = ['😢', '🙁', '😐', '🙂', '🤩'];
    const labels = ['Muito mal', 'Mal', 'Neutro', 'Bem', 'Muito bem'];

    // Atualizar descrição do score e emoji
    function updateMoodVisuals() {
        const val = parseInt(scoreInput.value);
        desc.textContent = `${val} - ${labels[val - 1]}`;
        emojiDisplay.textContent = emojis[val - 1];
        emojiDisplay.style.transform = 'scale(1.2)';
        setTimeout(() => emojiDisplay.style.transform = 'scale(1)', 200);
    }

    scoreInput.addEventListener('input', updateMoodVisuals);

    // Verificar se já salvou hoje
    const today = new Date().toISOString().split('T')[0];
    const existing = Storage.getByDate('mood', today);
    if (existing) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Já salvo hoje';
        // Preencher form com dados existentes
        scoreInput.value = existing.score;
        updateMoodVisuals();
        document.querySelectorAll('input[name="tags"]').forEach(cb => {
            if (existing.tags.includes(cb.value)) cb.checked = true;
        });
        noteTextarea.value = existing.note || '';
        if (gratitudeInput) gratitudeInput.value = existing.gratitude || '';
    }

    // Web Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'pt-BR';
        recognition.continuous = false;
        recognition.interimResults = false;

        speechBtn.addEventListener('click', () => {
            recognition.start();
            speechBtn.textContent = '🎙️';
            UI.showToast('Fale sua nota...');
        });

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            noteTextarea.value += (noteTextarea.value ? ' ' : '') + transcript;
            speechBtn.textContent = '🎤';
            UI.showToast('Nota adicionada por voz');
        };

        recognition.onerror = () => {
            speechBtn.textContent = '🎤';
            UI.showToast('Erro no reconhecimento de voz');
        };

        recognition.onend = () => {
            speechBtn.textContent = '🎤';
        };
    } else {
        speechBtn.style.display = 'none';
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (saveBtn.disabled) return;

        const score = parseInt(scoreInput.value);
        const tags = Array.from(document.querySelectorAll('input[name="tags"]:checked')).map(cb => cb.value);
        const note = noteTextarea.value;
        const gratitude = gratitudeInput ? gratitudeInput.value : '';

        const entry = { date: today, score, tags, note, gratitude };
        Storage.push('mood', entry);
        UI.showToast('Humor salvo com sucesso!');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Salvo!';
    });

    // Compartilhar reflexão
    document.getElementById('share-reflection-btn').addEventListener('click', () => {
        const score = parseInt(scoreInput.value);
        const note = noteTextarea.value;
        const gratitude = gratitudeInput ? gratitudeInput.value : '';
        
        if (!note.trim() && !gratitude.trim()) {
            UI.showToast('Adicione uma nota ou gratidão para compartilhar');
            return;
        }
        const emoji = emojis[score - 1];
        let text = `Humor hoje: ${emoji}\n`;
        if (gratitude) text += `\n🙏 Grato por: ${gratitude}`;
        if (note) text += `\n\n📝 ${note}`;
        text += `\n\n#MindQuiz #BemEstar`;
        
        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    });
});
