document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileBtn.querySelector('i');
            if (icon) {
                if (navLinks.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-xmark');
                } else {
                    icon.classList.remove('fa-xmark');
                    icon.classList.add('fa-bars');
                }
            }
        });
    }

    // 2. Auth State Check
    initializeAuthState();

    // 3. Forms Handling (Login/Register)
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });

    // 4. Logout Handler
    document.addEventListener('click', (e) => {
        if (e.target.id === 'logout-btn' || e.target.closest('#logout-btn')) {
            e.preventDefault();
            localStorage.removeItem('bico_certo_user');
            window.location.href = 'index.html';
        }
    });

    // 5. User Dropdown Toggle
    const userMenu = document.querySelector('.user-menu');
    if (userMenu) {
        userMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            const dropdown = document.getElementById('user-dropdown');
            if (dropdown) dropdown.classList.toggle('show');
        });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', () => {
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) dropdown.classList.remove('show');
    });

    // 6. Dynamic Dashboard Rendering
    if (window.location.pathname.includes('prestador-dashboard.html')) {
        renderProviderDashboard();
    }

    if (window.location.pathname.includes('cliente.html') || window.location.pathname.includes('index.html')) {
        setupSearchFilters();
        if (window.location.pathname.includes('cliente.html')) {
            filterProfessionals();
        }
    }

    // 7. Initialize Chat if on chat page
    if (window.location.pathname.includes('chat.html')) {
        initChat();
    }
});

// Auth Logic
function initializeAuthState() {
    const user = JSON.parse(localStorage.getItem('bico_certo_user'));
    const navLinksContainer = document.querySelector('.nav-links');

    if (!navLinksContainer) return;

    if (user) {
        // User logged in
        let dashboardLink = user.type === 'prestador' ? 'prestador-dashboard.html' : 'cliente-dashboard.html';

        navLinksContainer.innerHTML = `
            <a href="cliente.html" class="nav-item">Encontrar Profissionais</a>
            <a href="como-funciona.html" class="nav-item">Como Funciona</a>
            <a href="chat.html" class="nav-item">
                <i class="fa-regular fa-comment-dots"></i> Mensagens
            </a>
            <div class="user-menu" id="user-menu">
                <img src="${user.photo || 'https://ui-avatars.com/api/?name=' + user.name + '&background=10B981&color=fff'}" alt="User" class="user-avatar">
                <span style="font-weight: 600; color: var(--secondary);">${user.name.split(' ')[0]}</span>
                <i class="fa-solid fa-chevron-down" style="font-size: 0.8rem; color: var(--text-muted);"></i>
                
                <div class="user-dropdown" id="user-dropdown">
                    <a href="perfil.html"><i class="fa-solid fa-user"></i> Editar Perfil</a>
                    <a href="${dashboardLink}"><i class="fa-solid fa-gauge"></i> Meu Dashboard</a>
                    ${user.type === 'prestador' ? '<a href="planos.html"><i class="fa-solid fa-star"></i> Meu Plano</a>' : ''}
                    <a href="#" id="logout-btn"><i class="fa-solid fa-right-from-bracket"></i> Sair</a>
                </div>
            </div>
        `;
    } else {
        // Not logged in
        navLinksContainer.innerHTML = `
            <a href="cliente.html" class="nav-item">Encontrar Profissionais</a>
            <a href="como-funciona.html" class="nav-item">Como Funciona</a>
            <a href="prestador-auth.html" class="btn btn-outline" style="padding: 10px 20px;">Sou Profissional</a>
            <a href="cliente-auth.html" class="btn btn-primary" style="padding: 10px 20px;">Entrar / Cadastrar</a>
        `;
    }
}

// Switch Auth Tabs (Login/Register)
window.switchAuthTab = function (tabName) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    // reset styles
    tabLogin.style.color = 'var(--text-muted)';
    tabLogin.style.borderBottom = 'none';
    tabRegister.style.color = 'var(--text-muted)';
    tabRegister.style.borderBottom = 'none';

    if (tabName === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        tabLogin.style.color = 'var(--primary)';
        tabLogin.style.borderBottom = '2px solid var(--primary)';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        tabRegister.style.color = 'var(--primary)';
        tabRegister.style.borderBottom = '2px solid var(--primary)';
    }
}

// Auth Logic
async function handleFormSubmit(e) {
    const form = e.target;
    // Don't intercept search forms
    if (form.classList.contains('search-bar')) return;

    // Auth Forms Action
    if (form.action && form.action.includes('dashboard') || form.closest('.auth-card') || form.dataset.auth) {
        e.preventDefault();

        const isRegister = form.dataset.type === 'register';
        const typeRole = window.location.pathname.includes('prestador-auth') ? 'PRESTADOR' : 'CONTRATANTE';

        const submitBtn = form.querySelector('.btn-submit');
        const originalBtnText = submitBtn ? submitBtn.innerText : '';
        if (submitBtn) {
            submitBtn.innerText = 'Processando...';
            submitBtn.disabled = true;
        }

        let bodyData = {};
        let endpoint = '';

        if (isRegister) {
            const nameInput = form.querySelector('#reg-name');
            const emailInput = form.querySelector('#reg-email');
            const phoneInput = form.querySelector('#reg-phone');
            const passwordInput = form.querySelector('#reg-password');

            if (!nameInput || !emailInput || !passwordInput) {
                if (submitBtn) { submitBtn.innerText = originalBtnText; submitBtn.disabled = false; }
                return;
            }

            endpoint = 'http://localhost:3001/api/auth/register';
            bodyData = {
                name: nameInput.value,
                email: emailInput.value,
                phone: phoneInput ? phoneInput.value : '',
                password: passwordInput.value,
                role: typeRole
            };
        } else {
            const emailInput = form.querySelector('input[type="email"]');
            const passwordInput = form.querySelector('input[type="password"]');

            if (!emailInput || !passwordInput) {
                if (submitBtn) { submitBtn.innerText = originalBtnText; submitBtn.disabled = false; }
                return;
            }

            endpoint = 'http://localhost:3001/api/auth/login';
            bodyData = {
                email: emailInput.value,
                password: passwordInput.value
            };
        }

        try {
            // Requisição para o backend
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            const data = await response.json();

            if (data.success) {
                const user = {
                    id: data.data.user.id,
                    name: data.data.user.name,
                    email: data.data.user.email,
                    type: data.data.user.role === 'PRESTADOR' ? 'prestador' : 'cliente',
                    token: data.data.token,
                    photo: data.data.user.photo || ''
                };

                localStorage.setItem('bico_certo_user', JSON.stringify(user));

                // Redirecionamento
                window.location.href = user.type === 'prestador' ? 'prestador-dashboard.html' : 'cliente.html';
            } else {
                alert(data.message || 'Erro ao comunicar com o servidor.');
            }
        } catch (error) {
            console.error('Auth error:', error);
            alert('Erro de conexão com o servidor. Tente novamente mais tarde.');
        } finally {
            if (submitBtn) {
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }
        }
    }
}

async function renderProviderDashboard() {
    const user = JSON.parse(localStorage.getItem('bico_certo_user'));
    if (!user || user.type !== 'prestador') {
        window.location.href = 'prestador-auth.html';
        return;
    }

    const userNameElement = document.getElementById('dash-user-name');
    if (userNameElement) userNameElement.textContent = user.name;
    
    const requestList = document.querySelector('.request-list');
    if (requestList) {
        requestList.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">Carregando seus serviços...</p>';
        try {
            const res = await fetch('http://localhost:3001/api/services/my/services', {
                headers: {
                    'Authorization': `Bearer ${user.token}`
                }
            });
            const data = await res.json();
            
            if (data.success && data.data && data.data.length > 0) {
                requestList.innerHTML = data.data.map(svc => `
                    <div style="border: 1px solid var(--border); border-radius: var(--radius-md); padding: 16px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h4 style="margin: 0 0 4px 0;">${svc.title}</h4>
                            <p style="margin: 0; font-size: 0.9rem; color: var(--text-muted);">${svc.description.substring(0, 50)}...</p>
                            <span class="badge" style="margin-top: 8px; font-size: 0.75rem;">${svc.status}</span>
                        </div>
                        <div style="text-align: right;">
                            <b style="color: var(--primary); display: block; margin-bottom: 8px;">R$ ${svc.price.toFixed(2)}</b>
                            <button class="btn btn-outline" style="padding: 6px 12px; font-size: 0.8rem;">Ver Detalhes</button>
                        </div>
                    </div>
                `).join('');
            } else {
                requestList.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                        <i class="fa-solid fa-box-open" style="font-size: 2.5rem; opacity: 0.5; margin-bottom: 16px;"></i>
                        <p>Nenhum serviço oferecido ainda. Clique em "Novo Serviço" para começar.</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Erro ao carregar serviços:', error);
            requestList.innerHTML = '<p style="text-align: center; color: var(--danger); padding: 20px;">Falha ao carregar seus serviços.</p>';
        }
    }
}

async function initChat() {
    const user = JSON.parse(localStorage.getItem('bico_certo_user'));
    if (!user) {
        window.location.href = 'cliente-auth.html';
        return;
    }

    const chatList = document.querySelector('.chat-list');
    const chatMessages = document.querySelector('.chat-messages');
    const chatInput = document.querySelector('.chat-input input');
    const sendBtn = document.querySelector('.btn-send');
    const activeHeader = document.getElementById('chat-active-header');
    const emptyHeader = document.getElementById('chat-empty-header');
    const activeName = document.getElementById('chat-active-name');
    const activeRole = document.getElementById('chat-active-role');
    const activeAvatar = document.getElementById('chat-active-avatar');

    const urlParams = new URLSearchParams(window.location.search);
    let contactIdUrl = urlParams.get('contactId');
    const contactNameUrl = urlParams.get('contactName');

    let activeChatId = null;
    let localChats = [];

    // Conecta ao servidor Socket.IO
    const socket = io('http://localhost:3001', {
        auth: { token: user.token }
    });

    socket.on('connect', () => console.log('✅ Chat Conectado'));
    socket.on('error', (err) => console.error('Socket erro:', err.message));

    // Renderiza a lista na esquerda
    const renderChatList = () => {
        if (!chatList) return;
        if (localChats.length === 0) {
            chatList.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 20px;">Nenhuma conversa iniciada.</p>';
            return;
        }

        chatList.innerHTML = localChats.map(c => {
            const contactName = c.contact.name;
            const lastMsg = c.lastMessage ? c.lastMessage.content : 'Inicie uma conversa';
            let timeStr = '';
            if (c.lastMessage && c.lastMessage.createdAt) {
                timeStr = new Date(c.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
            
            return `
            <div class="chat-contact ${c.contact.id === activeChatId ? 'active' : ''}" data-id="${c.contact.id}" data-name="${encodeURIComponent(contactName)}">
                <div class="contact-avatar">
                   <img src="${c.contact.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(contactName)}&background=random&color=fff`}" alt="${contactName}">
                    ${c.unreadCount > 0 ? `<div style="position:absolute; top:-2px; right:-2px; background:var(--danger); color:white; border-radius:50%; width:16px; height:16px; font-size:10px; display:flex; align-items:center; justify-content:center;">${c.unreadCount}</div>` : ''}
                </div>
                <div class="contact-info">
                    <div class="contact-name">${contactName} <span class="contact-time">${timeStr}</span></div>
                    <div class="contact-last-msg">${lastMsg}</div>
                </div>
            </div>
        `}).join('');

        document.querySelectorAll('.chat-contact').forEach(el => {
            el.addEventListener('click', (e) => {
                activeChatId = e.currentTarget.getAttribute('data-id');
                const name = decodeURIComponent(e.currentTarget.getAttribute('data-name'));
                loadMessages(activeChatId, name);
                
                // Marca mensagens do contato selecionado como lidas localmente e visualmente
                let chatObj = localChats.find(x => x.contact.id === activeChatId);
                if (chatObj) chatObj.unreadCount = 0;
                renderChatList(); 
            });
        });
    };

    // Traz todas as conversas do backend e popula
    const loadConversations = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/chat/conversations', {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const result = await res.json();
            
            if(result.success) {
                localChats = result.data || [];

                // Se houver intenção de abrir/criar nova conversa via URL
                if (contactIdUrl && contactNameUrl && !localChats.some(c => c.contact.id === contactIdUrl)) {
                    localChats.unshift({
                        contact: { id: contactIdUrl, name: contactNameUrl, photo: '' },
                        lastMessage: null,
                        unreadCount: 0
                    });
                }
                
                renderChatList();

                // Auto focar se tem algo na URL ou pegar o primeiro contato se houver
                if (contactIdUrl) {
                    activeChatId = contactIdUrl;
                    loadMessages(activeChatId, contactNameUrl);
                    window.history.replaceState({}, document.title, window.location.pathname);
                } else if (localChats.length > 0) {
                    activeChatId = localChats[0].contact.id;
                    loadMessages(activeChatId, localChats[0].contact.name);
                }
            }
        } catch(e) { 
            console.error('Erro get conversas', e); 
        }
    };

    // Traz as mensagens da conversa selecionada
    const loadMessages = async (contactId, contactName) => {
        activeHeader.style.display = 'flex';
        emptyHeader.style.display = 'none';
        activeName.textContent = contactName || 'Contato';
        activeAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(contactName)}&background=10B981&color=fff`;
        chatMessages.innerHTML = `<div style="text-align:center; padding: 20px;"><i class="fa-solid fa-spinner fa-spin"></i> Carregando...</div>`;

        try {
            const res = await fetch(`http://localhost:3001/api/chat/messages/${contactId}`, {
                headers: { 'Authorization': `Bearer ${user.token}` }
            });
            const result = await res.json();
            
            if(result.success) {
                const messages = result.data;
                if(messages.length === 0) {
                     chatMessages.innerHTML = `
                        <div style="text-align: center; margin-bottom: 24px;">
                            <span style="background: rgba(0,0,0,0.05); padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; color: var(--text-muted);">Inicie uma conversa privada! Diga Olá!</span>
                        </div>`;
                } else {
                    chatMessages.innerHTML = messages.map(m => {
                        const isMe = m.senderId === user.id;
                        const timeStr = new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        return `
                            <div class="msg ${isMe ? 'msg-sent' : 'msg-received'}">
                                ${m.content}
                                <span class="msg-time">${timeStr}</span>
                            </div>`;
                    }).join('');
                }
                setTimeout(() => chatMessages.scrollTop = chatMessages.scrollHeight, 100);
            }
        } catch(e) {
             chatMessages.innerHTML = `<div style="text-align:center; color: var(--danger);">Erro ao carregar histórico</div>`;
        }
    };

    // Ouvinte global para mensagens chegando
    socket.on('receive_message', (msg) => {
        const timeStr = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Se a mensagem que chegou for do contato que eu estou falando no momento
        if (activeChatId === msg.senderId) {
            chatMessages.insertAdjacentHTML('beforeend', `
                 <div class="msg msg-received">
                    ${msg.content}
                    <span class="msg-time">${timeStr}</span>
                 </div>`);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            socket.emit('read_message', { messageId: msg.id }); // Opcional (marca como lido instantâneo se janela ativa)
        }
        
        // Atualizar listagem lateral de conversas
        let chatObj = localChats.find(c => c.contact.id === msg.senderId);
        if (chatObj) {
            chatObj.lastMessage = msg;
            if (activeChatId !== msg.senderId) chatObj.unreadCount = (chatObj.unreadCount || 0) + 1;
        } else {
            // Caso seja alguém enviando pela 1ª vez sem estar na lista
            chatObj = {
                contact: msg.sender,
                lastMessage: msg,
                unreadCount: activeChatId === msg.senderId ? 0 : 1
            };
            localChats.unshift(chatObj);
        }
        
        // Joga a conversa mais recente para o topo
        localChats = [chatObj, ...localChats.filter(c => c !== chatObj)];
        renderChatList();
    });

    socket.on('message_sent', (msg) => {
         // Atualiza o sidebar com a info real do BD de que a msg que enviamos de fato saiu
         let chatObj = localChats.find(c => c.contact.id === msg.receiverId);
         if (chatObj) {
             chatObj.lastMessage = msg;
             localChats = [chatObj, ...localChats.filter(c => c !== chatObj)];
             renderChatList();
         }
    });

    // Evento de envio (Click do botão)
    sendBtn.addEventListener('click', () => {
        const text = chatInput.value.trim();
        if (text && activeChatId) {
            // Emite pro back-end repassar
            socket.emit('send_message', {
                receiverId: activeChatId,
                content: text
            });

            // Insere localmente instantâneo (pra dar uma XP mais rápida)
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
             chatMessages.insertAdjacentHTML('beforeend', `
                 <div class="msg msg-sent">
                    ${text}
                    <span class="msg-time">${timeStr}</span>
                 </div>`);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            chatInput.value = '';
            
            // "Finge" salvar local para atualizar texto da barra esq.
            let chatObj = localChats.find(c => c.contact.id === activeChatId);
            if(chatObj) {
                chatObj.lastMessage = { content: text, createdAt: new Date() };
                localChats = [chatObj, ...localChats.filter(c => c !== chatObj)];
                renderChatList();
            }
        }
    });

    // Envio pelo ENTER no teclado
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendBtn.click();
    });

    // Boot inicial
    loadConversations();
}

// Search and Filters Logic
function setupSearchFilters() {
    const searchForm = document.querySelector('.search-bar');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            const action = searchForm.getAttribute('action');
            if (action && !window.location.pathname.includes('cliente.html')) {
                // let it submit normally to redirect
                return;
            } else if (window.location.pathname.includes('cliente.html')) {
                e.preventDefault();
                // Simulation of filtering
                filterProfessionals();
            }
        });
    }

    const filters = document.querySelectorAll('.filter-select, .filter-input');
    filters.forEach(filter => {
        filter.addEventListener('change', filterProfessionals);
        filter.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') filterProfessionals();
        });
    });
}

async function filterProfessionals() {
    const proGrid = document.querySelector('.pro-grid');
    if (!proGrid) return;

    const catFilter = document.getElementById('cat-filter');
    const locationFilter = document.querySelector('.filter-input'); // "Bairro, CEP ou Cidade"

    const categoria = catFilter ? catFilter.value : '';
    const buscaTexto = locationFilter ? locationFilter.value : '';
    const radius = 20; // km

    proGrid.style.opacity = '0.5';

    // Helper para realizar a busca com ou sem coords
    const performSearch = async (lat, lng) => {
        try {
            let url = `http://localhost:3001/api/search?query=${buscaTexto}`;
            if(categoria) url += `&category=${categoria}`;
            if(lat && lng) url += `&lat=${lat}&lng=${lng}&radius=${radius}`;

            const res = await fetch(url);
            const json = await res.json();

            if (json.success && json.data.length > 0) {
                proGrid.innerHTML = '';
                json.data.forEach(provider => {
                    // Badge do profissional
                    let badgeStr = '';
                    if (provider.badge === 'ALFA') {
                        badgeStr = '<span class="badge badge-gold" style="font-size: 0.65rem;"><i class="fa-solid fa-crown"></i> Ouro</span>';
                    } else if (provider.badge === 'JOVEM') {
                        badgeStr = '<span class="badge badge-prata" style="font-size: 0.65rem; background: linear-gradient(135deg, #E2E8F0 0%, #94A3B8 100%); color: #0F172A;"><i class="fa-solid fa-medal"></i> Prata</span>';
                    }

                    const fallbackCity = provider.city ? provider.city : 'Remoto / A Combinar';
                    const rating = provider.ranking && provider.ranking.avgRating ? provider.ranking.avgRating.toFixed(1) : 'Novo';

                    const proHTML = `
                    <div class="pro-card">
                        <div class="pro-header">
                            <img src="${provider.photo || `https://ui-avatars.com/api/?name=${provider.name}&background=random&color=fff`}" class="pro-photo">
                            <div class="pro-info">
                                <h3>${provider.name} ${badgeStr}</h3>
                                <span class="pro-category">${provider.role === 'PRESTADOR' ? 'Prestador' : ''}</span>
                                <div class="pro-rating">
                                    <i class="fa-solid fa-star star"></i> ${rating}
                                </div>
                            </div>
                        </div>
                        <div class="pro-body">
                            <p class="pro-desc">${provider.address ? provider.address + ' - ' : ''} ${fallbackCity}</p>
                            <div class="pro-meta">
                                <span><i class="fa-solid fa-location-dot" style="color: var(--primary);"></i> ${provider.distance !== undefined ? provider.distance.toFixed(1) + 'km de distância' : 'Busca Global'}</span>
                            </div>
                        </div>
                        <div class="pro-footer">
                            <a href="chat.html?contactId=${provider.id}&contactName=${encodeURIComponent(provider.name)}&contactRole=${encodeURIComponent('Prestador')}" class="btn btn-outline"><i class="fa-regular fa-comment"></i> Mensagem</a>
                            <button class="btn btn-primary" onclick="alert('Funcionalidade de contratação e pagamento será implementada no gateway.')"><i class="fa-solid fa-handshake"></i> Contratar</button>
                        </div>
                    </div>
                    `;
                    proGrid.insertAdjacentHTML('beforeend', proHTML);
                });
            } else {
                proGrid.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 40px; width: 100%;">Nenhum profissional encontrado com esses critérios.</p>';
            }
        } catch (err) {
            console.error('API Error', err);
            proGrid.innerHTML = '<p style="text-align: center; color: var(--danger); padding: 40px; width: 100%;">Erro ao buscar profissionais. Tente novamente mais tarde.</p>';
        } finally {
            setTimeout(() => { proGrid.style.opacity = '1'; }, 400);
        }
    };

    // Tentar pegar localização exata, se demorar/falhar joga busca aberta
    if (navigator.geolocation && !buscaTexto) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                performSearch(position.coords.latitude, position.coords.longitude);
            },
            (err) => {
                console.warn('Geolocalização não permitida ou falhou. Buscando em todas as regiões.');
                performSearch(null, null);
            },
            { timeout: 5000 }
        );
    } else {
        // Se já tem um texto direto de bairro/cep, joga pra busca de texto no backend
        performSearch(null, null);
    }
}
