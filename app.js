// Dados em memória (localStorage)
let savedProfiles = JSON.parse(localStorage.getItem('linkhub_profiles')) || {};

// Elementos do DOM
const dashboard = document.getElementById('dashboard');
const profileSection = document.getElementById('profile');
const linkForm = document.getElementById('link-form');
const generatedLinksContainer = document.getElementById('generated-links');
const profileName = document.getElementById('profile-name');
const profileBio = document.getElementById('profile-bio');
const avatarLetter = document.getElementById('avatar-letter');
const linksContainer = document.getElementById('links-container');
const copyLinkBtn = document.getElementById('copy-link');

// Verificar se há parâmetros na URL (modo perfil)
function checkUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const username = params.get('user');
    
    if (username) {
        showProfile(username);
    } else {
        showDashboard();
    }
}

// Mostrar Dashboard
function showDashboard() {
    dashboard.classList.remove('hidden');
    profileSection.classList.add('hidden');
    renderSavedLinks();
}

// Mostrar Perfil Personalizado
function showProfile(username) {
    const profile = savedProfiles[username];
    
    if (!profile) {
        // Perfil não encontrado, mostrar mensagem e redirecionar
        alert(`Perfil "${username}" não encontrado.`);
        window.location.href = '/';
        return;
    }
    
    dashboard.classList.add('hidden');
    profileSection.classList.remove('hidden');
    
    // Preencher dados
    profileName.textContent = profile.name;
    profileBio.textContent = profile.bio || 'Sem biografia.';
    avatarLetter.textContent = profile.name.charAt(0).toUpperCase();
    
    // Renderizar links
    linksContainer.innerHTML = '';
    profile.links.forEach(link => {
        const a = document.createElement('a');
        a.href = link.url;
        a.textContent = link.title;
        a.className = 'link-item';
        a.target = '_blank';
        linksContainer.appendChild(a);
    });
    
    // Atualizar botão copiar link
    const currentUrl = window.location.href;
    copyLinkBtn.onclick = () => {
        navigator.clipboard.writeText(currentUrl).then(() => {
            copyLinkBtn.textContent = 'Link Copiado!';
            setTimeout(() => {
                copyLinkBtn.textContent = 'Copiar Link';
            }, 2000);
        });
    };
}

// Renderizar links salvos no dashboard
function renderSavedLinks() {
    const profiles = Object.keys(savedProfiles);
    
    if (profiles.length === 0) {
        generatedLinksContainer.innerHTML = '<p class="empty-message">Nenhum link gerado ainda.</p>';
        return;
    }
    
    generatedLinksContainer.innerHTML = '';
    profiles.forEach(username => {
        const div = document.createElement('div');
        div.className = 'generated-link';
        
        const link = document.createElement('a');
        link.href = `?user=${username}`;
        link.textContent = username;
        link.target = '_blank';
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '×';
        deleteBtn.title = 'Excluir perfil';
        deleteBtn.onclick = () => {
            if (confirm(`Excluir perfil "${username}"?`)) {
                delete savedProfiles[username];
                localStorage.setItem('linkhub_profiles', JSON.stringify(savedProfiles));
                renderSavedLinks();
            }
        };
        
        div.appendChild(link);
        div.appendChild(deleteBtn);
        generatedLinksContainer.appendChild(div);
    });
}

// Gerar novo link
linkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    const bio = document.getElementById('bio').value.trim();
    const linksText = document.getElementById('links-input').value.trim();
    
    if (!username) {
        alert('Nome de usuário é obrigatório.');
        return;
    }
    
    // Parsear links
    const lines = linksText.split('\n').filter(line => line.trim());
    const links = lines.map(line => {
        const [title, url] = line.split('|').map(s => s.trim());
        return { title: title || 'Link', url: url || '#' };
    });
    
    if (links.length === 0) {
        alert('Adicione pelo menos um link.');
        return;
    }
    
    // Salvar perfil
    const profile = {
        name: username.charAt(0).toUpperCase() + username.slice(1),
        bio: bio,
        links: links
    };
    
    savedProfiles[username] = profile;
    localStorage.setItem('linkhub_profiles', JSON.stringify(savedProfiles));
    
    // Resetar form
    linkForm.reset();
    
    // Atualizar lista
    renderSavedLinks();
    
    // Mostrar link gerado
    const generatedUrl = `${window.location.origin}${window.location.pathname}?user=${username}`;
    alert(`Link gerado com sucesso!\n\n${generatedUrl}\n\nEste link pode ser compartilhado.`);
});

// Inicializar
checkUrlParams();