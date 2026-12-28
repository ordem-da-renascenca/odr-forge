let characterStats = {
    health: { current: 19, max: 19 },
    mana: { current: 10, max: 10 },
    xp: { current: 0, max: 100 }
};

function updateStat(type, target, amount) {
    let stat = characterStats[type];

    if (target === 'max') {
        stat.max += amount;
        if (stat.max < 1) stat.max = 1; 
        if (type !== 'xp' && stat.current > stat.max) stat.current = stat.max; 
    } else {
        stat.current += amount;
        if (stat.current < 0) stat.current = 0; 
        if (type !== 'xp' && stat.current > stat.max) stat.current = stat.max; 
    }

    renderUI(type);
}

function renderUI(type) {
    let stat = characterStats[type];

    //js procurw elementos no HTML
    let currentElement = document.getElementById(type + '-current');
    let maxElement = document.getElementById(type + '-max');
    let fillElement = document.getElementById(type + '-fill');

    if (currentElement) currentElement.innerText = stat.current;
    if (maxElement) maxElement.innerText = stat.max;

    if (fillElement) {
        let percentage = (stat.current / stat.max) * 100;
        if (percentage > 100) percentage = 100; 
        fillElement.style.width = percentage + '%';
    }
}

window.onload = function() {
    renderUI('health');
    renderUI('mana');
    renderUI('xp');
};
// ==========================================
// UPLOAD DE PFP
// ==========================================
const avatarUpload = document.getElementById('avatar-upload');
const avatarImg = document.getElementById('avatar-img');

if (avatarUpload) {
    avatarUpload.addEventListener('change', function(event) {
        const file = event.target.files[0];
        
        if (file) {
            //ferramenta do navegador para ler arquivosPC
            const reader = new FileReader();
            
            reader.onload = function(e) {
                avatarImg.src = e.target.result;
                avatarImg.classList.remove('is-default-avatar');
            }
            reader.readAsDataURL(file);
        }
    });
}

// ==========================================
// REPUTAÇÃO 
// ==========================================
const repSlider = document.getElementById("repSlider");
const repDisplayBox = document.getElementById("repDisplayBox");
const repValor = document.getElementById("repValor");

function atualizarReputacao() {
    if (!repSlider || !repDisplayBox || !repValor) return;
    
    const valorAtual = repSlider.value;
    const min = repSlider.min;
    const max = repSlider.max;
    repValor.innerText = valorAtual;
    const porcentagem = ((valorAtual - min) / (max - min)) * 100;
    repDisplayBox.style.left = `calc(${porcentagem}% + (${12 - porcentagem * 0.24}px))`;
}
if (repSlider) {
    repSlider.addEventListener("input", atualizarReputacao);
    atualizarReputacao();
}

// ==========================================================
// PERGAMINHO INTERATIVO: GUIA RÁPIDO (HABILIDADES, MAGIAS E TALENTOS)
// ==========================================================
(function initGuiaRapido() {
    const STORAGE_KEY = 'odr_ficha_guia_rapido_v1';
    const ALLOWED_TYPES = ['Habilidade', 'Magia', 'Talento'];

    const guideScroll = document.getElementById('guide-scroll');
    const openGuideBtn = document.getElementById('btn-open-guide');
    const closeGuideBtn = document.getElementById('btn-close-guide');
    const guideDrawer = document.getElementById('guide-drawer');
    const drawerBody = document.getElementById('guide-drawer-body');
    const pullHandle = document.getElementById('scroll-pull-handle');
    const ribbonBtn = document.getElementById('scroll-ribbon-btn');
    const countBadge = document.getElementById('guide-count-badge');

    const toolbar = document.getElementById('guide-toolbar');
    const filterPills = toolbar ? Array.from(toolbar.querySelectorAll('.guide-filter-pill')) : [];
    const btnToolbarAdd = document.getElementById('btn-toolbar-add');

    const emptyState = document.getElementById('guide-empty-state');
    const btnEmptyAdd = document.getElementById('btn-empty-add');

    const itemForm = document.getElementById('guide-item-form');
    const formTitle = document.getElementById('guide-form-title');
    const inputId = document.getElementById('quick-item-id');
    const inputName = document.getElementById('quick-item-name');
    const inputType = document.getElementById('quick-item-type');
    const inputCost = document.getElementById('quick-item-cost');
    const inputDesc = document.getElementById('quick-item-desc');
    const btnCancelItem = document.getElementById('btn-cancel-item');

    const itemsList = document.getElementById('guide-items-list');

    if (!guideScroll || !guideDrawer || !openGuideBtn) return;

    let isGuideOpen = false;
    let isFormOpen = false;
    let activeFilter = 'todos';
    let expandedItemId = null;
    let quickItems = loadQuickItems();
    characterStats.guiaRapido = quickItems;

    function notify(msg) {
        if (typeof window.odrShowToast === 'function') {
            window.odrShowToast(msg);
        }
    }

    function loadQuickItems() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed
                .filter(function (it) { return it && typeof it.nome === 'string' && it.nome.trim() !== ''; })
                .map(function (it) {
                    return {
                        id: String(it.id || ('qr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7))),
                        nome: it.nome.trim(),
                        tipo: ALLOWED_TYPES.indexOf(it.tipo) !== -1 ? it.tipo : 'Habilidade',
                        custo: typeof it.custo === 'string' ? it.custo.trim() : '',
                        descricao: typeof it.descricao === 'string' ? it.descricao.trim() : ''
                    };
                });
        } catch (err) {
            return [];
        }
    }

    function saveQuickItems() {
        characterStats.guiaRapido = quickItems;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(quickItems));
        } catch (err) {
            // Ignora falha de quota em modo privado
        }
    }

    // Altura máxima confortável dentro de 100vh sem colidir com o rodapé "Ficha / Inventário"
    function getGuideMaxHeight() {
        const available = window.innerHeight - 255;
        return Math.max(240, Math.min(available, 470));
    }

    function openGuide() {
        const targetH = getGuideMaxHeight();
        isGuideOpen = true;
        guideScroll.classList.add('is-unrolling', 'is-open');
        guideDrawer.style.height = targetH + 'px';
        guideDrawer.setAttribute('aria-hidden', 'false');
        openGuideBtn.setAttribute('aria-expanded', 'true');
    }

    function closeGuide() {
        isGuideOpen = false;
        guideScroll.classList.remove('is-open', 'is-unrolling', 'is-dragging');
        guideDrawer.style.height = '0px';
        guideDrawer.setAttribute('aria-hidden', 'true');
        openGuideBtn.setAttribute('aria-expanded', 'false');
    }

    function toggleGuide() {
        if (isGuideOpen) {
            closeGuide();
        } else {
            openGuide();
        }
    }

    // Física de puxar/arrastar (tanto na aba superior quanto no rolo inferior / fita vermelha)
    let suppressClickUntil = 0;

    function attachPullGesture(surfaceEl) {
        if (!surfaceEl) return;

        let pointerActive = false;
        let activePointerId = null;
        let startY = 0;
        let startH = 0;
        let dragged = false;

        surfaceEl.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            pointerActive = true;
            activePointerId = e.pointerId;
            startY = e.clientY;
            startH = isGuideOpen ? (guideDrawer.getBoundingClientRect().height || getGuideMaxHeight()) : 0;
            dragged = false;
        });

        surfaceEl.addEventListener('pointermove', function (e) {
            if (!pointerActive || e.pointerId !== activePointerId) return;
            const deltaY = e.clientY - startY;

            if (!dragged && Math.abs(deltaY) > 6) {
                dragged = true;
                guideScroll.classList.add('is-dragging', 'is-unrolling');
                try {
                    surfaceEl.setPointerCapture(e.pointerId);
                } catch (err) {
                    // Fallback seguro
                }
            }

            if (dragged) {
                e.preventDefault();
                const maxH = getGuideMaxHeight();
                const nextH = Math.max(0, Math.min(maxH, startH + deltaY));
                guideDrawer.style.height = Math.round(nextH) + 'px';
            }
        });

        function finishPointer(e) {
            if (!pointerActive || (e && e.pointerId !== activePointerId)) return;
            pointerActive = false;

            if (dragged) {
                suppressClickUntil = Date.now() + 260;
                guideScroll.classList.remove('is-dragging');
                try {
                    if (surfaceEl.hasPointerCapture(activePointerId)) {
                        surfaceEl.releasePointerCapture(activePointerId);
                    }
                } catch (err) {
                    // Ignora
                }

                const maxH = getGuideMaxHeight();
                const currentH = guideDrawer.getBoundingClientRect().height;
                const threshold = isGuideOpen ? maxH * 0.72 : maxH * 0.28;

                if (currentH >= threshold) {
                    openGuide();
                } else {
                    closeGuide();
                }
            }
            activePointerId = null;
            dragged = false;
        }

        surfaceEl.addEventListener('pointerup', finishPointer);
        surfaceEl.addEventListener('pointercancel', finishPointer);
    }

    attachPullGesture(openGuideBtn);
    attachPullGesture(pullHandle);

    openGuideBtn.addEventListener('click', function () {
        if (Date.now() < suppressClickUntil) return;
        toggleGuide();
    });

    if (pullHandle) {
        pullHandle.addEventListener('click', function (e) {
            if (Date.now() < suppressClickUntil) return;
            // Evita disparo duplo caso o clique venha do botão da fita
            if (ribbonBtn && (e.target === ribbonBtn || ribbonBtn.contains(e.target))) return;
            toggleGuide();
        });
    }

    if (ribbonBtn) {
        ribbonBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            if (Date.now() < suppressClickUntil) return;
            toggleGuide();
        });
    }

    if (closeGuideBtn) {
        closeGuideBtn.addEventListener('click', function () {
            closeGuide();
        });
    }

    // Fechar com tecla ESC ou clique fora do pergaminho
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isGuideOpen) {
            if (isFormOpen) {
                closeItemForm();
            } else {
                closeGuide();
            }
        }
    });

    document.addEventListener('pointerdown', function (e) {
        if (!isGuideOpen) return;
        if (!guideScroll.contains(e.target) && !e.target.closest('#odr-toast')) {
            closeGuide();
        }
    });

    window.addEventListener('resize', function () {
        if (isGuideOpen) {
            guideDrawer.style.height = getGuideMaxHeight() + 'px';
        }
    });

    // ==========================================================
    // GERENCIAMENTO DE ITENS (ESTADO VAZIO, FORMULÁRIO E ACORDEÃO)
    // ==========================================================
    function updateBadge() {
        if (!countBadge) return;
        const total = quickItems.length;
        if (total > 0) {
            countBadge.textContent = String(total);
            countBadge.removeAttribute('hidden');
        } else {
            countBadge.setAttribute('hidden', '');
        }
    }

    function openItemForm(itemToEdit) {
        if (!itemForm) return;
        isFormOpen = true;

        if (itemToEdit) {
            if (formTitle) formTitle.textContent = 'Editar Registro';
            inputId.value = itemToEdit.id;
            inputName.value = itemToEdit.nome;
            inputType.value = ALLOWED_TYPES.indexOf(itemToEdit.tipo) !== -1 ? itemToEdit.tipo : 'Habilidade';
            inputCost.value = itemToEdit.custo || '';
            inputDesc.value = itemToEdit.descricao || '';
        } else {
            if (formTitle) formTitle.textContent = 'Novo Registro';
            inputId.value = '';
            inputName.value = '';
            inputType.value = ALLOWED_TYPES.indexOf(activeFilter) !== -1 ? activeFilter : 'Habilidade';
            inputCost.value = '';
            inputDesc.value = '';
        }

        if (toolbar) toolbar.setAttribute('hidden', '');
        if (emptyState) emptyState.setAttribute('hidden', '');
        if (itemsList) itemsList.setAttribute('hidden', '');
        itemForm.removeAttribute('hidden');

        if (drawerBody) drawerBody.scrollTop = 0;
        if (!isGuideOpen) openGuide();
        setTimeout(function () {
            if (inputName) inputName.focus();
        }, 40);
    }

    function closeItemForm() {
        isFormOpen = false;
        if (itemForm) itemForm.setAttribute('hidden', '');
        renderGuideContent();
    }

    function toggleAccordionItem(id) {
        expandedItemId = (expandedItemId === id) ? null : id;
        if (!itemsList) return;
        Array.from(itemsList.querySelectorAll('.quick-item')).forEach(function (card) {
            const isMatch = card.getAttribute('data-item-id') === expandedItemId;
            card.classList.toggle('is-expanded', isMatch);
            const headerBtn = card.querySelector('.quick-item-header');
            if (headerBtn) {
                headerBtn.setAttribute('aria-expanded', String(isMatch));
            }
        });
    }

    function deleteQuickItem(id) {
        const idx = quickItems.findIndex(function (it) { return it.id === id; });
        if (idx === -1) return;
        quickItems.splice(idx, 1);
        if (expandedItemId === id) expandedItemId = null;
        saveQuickItems();
        renderGuideContent();
        notify('Registro removido do Guia Rápido.');
    }

    function buildQuickItemCard(item) {
        const isExpanded = expandedItemId === item.id;

        const article = document.createElement('article');
        article.className = 'quick-item' + (isExpanded ? ' is-expanded' : '');
        article.setAttribute('data-item-id', item.id);

        // Cabeçalho compacto clicável (Nome, badge de Tipo e Resumo/Custo)
        const headerBtn = document.createElement('button');
        headerBtn.type = 'button';
        headerBtn.className = 'quick-item-header';
        headerBtn.setAttribute('aria-expanded', String(isExpanded));

        const mainWrap = document.createElement('div');
        mainWrap.className = 'quick-item-main';

        const titleRow = document.createElement('div');
        titleRow.className = 'quick-item-title-row';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'quick-item-name';
        nameSpan.textContent = item.nome;

        const typeBadge = document.createElement('span');
        typeBadge.className = 'quick-type-badge';
        typeBadge.setAttribute('data-type', item.tipo);
        typeBadge.textContent = item.tipo;

        titleRow.appendChild(nameSpan);
        titleRow.appendChild(typeBadge);
        mainWrap.appendChild(titleRow);

        if (item.custo) {
            const costSpan = document.createElement('span');
            costSpan.className = 'quick-item-cost';
            costSpan.textContent = item.custo;
            mainWrap.appendChild(costSpan);
        }

        const chevronSpan = document.createElement('span');
        chevronSpan.className = 'quick-item-chevron';
        chevronSpan.setAttribute('aria-hidden', 'true');
        chevronSpan.innerHTML = '&#9662;';

        headerBtn.appendChild(mainWrap);
        headerBtn.appendChild(chevronSpan);

        headerBtn.addEventListener('click', function () {
            toggleAccordionItem(item.id);
        });

        // Painel retrátil do acordeão (Descrição completa + Editar / Excluir)
        const collapseWrap = document.createElement('div');
        collapseWrap.className = 'quick-item-collapse';

        const collapseInner = document.createElement('div');
        collapseInner.className = 'quick-item-collapse-inner';

        const detailsBox = document.createElement('div');
        detailsBox.className = 'quick-item-details';

        const descP = document.createElement('p');
        descP.className = 'quick-item-desc' + (item.descricao ? '' : ' is-empty-desc');
        descP.textContent = item.descricao || 'Sem descrição detalhada.';

        const actionsRow = document.createElement('div');
        actionsRow.className = 'quick-item-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'quick-action-btn btn-edit';
        editBtn.textContent = 'Editar';
        editBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            openItemForm(item);
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'quick-action-btn btn-delete';
        deleteBtn.textContent = 'Excluir';
        deleteBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            deleteQuickItem(item.id);
        });

        actionsRow.appendChild(editBtn);
        actionsRow.appendChild(deleteBtn);

        detailsBox.appendChild(descP);
        detailsBox.appendChild(actionsRow);
        collapseInner.appendChild(detailsBox);
        collapseWrap.appendChild(collapseInner);

        article.appendChild(headerBtn);
        article.appendChild(collapseWrap);

        return article;
    }

    function renderGuideContent() {
        updateBadge();

        if (isFormOpen) return;

        if (itemForm) itemForm.setAttribute('hidden', '');

        // Estado vazio inicial quando não há nenhum item cadastrado
        if (quickItems.length === 0) {
            if (toolbar) toolbar.setAttribute('hidden', '');
            if (itemsList) {
                itemsList.innerHTML = '';
                itemsList.setAttribute('hidden', '');
            }
            if (emptyState) emptyState.removeAttribute('hidden');
            return;
        }

        // Quando há itens: mostra barra de filtros + "+ Adicionar" e lista em acordeão
        if (emptyState) emptyState.setAttribute('hidden', '');
        if (toolbar) toolbar.removeAttribute('hidden');

        filterPills.forEach(function (pill) {
            const pillType = pill.getAttribute('data-filter-type') || 'todos';
            pill.classList.toggle('is-active', pillType === activeFilter);
        });

        if (!itemsList) return;
        itemsList.innerHTML = '';
        itemsList.removeAttribute('hidden');

        const filtered = activeFilter === 'todos'
            ? quickItems
            : quickItems.filter(function (it) { return it.tipo === activeFilter; });

        if (filtered.length === 0) {
            const emptyFilterMsg = document.createElement('div');
            emptyFilterMsg.className = 'guide-filter-empty';
            emptyFilterMsg.textContent = 'Nenhum registro de ' + activeFilter.toLowerCase() + ' adicionado ainda.';
            itemsList.appendChild(emptyFilterMsg);
            return;
        }

        const frag = document.createDocumentFragment();
        filtered.forEach(function (item) {
            frag.appendChild(buildQuickItemCard(item));
        });
        itemsList.appendChild(frag);
    }

    // Eventos dos botões "+ Adicionar", filtros e formulário
    if (btnEmptyAdd) {
        btnEmptyAdd.addEventListener('click', function () {
            openItemForm(null);
        });
    }

    if (btnToolbarAdd) {
        btnToolbarAdd.addEventListener('click', function () {
            openItemForm(null);
        });
    }

    if (btnCancelItem) {
        btnCancelItem.addEventListener('click', function () {
            closeItemForm();
        });
    }

    filterPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
            activeFilter = pill.getAttribute('data-filter-type') || 'todos';
            renderGuideContent();
        });
    });

    if (itemForm) {
        itemForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const nome = (inputName.value || '').trim();
            if (!nome) {
                inputName.focus();
                return;
            }

            const tipo = ALLOWED_TYPES.indexOf(inputType.value) !== -1 ? inputType.value : 'Habilidade';
            const custo = (inputCost.value || '').trim();
            const descricao = (inputDesc.value || '').trim();
            const editingId = (inputId.value || '').trim();

            if (editingId) {
                const existing = quickItems.find(function (it) { return it.id === editingId; });
                if (existing) {
                    existing.nome = nome;
                    existing.tipo = tipo;
                    existing.custo = custo;
                    existing.descricao = descricao;
                    expandedItemId = existing.id;
                }
                if (activeFilter !== 'todos' && activeFilter !== tipo) {
                    activeFilter = 'todos';
                }
                isFormOpen = false;
                saveQuickItems();
                renderGuideContent();
                notify('Registro atualizado no Guia Rápido!');
            } else {
                const newItem = {
                    id: 'qr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
                    nome: nome,
                    tipo: tipo,
                    custo: custo,
                    descricao: descricao
                };
                quickItems.push(newItem);
                if (activeFilter !== 'todos' && activeFilter !== tipo) {
                    activeFilter = 'todos';
                }
                isFormOpen = false;
                saveQuickItems();
                renderGuideContent();
                notify('Adicionado ao Guia Rápido!');
            }
        });
    }

    renderGuideContent();
})();
