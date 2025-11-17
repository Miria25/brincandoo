// app.js - Funcionalidades gerais da aplicação

document.addEventListener('DOMContentLoaded', function() {
    console.log('Aplicação carregada');
    
    // Verificar autenticação
    checkAuth();
    
    // Inicializar funcionalidades gerais
    initLogin();
    initRegister();
    initLogout();
    initActivities();
    initGames();
    initCharts();
    initProfile();
});

// Verificação de autenticação
function checkAuth() {
    const token = localStorage.getItem('authToken');
    if (!token) return true;

    const currentPage = window.location.pathname.split('/').pop();

    // Páginas que requerem autenticação
    const protectedPages = ['index.html', 'dashboard.html', 'perfil.html', 'atividades.html', 'atividade-detalhe.html'];

    if (protectedPages.includes(currentPage) && !token) {
        window.location.href = 'login.html';
        return false;
    }

    // Se já está autenticado, redireciona das páginas de auth para a página principal
    const authPages = ['login.html', 'cadastro.html', 'nova-senha.html'];
    if (authPages.includes(currentPage) && token) {
        window.location.href = 'index.html';
        return false;
    }

    return true;
}

// Formulário de login
function initLogin() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = document.getElementById('email');
        const password = document.getElementById('password');

        if (!email || !password) return;

        // Simulação de autenticação
        if (email.value && password.value) {
            localStorage.setItem('authToken', 'simulated-token');
            localStorage.setItem('user', JSON.stringify({
                name: 'Maria Silva',
                email: email.value,
                type: 'parent'
            }));

            window.location.href = 'index.html';
        } else {
            alert('Por favor, preencha todos os campos.');
        }
    });
}

// Formulário de cadastro
function initRegister() {
    const registerForm = document.getElementById('register-form');
    if (!registerForm) return;

    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const fullname = document.getElementById('fullname');
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirm-password');
        const userType = document.getElementById('user-type');
        const terms = document.getElementById('terms');

        if (!fullname || !email || !password || !confirmPassword || !userType || !terms) return;

        // Validações
        if (password.value !== confirmPassword.value) {
            alert('As senhas não coincidem.');
            return;
        }

        if (!terms.checked) {
            alert('Você deve aceitar os termos de uso.');
            return;
        }

        if (fullname.value && email.value && password.value && userType.value) {
            // Simulação de cadastro
            localStorage.setItem('authToken', 'simulated-token');
            localStorage.setItem('user', JSON.stringify({
                name: fullname.value,
                email: email.value,
                type: userType.value
            }));

            window.location.href = 'index.html';
        } else {
            alert('Por favor, preencha todos os campos.');
        }
    });
}

// Logout
function initLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (!logoutBtn) return;

    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });
}

// Filtro de atividades
function initActivities() {
    const categoryFilter = document.getElementById('category-filter');
    const difficultyFilter = document.getElementById('difficulty-filter');

    if (!categoryFilter || !difficultyFilter) return;

    function filterActivities() {
        const category = categoryFilter.value;
        const difficulty = difficultyFilter.value;
        const activities = document.querySelectorAll('.activity-card');

        activities.forEach(activity => {
            const activityCategory = activity.getAttribute('data-category');
            const activityDifficulty = activity.getAttribute('data-difficulty');

            const categoryMatch = category === 'all' || category === activityCategory;
            const difficultyMatch = difficulty === 'all' || difficulty === activityDifficulty;

            if (categoryMatch && difficultyMatch) {
                activity.style.display = 'flex';
            } else {
                activity.style.display = 'none';
            }
        });
    }

    categoryFilter.addEventListener('change', filterActivities);
    difficultyFilter.addEventListener('change', filterActivities);
}

// Jogos e atividades
function initGames() {
    const playSoundBtn = document.getElementById('play-sound');
    const optionCards = document.querySelectorAll('.option-card');
    const feedbackMessage = document.getElementById('feedback-message');
    const nextBtn = document.getElementById('next-btn');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');

    if (!playSoundBtn || optionCards.length === 0) return;

    let currentProgress = 0;
    const totalQuestions = 5;

    playSoundBtn.addEventListener('click', function() {
        console.log('Reproduzindo som da vogal A');
    });

    optionCards.forEach(card => {
        card.addEventListener('click', function() {
            const isCorrect = this.getAttribute('data-correct') === 'true';

            if (isCorrect) {
                this.style.borderColor = '#51cf66';
                this.style.backgroundColor = 'rgba(81, 207, 102, 0.1)';

                if (feedbackMessage) {
                    feedbackMessage.classList.remove('feedback-hidden');
                    feedbackMessage.innerHTML = '<i class="fas fa-check"></i><span>Parabéns! Você acertou!</span>';
                    feedbackMessage.style.background = '#51cf66';
                }

                if (nextBtn) {
                    nextBtn.classList.remove('btn-hidden');
                }

                // Atualizar progresso
                currentProgress++;
                const progressPercent = (currentProgress / totalQuestions) * 100;
                if (progressFill) {
                    progressFill.style.width = `${progressPercent}%`;
                }
                if (progressText) {
                    progressText.textContent = `${currentProgress} de ${totalQuestions} completos`;
                }
            } else {
                this.style.borderColor = '#ff6b6b';
                this.style.backgroundColor = 'rgba(255, 107, 107, 0.1)';

                if (feedbackMessage) {
                    feedbackMessage.classList.remove('feedback-hidden');
                    feedbackMessage.innerHTML = '<i class="fas fa-times"></i><span>Tente novamente!</span>';
                    feedbackMessage.style.background = '#ff6b6b';
                }
            }

            // Desabilitar cliques após resposta
            optionCards.forEach(c => {
                c.style.pointerEvents = 'none';
            });
        });
    });

    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            alert('Próxima pergunta carregada!');

            // Reset para próxima pergunta
            optionCards.forEach(card => {
                card.style.borderColor = 'transparent';
                card.style.backgroundColor = '';
                card.style.pointerEvents = 'auto';
            });

            if (feedbackMessage) {
                feedbackMessage.classList.add('feedback-hidden');
            }
            if (nextBtn) {
                nextBtn.classList.add('btn-hidden');
            }
        });
    }
}

// Gráficos
function initCharts() {
    const categoryChart = document.getElementById('categoryChart');
    const progressChart = document.getElementById('progressChart');

    if (!categoryChart || !progressChart || typeof Chart === 'undefined') return;

    const categoryCtx = categoryChart.getContext('2d');
    const progressCtx = progressChart.getContext('2d');

    // Gráfico de categorias
    new Chart(categoryCtx, {
        type: 'doughnut',
        data: {
            labels: ['Vogais', 'Sílabas', 'Palavras', 'Frases'],
            datasets: [{
                data: [30, 25, 35, 10],
                backgroundColor: ['#4e54c8', '#8f94fb', '#4ecdc4', '#ff6b6b'],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Gráfico de progresso
    new Chart(progressCtx, {
        type: 'line',
        data: {
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
            datasets: [{
                label: 'Progresso (%)',
                data: [65, 72, 80, 87],
                borderColor: '#4e54c8',
                backgroundColor: 'rgba(78, 84, 200, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

// Perfil do usuário
function initProfile() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;

    // Atualizar nome do usuário
    const userNameElements = document.querySelectorAll('.profile-info h2, .dashboard-header h2');
    userNameElements.forEach(element => {
        if (element.textContent.includes('João')) {
            element.textContent = element.textContent.replace('João', user.name.split(' ')[0]);
        }
    });

    // Preencher formulário de perfil
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const userTypeSelect = document.getElementById('user-type');

    if (nameInput) nameInput.value = user.name;
    if (emailInput) emailInput.value = user.email;
    if (userTypeSelect) userTypeSelect.value = user.type;
}