// crianca.js - Arquivo para o cadastro da criança
document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const form = document.getElementById('childForm');
    const takePhotoBtn = document.getElementById('takePhoto');
    const choosePhotoBtn = document.getElementById('choosePhoto');
    const chooseAvatarBtn = document.getElementById('chooseAvatar');
    const removePhotoBtn = document.getElementById('removePhoto');
    const avatarPreview = document.getElementById('avatarPreview');
    const noAvatar = document.getElementById('noAvatar');
    const birthDateInput = document.getElementById('birthDate');
    const ageInput = document.getElementById('idade');
    const ageFill = document.getElementById('ageFill');
    
    // Modais
    const cameraModal = document.getElementById('cameraModal');
    const galleryModal = document.getElementById('galleryModal');
    const avatarModal = document.getElementById('avatarModal');
    const calendarModal = document.getElementById('calendarModal');
    
    // Elementos da câmera
    const closeModal = document.querySelectorAll('.close');
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const captureBtn = document.getElementById('captureBtn');
    const retakeBtn = document.getElementById('retakeBtn');
    const confirmPhotoBtn = document.getElementById('confirmPhotoBtn');
    
    // Elementos da galeria
    const uploadPhotoBtn = document.getElementById('uploadPhoto');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const confirmGalleryBtn = document.getElementById('confirmGalleryBtn');
    const galleryConfirmSection = document.querySelector('#galleryModal .selection-confirm');
    
    // Elementos dos avatares
    const avatarItems = document.querySelectorAll('.avatar-item');
    const confirmAvatarBtn = document.getElementById('confirmAvatarBtn');
    const avatarConfirmSection = document.querySelector('#avatarModal .selection-confirm');
    
    // Elementos do calendário
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    const calendarDays = document.getElementById('calendarDays');
    const confirmDateBtn = document.getElementById('confirmDate');
    
    const backBtn = document.getElementById('backBtn');

    let stream = null;
    let currentAvatar = null;
    let selectedImage = null;
    let selectedAvatar = null;
    let selectedDate = null;
    let currentDate = new Date();
    let formHasChanges = false; // Controla se o formulário foi alterado

    // ===== CONFIGURAÇÃO DA API =====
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

    // Cadastro de criança
    async function registerChild(childData) {
        return await apiRequest('/criancas/cadastrar.php', {
            method: 'POST',
            body: childData
        });
    }

    // Verificação de autenticação MODIFICADA - Não bloqueia o acesso
    function checkAuth() {
        const token = localStorage.getItem('authToken');
        const user = localStorage.getItem('user');
        
        // Apenas verifica se existe, mas não redireciona
        // O cadastro da criança pode ser feito sem login primeiro
        return !!(token && user);
    }

    // Event Listeners
    takePhotoBtn.addEventListener('click', () => openModal(cameraModal));
    choosePhotoBtn.addEventListener('click', () => openModal(galleryModal));
    chooseAvatarBtn.addEventListener('click', () => openModal(avatarModal));
    removePhotoBtn.addEventListener('click', removeAvatar);
    
    // Calendário
    birthDateInput.addEventListener('click', () => openModal(calendarModal));
    monthSelect.addEventListener('change', renderCalendar);
    yearSelect.addEventListener('change', renderCalendar);
    confirmDateBtn.addEventListener('click', confirmDateSelection);
    
    // Idade
    ageInput.addEventListener('input', updateAgeIndicator);
    
    // Fechar modais
    closeModal.forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModalFunc(modal);
        });
    });
    
    // Câmera
    captureBtn.addEventListener('click', capturePhoto);
    retakeBtn.addEventListener('click', retakePhoto);
    confirmPhotoBtn.addEventListener('click', confirmPhoto);
    
    // Galeria
    uploadPhotoBtn.addEventListener('click', chooseFromGallery);
    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            galleryItems.forEach(gItem => gItem.classList.remove('selected'));
            this.classList.add('selected');
            selectedImage = this.getAttribute('data-src');
            galleryConfirmSection.style.display = 'block';
        });
    });
    confirmGalleryBtn.addEventListener('click', () => selectGalleryImage(selectedImage));
    
    // Avatares
    avatarItems.forEach(item => {
        item.addEventListener('click', function() {
            avatarItems.forEach(av => av.classList.remove('selected'));
            this.classList.add('selected');
            selectedAvatar = this.getAttribute('data-src');
            avatarConfirmSection.style.display = 'block';
        });
    });
    confirmAvatarBtn.addEventListener('click', () => selectAvatar(selectedAvatar));
    
    backBtn.addEventListener('click', goBack);
    form.addEventListener('submit', handleSubmit);

    // Detecta mudanças no formulário
    function setupFormChangeDetection() {
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                formHasChanges = true;
            });
            input.addEventListener('change', () => {
                formHasChanges = true;
            });
        });
        
        // Para os botões de avatar
        const avatarButtons = document.querySelectorAll('.avatar-btn');
        avatarButtons.forEach(btn => {
            if (!btn.id.includes('remove')) {
                btn.addEventListener('click', () => {
                    formHasChanges = true;
                });
            }
        });
    }

    // Fechar modal ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModalFunc(event.target);
        }
    });

    // ===== FUNÇÕES DO CALENDÁRIO =====
    function populateYearSelect() {
        const currentYear = new Date().getFullYear();
        const startYear = currentYear - 20;
        
        yearSelect.innerHTML = '';
        for (let year = startYear; year <= currentYear; year++) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        }
        yearSelect.value = currentYear;
    }

    function renderCalendar() {
        const year = parseInt(yearSelect.value);
        const month = parseInt(monthSelect.value);
        const today = new Date();
        
        currentDate = new Date(year, month, 1);
        calendarDays.innerHTML = '';
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const firstDayIndex = firstDay.getDay();
        const daysInMonth = lastDay.getDate();
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        
        // Dias do mês anterior
        for (let i = firstDayIndex; i > 0; i--) {
            const day = document.createElement('div');
            day.className = 'calendar-day other-month';
            day.textContent = prevMonthLastDay - i + 1;
            calendarDays.appendChild(day);
        }
        
        // Dias do mês atual
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        const currentDay = today.getDate();
        
        for (let i = 1; i <= daysInMonth; i++) {
            const day = document.createElement('div');
            day.className = 'calendar-day';
            day.textContent = i;
            
            // Verificar se é hoje
            if (i === currentDay && month === currentMonth && year === currentYear) {
                day.classList.add('today');
            }
            
            // Verificar se é a data selecionada
            if (selectedDate && 
                i === selectedDate.getDate() && 
                month === selectedDate.getMonth() && 
                year === selectedDate.getFullYear()) {
                day.classList.add('selected');
            }
            
            // Verificar se a data é no futuro (desabilitar)
            const cellDate = new Date(year, month, i);
            if (cellDate > today) {
                day.classList.add('disabled');
            } else {
                day.addEventListener('click', () => selectDate(new Date(year, month, i)));
            }
            
            calendarDays.appendChild(day);
        }
        
        // Dias do próximo mês
        const totalCells = 42; // 6 semanas
        const remainingCells = totalCells - (firstDayIndex + daysInMonth);
        
        for (let i = 1; i <= remainingCells; i++) {
            const day = document.createElement('div');
            day.className = 'calendar-day other-month';
            day.textContent = i;
            calendarDays.appendChild(day);
        }
    }

    function selectDate(date) {
        // Só permitir selecionar datas passadas ou presentes
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Fim do dia atual
        
        if (date <= today) {
            selectedDate = date;
            renderCalendar();
            
            // Calcular idade automaticamente quando selecionar uma data
            calculateAgeFromBirthDate();
        }
    }

    function confirmDateSelection() {
        if (selectedDate) {
            const day = String(selectedDate.getDate()).padStart(2, '0');
            const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
            const year = selectedDate.getFullYear();
            
            birthDateInput.value = `${day}/${month}/${year}`;
            calculateAgeFromBirthDate();
            closeModalFunc(calendarModal);
            showSuccess('birthDate');
            formHasChanges = true;
        } else {
            alert('Por favor, selecione uma data.');
        }
    }

    function calculateAgeFromBirthDate() {
        if (!selectedDate) return;
        
        const today = new Date();
        let age = today.getFullYear() - selectedDate.getFullYear();
        const monthDiff = today.getMonth() - selectedDate.getMonth();
        const dayDiff = today.getDate() - selectedDate.getDate();
        
        // Ajustar idade se o aniversário ainda não ocorreu este ano
        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
            age--;
        }
        
        if (age >= 1 && age <= 12) {
            ageInput.value = age;
            updateAgeIndicator();
            showSuccess('birthDate');
            showSuccess('idade');
        } else {
            showError('birthDate', 'A criança deve ter entre 1 e 12 anos');
            ageInput.value = '';
            updateAgeIndicator();
        }
    }

    // ===== FUNÇÃO DO INDICADOR DE IDADE =====
    function updateAgeIndicator() {
        const age = parseInt(ageInput.value) || 0;
        
        if (age >= 1 && age <= 12) {
            const percentage = ((age - 1) / 11) * 100;
            ageFill.style.width = percentage + '%';
            
            if (age <= 3) {
                ageFill.style.background = 'var(--gradient-secondary)';
            } else if (age <= 6) {
                ageFill.style.background = 'var(--gradient)';
            } else {
                ageFill.style.background = 'linear-gradient(135deg, #437889, #FF6B9D)';
            }
            
            showSuccess('idade');
            formHasChanges = true;
        } else if (ageInput.value === '') {
            ageFill.style.width = '0%';
        } else {
            ageFill.style.width = '0%';
            showError('idade', 'A idade deve ser entre 1 e 12 anos');
        }
    }

    // ===== FUNÇÕES PRINCIPAIS =====
    function openModal(modal) {
        modal.style.display = 'flex';
        if (modal === cameraModal) {
            startCamera();
        }
        if (modal === calendarModal) {
            if (yearSelect.children.length === 0) {
                populateYearSelect();
            }
            
            // Se não há data selecionada, usar data atual
            if (!selectedDate) {
                selectedDate = new Date();
                // Se a data atual for futura, usar o último dia disponível
                const today = new Date();
                if (selectedDate > today) {
                    selectedDate = new Date(today);
                }
            }
            
            monthSelect.value = selectedDate.getMonth();
            yearSelect.value = selectedDate.getFullYear();
            renderCalendar();
        }
        if (modal === avatarModal) {
            avatarItems.forEach(item => item.classList.remove('selected'));
            avatarConfirmSection.style.display = 'none';
            selectedAvatar = null;
        }
        if (modal === galleryModal) {
            galleryItems.forEach(item => item.classList.remove('selected'));
            galleryConfirmSection.style.display = 'none';
            selectedImage = null;
        }
    }

    function closeModalFunc(modal) {
        modal.style.display = 'none';
        if (modal === cameraModal) {
            stopCamera();
            resetCameraUI();
        }
    }

    async function startCamera() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                } 
            });
            video.srcObject = stream;
            video.style.display = 'block';
            captureBtn.style.display = 'block';
            retakeBtn.style.display = 'none';
            confirmPhotoBtn.style.display = 'none';
        } catch (error) {
            console.error('Erro ao acessar a câmera:', error);
            alert('Não foi possível acessar a câmera. Verifique as permissões.');
        }
    }

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
    }

    function resetCameraUI() {
        video.style.display = 'none';
        captureBtn.style.display = 'block';
        retakeBtn.style.display = 'none';
        confirmPhotoBtn.style.display = 'none';
    }

    function capturePhoto() {
        const context = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        video.style.display = 'none';
        captureBtn.style.display = 'none';
        retakeBtn.style.display = 'block';
        confirmPhotoBtn.style.display = 'block';
    }

    function retakePhoto() {
        video.style.display = 'block';
        captureBtn.style.display = 'block';
        retakeBtn.style.display = 'none';
        confirmPhotoBtn.style.display = 'none';
    }

    function confirmPhoto() {
        currentAvatar = canvas.toDataURL('image/png');
        updateAvatarPreview(currentAvatar);
        closeModalFunc(cameraModal);
        formHasChanges = true;
    }

    function chooseFromGallery() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.onchange = function(event) {
            const file = event.target.files[0];
            if (file) {
                if (!file.type.match('image.*')) {
                    alert('Por favor, selecione apenas arquivos de imagem.');
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(e) {
                    currentAvatar = e.target.result;
                    updateAvatarPreview(currentAvatar);
                    closeModalFunc(galleryModal);
                    formHasChanges = true;
                };
                reader.readAsDataURL(file);
            }
        };
        
        input.click();
    }

    function selectGalleryImage(imageSrc) {
        const img = new Image();
        img.onload = function() {
            currentAvatar = imageSrc;
            updateAvatarPreview(currentAvatar);
            closeModalFunc(galleryModal);
            formHasChanges = true;
        };
        img.onerror = function() {
            alert('Imagem não encontrada na galeria!');
            galleryItems.forEach(item => item.classList.remove('selected'));
            galleryConfirmSection.style.display = 'none';
        };
        img.src = imageSrc;
    }

    function selectAvatar(avatarSrc) {
        const img = new Image();
        img.onload = function() {
            currentAvatar = avatarSrc;
            updateAvatarPreview(currentAvatar);
            closeModalFunc(avatarModal);
            formHasChanges = true;
        };
        img.onerror = function() {
            // Se o avatar específico não carregar, tentar usar um padrão
            console.warn('Avatar não encontrado:', avatarSrc);
            
            // Criar um avatar padrão baseado no índice
            const avatarIndex = Array.from(avatarItems).findIndex(item => 
                item.getAttribute('data-src') === avatarSrc
            );
            
            if (avatarIndex !== -1) {
                // Usar um SVG padrão como fallback
                const fallbackAvatar = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiByeD0iMTAwIiBmaWxsPSIjNDM3ODg5Ii8+CjxjaXJjbGUgY3g9IjEwMCIgY3k9IjgwIiByPSIzMCIgZmlsbD0iI0E3RDdFNiIvPgo8Y2lyY2xlIGN4PSIxMDAiIGN5PSIxNDAiIHI9IjUwIiBmaWxsPSIjQTdEN0U2Ii8+Cjwvc3ZnPgo=`;
                currentAvatar = fallbackAvatar;
                updateAvatarPreview(currentAvatar);
                closeModalFunc(avatarModal);
                formHasChanges = true;
            } else {
                alert('Avatar não encontrado! Por favor, tente outro.');
                avatarItems.forEach(item => item.classList.remove('selected'));
                avatarConfirmSection.style.display = 'none';
            }
        };
        img.src = avatarSrc;
    }

    function removeAvatar() {
        if (currentAvatar) {
            if (confirm('Tem certeza que deseja remover a foto/avatar?')) {
                currentAvatar = null;
                updateAvatarPreview(null);
                avatarItems.forEach(item => item.classList.remove('selected'));
                galleryItems.forEach(item => item.classList.remove('selected'));
                avatarConfirmSection.style.display = 'none';
                galleryConfirmSection.style.display = 'none';
                formHasChanges = true;
            }
        } else {
            alert('Nenhuma foto ou avatar selecionado para remover.');
        }
    }

    function updateAvatarPreview(avatarData) {
        if (avatarData) {
            avatarPreview.src = avatarData;
            avatarPreview.style.display = 'block';
            noAvatar.style.display = 'none';
        } else {
            avatarPreview.style.display = 'none';
            noAvatar.style.display = 'flex';
        }
    }

    function goBack() {
        if (formHasChanges) {
            if (confirm('Tem certeza que deseja voltar? As informações não salvas serão perdidas.')) {
                window.location.href = 'index.html';
            }
        } else {
            window.location.href = 'index.html';
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        
        const formData = new FormData(form);
        const childName = formData.get('childName');
        const birthDate = formData.get('birthDate');
        const idade = formData.get('idade');
        const schoolYear = formData.get('schoolYear');
        const supportLevel = formData.get('supportLevel');
        const verbal = formData.get('verbal');

        let isValid = true;
        
        if (!childName) {
            showError('childName', 'Por favor, digite o nome da criança');
            isValid = false;
        } else {
            showSuccess('childName');
        }
        
        if (!birthDate) {
            showError('birthDate', 'Por favor, selecione a data de aniversário');
            isValid = false;
        } else {
            showSuccess('birthDate');
        }
        
        if (!idade || parseInt(idade) < 1 || parseInt(idade) > 12) {
            showError('idade', 'Por favor, digite uma idade válida (1-12 anos)');
            isValid = false;
        } else {
            showSuccess('idade');
        }
        
        if (!schoolYear) {
            showError('schoolYear', 'Por favor, selecione o ano escolar');
            isValid = false;
        } else {
            showSuccess('schoolYear');
        }
        
        if (!supportLevel) {
            showError('supportLevel', 'Por favor, selecione o nível de suporte');
            isValid = false;
        } else {
            showSuccess('supportLevel');
        }
        
        if (!verbal) {
            showError('verbal', 'Por favor, selecione se é verbal ou não verbal');
            isValid = false;
        } else {
            showSuccess('verbal');
        }

        if (!isValid) {
            alert('Por favor, preencha todos os campos obrigatórios corretamente.');
            return;
        }

        // Mostrar feedback visual de sucesso
        showLoadingState();

        try {
            // ===== SALVAR DADOS =====
            const user = JSON.parse(localStorage.getItem('user') || '{"id": "guest-user"}');
            const isAuthenticated = checkAuth();

            const childData = {
                id: Date.now().toString(),
                name: childName,
                birthDate: birthDate,
                idade: parseInt(idade),
                schoolYear: schoolYear,
                supportLevel: supportLevel,
                verbal: verbal,
                avatar: currentAvatar,
                createdAt: new Date().toISOString(),
                parentId: user.id,
                isAuthenticated: isAuthenticated
            };

            // Se estiver autenticado, tentar salvar via API
            if (isAuthenticated) {
                try {
                    const apiData = {
                        usuario_id: user.id,
                        nome: childName,
                        data_nascimento: formatDateForAPI(birthDate),
                        idade: parseInt(idade),
                        ano_escolar: schoolYear,
                        nivel_suporte: supportLevel,
                        verbal: verbal,
                        avatar_url: currentAvatar
                    };
                    
                    await registerChild(apiData);
                    console.log('Criança salva via API');
                } catch (apiError) {
                    console.warn('Erro ao salvar via API, salvando localmente:', apiError);
                }
            }

            // Salvar localmente em qualquer caso
            const existingChildren = JSON.parse(localStorage.getItem('children')) || [];
            existingChildren.push(childData);
            localStorage.setItem('children', JSON.stringify(existingChildren));

            // SALVAR A INFORMAÇÃO VERBAL/NÃO-VERBAL NO LOCALSTORAGE PARA USO FUTURO
            localStorage.setItem('currentChildVerbal', verbal);
            localStorage.setItem('currentChildData', JSON.stringify(childData));

            // Marcar que o formulário foi salvo (para não mostrar alerta)
            formHasChanges = false;

            // REDIRECIONAMENTO CONDICIONAL BASEADO NA SELEÇÃO VERBAL/NÃO VERBAL
            setTimeout(() => {
                if (verbal === 'nao-verbal') {
                    // Se for não verbal, redireciona para o login
                    window.location.href = 'atividadenaoverbal.html'; 
                } else {
                    // Se for verbal, redireciona para index.html
                    window.location.href = 'index.html';
                }
            }, 1500);

        } catch (error) {
            console.error('Erro ao cadastrar criança:', error);
            alert('Erro ao salvar dados. Tente novamente.');
            
            // Restaurar botão em caso de erro
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Concluir Cadastro';
            submitBtn.style.opacity = '1';
        }
    }

    function formatDateForAPI(dateString) {
        // Converter de DD/MM/YYYY para YYYY-MM-DD
        const parts = dateString.split('/');
        if (parts.length === 3) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        return dateString;
    }

    function showError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const formGroup = field.closest('.form-group');
        formGroup.classList.add('error');
        formGroup.classList.remove('success');
        
        let errorElement = formGroup.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            formGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    function showSuccess(fieldName) {
        const field = document.getElementById(fieldName);
        const formGroup = field.closest('.form-group');
        formGroup.classList.add('success');
        formGroup.classList.remove('error');
        
        const errorElement = formGroup.querySelector('.error-message');
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    }

    function showLoadingState() {
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Desabilitar o botão e mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';
        submitBtn.style.opacity = '0.8';
        
        // Adicionar uma pequena animação no card
        const authCard = document.querySelector('.auth-card');
        authCard.style.animation = 'pulse 1s ease-in-out';
        
        // Restaurar após o redirecionamento (só por precaução)
        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            submitBtn.style.opacity = '1';
            authCard.style.animation = '';
        }, 2000);
    }

    // Inicialização
    populateYearSelect();
    // Definir data inicial como hoje (ou última data disponível)
    const today = new Date();
    selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    monthSelect.value = selectedDate.getMonth();
    yearSelect.value = selectedDate.getFullYear();

    // Configurar detecção de mudanças no formulário
    setupFormChangeDetection();

    // Carregar avatares padrão
    setTimeout(loadDefaultAvatars, 1000);

    console.log('Sistema de cadastro de criança carregado');
});

// Função para verificar e carregar avatares padrão
function loadDefaultAvatars() {
    const avatarItems = document.querySelectorAll('.avatar-item');
    const defaultAvatars = [
        'avatares/bicho 1.png',
        'avatares/bicho 2.png', 
        'avatares/bicho 3.png',
        'avatares/bicho 4.png',
        'avatares/bicho 5.png',
        'avatares/bicho 6.png',
        'avatares/bicho 7.png',
        'avatares/bicho 8.png'
    ];

    avatarItems.forEach((item, index) => {
        const img = item.querySelector('img');
        const originalSrc = img.getAttribute('src');
        const dataSrc = item.getAttribute('data-src');
        
        // Verificar se a imagem original não carrega
        img.onerror = function() {
            // Tentar carregar da pasta avatares
            const fallbackSrc = defaultAvatars[index] || dataSrc;
            if (fallbackSrc && fallbackSrc !== originalSrc) {
                img.src = fallbackSrc;
            }
        };
    });
}