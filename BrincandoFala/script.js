// script.js - Funcionalidades JavaScript para o Brincando com a Fala

// Verificação de autenticação
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const currentPage = window.location.pathname.split('/').pop();
    
    // Páginas que requerem autenticação
    const protectedPages = ['index.html', 'dashboard.html', 'perfil.html', 'atividades.html', 'atividade-detalhe.html'];
    
    if (protectedPages.includes(currentPage) && !token) {
        window.location.href = 'login.html';
        return false;
    }
    
    // Se já está autenticado, redireciona do login/cadastro para a página principal
    if ((currentPage === 'login.html' || currentPage === 'cadastro.html') && token) {
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// Manipulação de formulários de autenticação
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    checkAuth();
    
    // Formulário de login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Simulação de autenticação
            if (email && password) {
                // Em uma aplicação real, isso seria uma chamada API
                localStorage.setItem('authToken', 'simulated-token');
                localStorage.setItem('user', JSON.stringify({
                    name: 'Maria Silva',
                    email: email,
                    type: 'parent'
                }));
                
                window.location.href = 'index.html';
            } else {
                alert('Por favor, preencha todos os campos.');
            }
        });
    }
    
    // Formulário de cadastro
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const fullname = document.getElementById('fullname').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            const userType = document.getElementById('user-type').value;
            const terms = document.getElementById('terms').checked;
            
            // Validações
            if (password !== confirmPassword) {
                alert('As senhas não coincidem.');
                return;
            }
            
            if (!terms) {
                alert('Você deve aceitar os termos de uso.');
                return;
            }
            
            if (fullname && email && password && userType) {
                // Simulação de cadastro
                localStorage.setItem('authToken', 'simulated-token');
                localStorage.setItem('user', JSON.stringify({
                    name: fullname,
                    email: email,
                    type: userType
                }));
                
                window.location.href = 'index.html';
            } else {
                alert('Por favor, preencha todos os campos.');
            }
        });
    }
    
    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }
    
     
    // Gráficos do dashboard
    if (document.getElementById('categoryChart')) {
        // Dados simulados para os gráficos
        const categoryCtx = document.getElementById('categoryChart').getContext('2d');
        const progressCtx = document.getElementById('progressChart').getContext('2d');
        
        // Gráfico de categorias
        new Chart(categoryCtx, {
            type: 'doughnut',
            data: {
                labels: ['Vogais', 'Sílabas', 'Palavras', 'Frases'],
                datasets: [{
                    data: [30, 25, 35, 10],
                    backgroundColor: [
                        '#4e54c8',
                        '#8f94fb',
                        '#4ecdc4',
                        '#ff6b6b'
                    ],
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
    
    // Atualizar informações do usuário no perfil
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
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
    // script.js - Atualizado com chamadas API

const API_BASE_URL = 'http://localhost/brincando_com_a_fala/api';

// Função para fazer requisições API
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('authToken');
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        ...options
    };
    
    if (options.body) {
        config.body = JSON.stringify(options.body);
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erro na requisição');
        }
        
        return data;
    } catch (error) {
        console.error('Erro API:', error);
        throw error;
    }
}

// Cadastro de usuário
async function registerUser(userData) {
    return await apiRequest('/usuarios/cadastrar.php', {
        method: 'POST',
        body: userData
    });
}

// Login
async function loginUser(credentials) {
    return await apiRequest('/usuarios/login.php', {
        method: 'POST',
        body: credentials
    });
}

// Cadastro de criança
async function registerChild(childData) {
    return await apiRequest('/criancas/cadastrar.php', {
        method: 'POST',
        body: childData
    });
}

// Exemplo de uso no formulário de cadastro
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('register-form');
    
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                nome_completo: document.getElementById('fullname').value,
                email: document.getElementById('email').value,
                senha: document.getElementById('password').value,
                tipo_usuario: 'parent'
            };
            
            try {
                const result = await registerUser(formData);
                
                if (result.success) {
                    // Salvar token e dados do usuário
                    localStorage.setItem('authToken', result.token);
                    localStorage.setItem('user', JSON.stringify(result.usuario));
                    
                    alert('Cadastro realizado com sucesso!');
                    window.location.href = 'crianca.html';
                }
            } catch (error) {
                alert('Erro no cadastro: ' + error.message);
            }
        });
    }
    
    // Formulário de cadastro da criança
    const childForm = document.getElementById('childForm');
    
    if (childForm) {
        childForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const user = JSON.parse(localStorage.getItem('user'));
            
            const formData = {
                usuario_id: user.id,
                nome: document.getElementById('childName').value,
                data_nascimento: document.getElementById('birthDate').value,
                idade: parseInt(document.getElementById('idade').value),
                ano_escolar: document.getElementById('schoolYear').value,
                nivel_suporte: document.getElementById('autismLevel').value,
                verbal: document.getElementById('verbal').value,
                avatar_url: currentAvatar // variável do seu script
            };
            
            try {
                const result = await registerChild(formData);
                
                if (result.success) {
                    alert('Criança cadastrada com sucesso!');
                    window.location.href = 'index.html';
                }
            } catch (error) {
                alert('Erro ao cadastrar criança: ' + error.message);
            }
        });
    }
});
});