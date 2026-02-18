let questions = [
    "Tell me about yourself.",
    "What are your strengths?",
    "Why should we hire you?",
    "Describe a challenging situation and how you resolved it.",
    "Where do you see yourself in 5 years?"
];

let currentQuestion = -1;
let answers = [];
let timerInterval = null;
const QUESTION_TIME = 60; // seconds per question

function loadState() {
    const saved = localStorage.getItem('ai_interviewer_answers');
    if (saved) {
        try { answers = JSON.parse(saved); } catch (e) { answers = []; }
    }
    if (!Array.isArray(answers)) answers = [];
    while (answers.length < questions.length) answers.push('');
}

function saveState() {
    localStorage.setItem('ai_interviewer_answers', JSON.stringify(answers));
}

function startInterview() {
    loadState();
    currentQuestion = 0;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('prevBtn').disabled = false;
    document.getElementById('nextBtn').disabled = false;
    document.getElementById('submitBtn').disabled = false;
    document.getElementById('hintBtn').disabled = false;
    document.getElementById('speakBtn').disabled = false;
    showQuestion();
}

function showQuestion() {
    clearTimer();
    document.getElementById('question').innerText = questions[currentQuestion];
    const answerEl = document.getElementById('answer');
    answerEl.value = answers[currentQuestion] || '';
    updateProgress();
    updateSavedAnswers();
    document.getElementById('feedback').innerText = '';
    startTimer(QUESTION_TIME);
}

function nextQuestion() {
    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        showQuestion();
    } else {
        finishInterview();
    }
}

function prevQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        showQuestion();
    }
}

function submitAnswer() {
    const text = document.getElementById('answer').value.trim();
    answers[currentQuestion] = text;
    saveState();
    const score = computeScore(text, currentQuestion);
    const fb = document.getElementById('feedback');
    fb.innerText = `Score: ${score}/100`;
    fb.style.color = score > 60 ? 'green' : (score > 30 ? 'orange' : 'red');
}

function finishInterview() {
    clearTimer();
    document.getElementById('question').innerText = 'Interview Finished!';
    document.getElementById('answer').value = '';
    document.getElementById('submitBtn').disabled = true;
    document.getElementById('nextBtn').disabled = true;
    updateProgress();
}

function updateProgress() {
    const filled = Math.max(0, Math.min(100, Math.round(((currentQuestion + 1) / questions.length) * 100)));
    document.getElementById('progressFill').style.width = `${filled}%`;
}

function updateSavedAnswers() {
    const container = document.getElementById('savedAnswers');
    container.innerHTML = '';
    answers.forEach((a, i) => {
        const short = a ? (a.length > 120 ? a.slice(0,120) + '...' : a) : '<empty>';
        const el = document.createElement('div');
        el.innerHTML = `<strong>Q${i+1}:</strong> ${short}`;
        container.appendChild(el);
    });
}

function computeScore(text, questionIndex) {
    if (!text) return 0;
    const keywordsMap = [
        ['team', 'experience', 'background', 'passion'],
        ['organized','detail','helpful','strength','skill'],
        ['value','contribute','fit','impact'],
        ['challenge','problem','resolved','learned','improved'],
        ['grow','career','learn','lead']
    ];
    const keywords = keywordsMap[questionIndex] || [];
    let score = 10; // base
    const low = text.toLowerCase();
    keywords.forEach(k => { if (low.includes(k)) score += 18; });
    // bonus for length and specificity
    if (text.length > 150) score += 20;
    score = Math.min(100, score);
    return score;
}

function startTimer(seconds) {
    let remaining = seconds;
    const timerEl = document.getElementById('timer');
    timerEl.innerText = `${remaining}s`;
    timerInterval = setInterval(() => {
        remaining--;
        timerEl.innerText = `${remaining}s`;
        if (remaining <= 0) {
            clearTimer();
            autoSubmitAndNext();
        }
    }, 1000);
}

function clearTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    const timerEl = document.getElementById('timer');
    if (timerEl) timerEl.innerText = '--';
}

function autoSubmitAndNext() {
    submitAnswer();
    setTimeout(() => nextQuestion(), 700);
}

function showHint() {
    const sample = answers[currentQuestion] || '';
    const hint = sample ? sample.slice(0, 60) + (sample.length > 60 ? '...' : '') : 'Try mentioning your achievements and measurable outcomes.';
    alert('Hint: ' + hint);
}

function speakQuestion() {
    const q = questions[currentQuestion];
    if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(q);
        window.speechSynthesis.speak(utter);
    } else {
        alert(q);
    }
}

// keyboard shortcuts: Ctrl+Enter submit, Left/Right arrows navigate
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        if (currentQuestion >= 0) submitAnswer();
    }
    if (e.key === 'ArrowRight') nextQuestion();
    if (e.key === 'ArrowLeft') prevQuestion();
});

// initialize state when page loads
window.addEventListener('load', () => {
    loadState();
    // ensure answers array length
    while (answers.length < questions.length) answers.push('');
    updateSavedAnswers();
});
