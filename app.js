// Elementos do DOM
const generateBtn = document.getElementById('generate-btn');
const slugInput = document.getElementById('slug');
const titleInput = document.getElementById('page-title');
const hookInput = document.getElementById('hook-message');
const ctaInput = document.getElementById('cta-text');
const linksInput = document.getElementById('target-links');
const generatedUrlDiv = document.getElementById('generated-url');
const urlText = document.getElementById('url-text');
const activeConfigsDiv = document.getElementById('active-configs');

// Carregar configurações existentes
function loadConfigs() {
    return JSON.parse(localStorage.getItem('stalker_configs')) || {};
}

// Salvar configuração
function saveConfig(config) {
    const configs = loadConfigs();
    configs[config.slug] = config;
    localStorage.setItem('stalker_configs', JSON.stringify(configs));
}

// Renderizar lista de configs ativas
function renderActiveConfigs() {
    const configs = loadConfigs();
    const slugs = Object.keys(configs);
    
    if (slugs.length === 0) {
        activeConfigsDiv.innerHTML = '<p class="empty">Nenhuma isca criada ainda.</p>';
        return;
    }

    activeConfigsDiv.innerHTML = '';
    slugs.forEach(slug => {
        const config = configs[slug];
        const div = document.createElement('div');
        div.className = 'config-item';
        div.innerHTML = `
            <div class="config-header">
                <strong>@${slug}</strong>
                <button class="btn-delete" data-slug="${slug}">Excluir</button>
            </div>
            <p class="config-title">${config.title}</p>
            <p class="config-hook">${config.hook.substring(0, 60)}...</p>
            <a href="?i=${slug}" target="_blank" class="btn-preview">Visualizar Isca</a>
        `;
        activeConfigsDiv.appendChild(div);
    });

    // Adicionar listeners para botões de excluir
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const slug = e.target.dataset.slug;
            if (confirm(`Excluir isca @${slug}?`)) {
                const configs = loadConfigs();
                delete configs[slug];
                localStorage.setItem('stalker_configs', JSON.stringify(configs));
                renderActiveConfigs();
            }
        });
    });
}

// Gerar novo link
generateBtn.addEventListener('click', () => {
    const slug = slugInput.value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    const title = titleInput.value.trim();
    const hook = hookInput.value.trim();
    const cta = ctaInput.value.trim();
    const linksRaw = linksInput.value.trim();

    if (!slug) {
        alert('O Slug é obrigatório.');
        return;
    }

    // Parsear links
    const lines = linksRaw.split('\n').filter(l => l.trim());
    const links = lines.map(line => {
        const [text, url] = line.split('|').map(s => s.trim());
        return { text: text || 'Link', url: url || '#' };
    });

    if (links.length === 0) {
        alert('Adicione pelo menos um link de destino.');
        return;
    }

    // Salvar config
    const config = {
        slug: slug,
        title: title,
        hook: hook,
        cta: cta,
        links: links,
        created: new Date().toISOString()
    };
    
    saveConfig(config);
    renderActiveConfigs();

    // Gerar URL
    const baseUrl = window.location.origin + window.location.pathname.replace('index.html', '');
    const url = `${baseUrl}view.html?i=${slug}`;
    
    // Copiar para clipboard
    navigator.clipboard.writeText(url).then(() => {
        urlText.textContent = url;
        generatedUrlDiv.classList.remove('hidden');
        alert('Link gerado e copiado para a área de transferência!');
    }).catch(err => {
        console.error('Erro ao copiar:', err);
        urlText.textContent = url;
        generatedUrlDiv.classList.remove('hidden');
        alert('Não foi possível copiar automaticamente. Copie manualmente: ' + url);
    });

    // Resetar campos opcionais
    slugInput.value = '';
});

// Inicializar
renderActiveConfigs();