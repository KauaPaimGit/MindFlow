// quiz.js - Lógica do quiz
const questionPool = [
    {
        question: 'Como foi a qualidade do seu sono ontem?',
        options: ['Muito ruim', 'Ruim', 'Regular', 'Boa', 'Excelente'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Qual o nível de estresse que você sentiu hoje?',
        options: ['Muito alto', 'Alto', 'Médio', 'Baixo', 'Nenhum'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Como está seu foco hoje?',
        options: ['Muito disperso', 'Disperso', 'Neutro', 'Focado', 'Muito focado'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Como foi sua interação social hoje?',
        options: ['Muito isolado', 'Isolado', 'Neutro', 'Social', 'Muito social'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Qual seu nível de energia hoje?',
        options: ['Muito baixo', 'Baixo', 'Neutro', 'Alto', 'Muito alto'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Como você se sente em relação à sua produtividade hoje?',
        options: ['Muito improdutivo', 'Improdutivo', 'Neutro', 'Produtivo', 'Muito produtivo'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Qual sua autopercepção de bem-estar emocional hoje?',
        options: ['Muito ruim', 'Ruim', 'Regular', 'Boa', 'Excelente'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Você conseguiu reservar um tempo para si mesmo hoje?',
        options: ['Não, nenhum', 'Muito pouco', 'Um pouco', 'Sim, razoável', 'Sim, bastante'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Como está sua alimentação hoje?',
        options: ['Muito desequilibrada', 'Desequilibrada', 'Regular', 'Saudável', 'Muito saudável'],
        scores: [0, 25, 50, 75, 100]
    },
    {
        question: 'Você praticou alguma atividade física?',
        options: ['Nenhuma', 'Leve movimento', 'Caminhada curta', 'Exercício moderado', 'Treino intenso'],
        scores: [0, 25, 50, 75, 100]
    }
];

// Select 5 random questions for the day
function getDailyQuestions() {
    // Use date as seed to ensure same questions for the same day if reloaded
    const today = new Date().toISOString().split('T')[0];
    const seed = today.split('-').join('');
    // Simple pseudo-random generator based on date
    let m_w = parseInt(seed);
    let m_z = 987654321;
    const mask = 0xffffffff;

    const random = () => {
        m_z = (36969 * (m_z & 65535) + (m_z >> 16)) & mask;
        m_w = (18000 * (m_w & 65535) + (m_w >> 16)) & mask;
        let result = ((m_z << 16) + m_w) & mask;
        result /= 4294967296;
        return result + 0.5;
    }

    const shuffled = [...questionPool].sort(() => 0.5 - random());
    return shuffled.slice(0, 5);
}

const questions = getDailyQuestions();

let currentQuestion = 0;
let answers = [];
let totalScore = 0;

document.addEventListener('DOMContentLoaded', () => {
    const questionEl = document.getElementById('question');
    const optionsEl = document.getElementById('options');
    const nextBtn = document.getElementById('next-btn');
    const progressEl = document.getElementById('progress');
    const resultEl = document.getElementById('result');
    const scoreEl = document.getElementById('score');
    const feedbackEl = document.getElementById('feedback');

    function renderQuestion() {
        const q = questions[currentQuestion];
        questionEl.textContent = q.question;
        optionsEl.innerHTML = q.options.map((opt, i) => `
            <label><input type="radio" name="option" value="${i}"> ${opt}</label>
        `).join('');
        progressEl.textContent = `${currentQuestion + 1}/${questions.length}`;
        nextBtn.disabled = true;
    }

    optionsEl.addEventListener('change', () => {
        nextBtn.disabled = false;
    });

    nextBtn.addEventListener('click', () => {
        const selected = document.querySelector('input[name="option"]:checked');
        if (!selected) return;
        const idx = parseInt(selected.value);
        answers.push(idx);
        totalScore += questions[currentQuestion].scores[idx];
        currentQuestion++;
        if (currentQuestion < questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    });

    function showResult() {
        document.getElementById('quiz-container').style.display = 'none';
        resultEl.style.display = 'block';
        
        // Normalize score to 0-100
        const finalScore = Math.round(totalScore / questions.length);
        
        scoreEl.innerHTML = `<span style="font-size:3rem; font-weight:bold; color:var(--primary);">${finalScore}</span><span style="font-size:1.5rem; color:var(--text-med);">/100</span>`;
        
        let feedback = '';
        let color = '';
        
        if (finalScore >= 80) {
            feedback = 'Excelente! Você está cuidando muito bem de si mesmo. Continue assim!';
            color = 'var(--success)';
        } else if (finalScore >= 60) {
            feedback = 'Muito bom! Você está equilibrado, mas sempre há espaço para pequenas melhorias.';
            color = 'var(--primary)';
        } else if (finalScore >= 40) {
            feedback = 'Atenção moderada. Talvez seja hora de fazer uma pausa e praticar uma técnica de respiração.';
            color = 'var(--warn)';
        } else {
            feedback = 'Cuidado. Seus níveis parecem baixos hoje. Considere priorizar seu descanso e bem-estar agora.';
            color = 'var(--danger)';
        }
        
        feedbackEl.innerHTML = `<p style="font-size:1.1rem; color:${color}; font-weight:600;">${feedback}</p>`;

        // Salvar
        const today = new Date().toISOString().split('T')[0];
        Storage.push('quiz', { date: today, score: finalScore, answers });
    }

    renderQuestion();
});
