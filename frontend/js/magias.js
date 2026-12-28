// ==========================================================================
// ODR FORGE — GRIMÓRIO & MAGIAS: ARCANA & NEGRA (magias.js)
// Alternância temática completa (Magia Arcana <-> Magia Negra), Conjuração,
// Slots do Grimório, Ciclo de Descanso, Condições e Sincronização de Mana/PV
// em tempo real com ficha.html via localStorage
// ==========================================================================

(function initMagiasODR() {
    'use strict';

    // ======================================================================
    // 1. ESCOPO DO PERSONAGEM E CHAVES DE PERSISTÊNCIA (SINCRONIZADO COM FICHA)
    // ======================================================================
    function getCharacterScope() {
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get('id') || params.get('charId') || params.get('personagem') || 'default';
        } catch (err) {
            return 'default';
        }
    }

    function getRequestedUrlMode() {
        try {
            const params = new URLSearchParams(window.location.search);
            const m = (params.get('modo') || params.get('vertente') || '').toLowerCase();
            if (m === 'arcana' || m === 'negra') return m;
        } catch (err) {
            // Ignora
        }
        return null;
    }

    const CHAR_SCOPE = getCharacterScope();
    const SHEET_STORAGE_KEY = 'odr_ficha_state_v1_' + CHAR_SCOPE;
    const MAGIAS_STORAGE_KEY = 'odr_magias_state_v1_' + CHAR_SCOPE;

    // ======================================================================
    // 2. CLASSIFICAÇÃO DE VERTENTE E MAGIAS INICIAIS PADRÃO (ARCANA & NEGRA)
    // ======================================================================
    function inferSpellVertente(spell) {
        if (spell && (spell.vertente === 'arcana' || spell.vertente === 'negra')) {
            return spell.vertente;
        }
        const esc = ((spell && spell.escola) || '').toLowerCase();
        if (/negra|sangue|necro|sombra|maldi|treva/.test(esc)) {
            return 'negra';
        }
        return 'arcana';
    }

    function getDefaultArcanaSpells() {
        return [
            {
                id: 'sp_disparo_assassino',
                vertente: 'arcana',
                nome: 'DISPARO ASSASSINO',
                escola: 'Magia Arcana',
                raridade: 'Comum',
                modoNivel: 'progressivo',
                nivelAtivo: 1,
                acao: 'Ação Padrão',
                custoMana: 30,
                sacrificioPv: 0,
                efeito: 'Dano: 2d12 Impacto/Perf. • Alcance: Médio',
                descricao: 'Dispara uma esfera de energia mágica comprimida.',
                noGrimorio: true,
                tiers: {
                    1: { custoMana: 30, sacrificioPv: 0, efeito: 'Dano: 2d12 Impacto/Perf. • Alcance: Médio' },
                    2: { custoMana: 45, sacrificioPv: 0, efeito: 'Dano: 3d12+4 Impacto/Perf. • Alcance: Médio' },
                    3: { custoMana: 60, sacrificioPv: 0, efeito: 'Dano: 4d12+8 Impacto/Perf. • Alcance: Longo' }
                }
            },
            {
                id: 'sp_prisma_astral',
                vertente: 'arcana',
                nome: 'PRISMA ASTRAL',
                escola: 'Magia Arcana',
                raridade: 'Comum',
                modoNivel: 'progressivo',
                nivelAtivo: 1,
                acao: 'Ação Padrão',
                custoMana: 25,
                sacrificioPv: 0,
                efeito: 'Dano: 3d8 Mágico • Alcance: Médio',
                descricao: 'Refrata feixes de luz manancial que convergem sobre o alvo.',
                noGrimorio: false,
                tiers: {
                    1: { custoMana: 25, sacrificioPv: 0, efeito: 'Dano: 3d8 Mágico • Alcance: Médio' },
                    2: { custoMana: 40, sacrificioPv: 0, efeito: 'Dano: 4d8+4 Mágico • Alcance: Médio' },
                    3: { custoMana: 55, sacrificioPv: 0, efeito: 'Dano: 6d8+6 Mágico • Alcance: Longo' }
                }
            },
            {
                id: 'sp_egide_runa',
                vertente: 'arcana',
                nome: 'ÉGIDE DOURADA',
                escola: 'Abjuração & Runas',
                raridade: 'Incomum',
                modoNivel: 'unico',
                nivelAtivo: 1,
                acao: 'Reação',
                custoMana: 20,
                sacrificioPv: 0,
                efeito: 'Defesa: +4 DEF e +3 RD Mágica (2 rodadas)',
                descricao: 'Ergue um selo geométrico dourado que deflete ataques e feitiços.',
                noGrimorio: false,
                tiers: null
            }
        ];
    }

    function getDefaultNegraSpells() {
        return [
            {
                id: 'sp_decadencia',
                vertente: 'negra',
                nome: 'DECADÊNCIA',
                escola: 'Magia Negra',
                raridade: 'Comum',
                modoNivel: 'unico',
                nivelAtivo: 1,
                acao: 'Ação Padrão',
                custoMana: 30,
                sacrificioPv: 0,
                efeito: 'Dano: 1d10 + 2d6 Trevas • Sangramento Leve',
                descricao: 'Reveste o inimigo em trevas com sangramento leve.',
                noGrimorio: false,
                tiers: null
            },
            {
                id: 'sp_servo_anoitecer',
                vertente: 'negra',
                nome: 'SERVO DO ANOITECER',
                escola: 'Magia Negra',
                raridade: 'Incomum',
                modoNivel: 'progressivo',
                nivelAtivo: 2,
                acao: 'Ação Padrão',
                custoMana: 35,
                sacrificioPv: 5,
                efeito: 'Invocação: 2 Servos (+1 DEF cada) • Dano: 1d4',
                descricao: 'Invoca 2 criaturas sem face que protegem o usuário.',
                noGrimorio: true,
                tiers: {
                    1: { custoMana: 25, sacrificioPv: 3, efeito: 'Invocação: 1 Servo (+1 DEF) • Dano: 1d4' },
                    2: { custoMana: 35, sacrificioPv: 5, efeito: 'Invocação: 2 Servos (+1 DEF cada) • Dano: 1d4' },
                    3: { custoMana: 50, sacrificioPv: 8, efeito: 'Invocação: 3 Servos (+2 DEF cada) • Dano: 1d6' }
                }
            },
            {
                id: 'sp_grilhoes_carmesins',
                vertente: 'negra',
                nome: 'GRILHÕES CARMESINS',
                escola: 'Magia Negra',
                raridade: 'Comum',
                modoNivel: 'progressivo',
                nivelAtivo: 1,
                acao: 'Ação Padrão',
                custoMana: 25,
                sacrificioPv: 3,
                efeito: 'Dano: 2d10 Trevas • Enraizado (DT Magia)',
                descricao: 'Correntes de sangue sombrio emergem do solo prendendo o inimigo.',
                noGrimorio: false,
                tiers: {
                    1: { custoMana: 25, sacrificioPv: 3, efeito: 'Dano: 2d10 Trevas • Enraizado (DT Magia)' },
                    2: { custoMana: 40, sacrificioPv: 5, efeito: 'Dano: 3d10+4 Trevas • Enraizado (2 alvos)' },
                    3: { custoMana: 55, sacrificioPv: 8, efeito: 'Dano: 4d10+8 Trevas • Paralisado (1 rodada)' }
                }
            }
        ];
    }

    function getDefaultSpells() {
        return getDefaultArcanaSpells().concat(getDefaultNegraSpells());
    }

    // ======================================================================
    // 3. LEITURA E GRAVAÇÃO DE MANA E VIDA (PV) NA FICHA DO PERSONAGEM
    // ======================================================================
    let vitals = loadVitalsFromSheet();

    function loadVitalsFromSheet() {
        const fallback = {
            health: { current: 19, max: 19 },
            mana: { current: 45, max: 45 }
        };

        try {
            const raw = localStorage.getItem(SHEET_STORAGE_KEY);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || !parsed.stats) return fallback;

            const h = parsed.stats.health || {};
            const m = parsed.stats.mana || {};

            const hMax = Math.max(1, Number(h.max) || 19);
            const hCur = Math.max(0, Math.min(hMax, h.current !== undefined ? Number(h.current) : hMax));

            const mMax = Math.max(1, Number(m.max) || 45);
            const mCur = Math.max(0, Math.min(mMax, m.current !== undefined ? Number(m.current) : mMax));

            return {
                health: { current: isNaN(hCur) ? 19 : hCur, max: isNaN(hMax) ? 19 : hMax },
                mana: { current: isNaN(mCur) ? 45 : mCur, max: isNaN(mMax) ? 45 : mMax }
            };
        } catch (err) {
            return fallback;
        }
    }

    function saveVitalsToSheet() {
        try {
            let sheetObj = {};
            const raw = localStorage.getItem(SHEET_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    sheetObj = parsed;
                }
            }

            if (!sheetObj.stats || typeof sheetObj.stats !== 'object') {
                sheetObj.stats = {
                    health: { current: vitals.health.current, max: vitals.health.max },
                    mana: { current: vitals.mana.current, max: vitals.mana.max },
                    xp: { current: 0, max: 100 }
                };
            } else {
                sheetObj.stats.health = {
                    current: Math.max(0, Math.round(vitals.health.current)),
                    max: Math.max(1, Math.round(vitals.health.max))
                };
                sheetObj.stats.mana = {
                    current: Math.max(0, Math.round(vitals.mana.current)),
                    max: Math.max(1, Math.round(vitals.mana.max))
                };
                if (!sheetObj.stats.xp) {
                    sheetObj.stats.xp = { current: 0, max: 100 };
                }
            }

            localStorage.setItem(SHEET_STORAGE_KEY, JSON.stringify(sheetObj));
        } catch (err) {
            // Ignora falha de quota em modo privado
        }
    }

    // ======================================================================
    // 4. ESTADO DO GRIMÓRIO, VERTENTE ATIVA E MAGIAS
    // ======================================================================
    let state = loadMagiasState();

    function loadMagiasState() {
        const urlMode = getRequestedUrlMode();
        const defaults = {
            modoAtivo: urlMode || 'arcana',
            grimorioTitulo: 'Grimório de Terphir',
            grimorioEscolas: 'Magia Negra & Sombras',
            grimorioTituloArcana: 'Grimório Arcano',
            grimorioEscolasArcana: 'Magia Arcana & Runas',
            dtMagia: 14,
            slotsMax: 4,
            familiarNome: 'Mia',
            condicoesAtivas: [],
            condicoesNotas: '',
            arcanaExpandedV2: true,
            magias: getDefaultSpells()
        };

        try {
            const raw = localStorage.getItem(MAGIAS_STORAGE_KEY);
            if (!raw) return defaults;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return defaults;

            let loadedSpells = Array.isArray(parsed.magias) ? parsed.magias : defaults.magias;
            loadedSpells = loadedSpells.map(function (sp) {
                return Object.assign({}, sp, { vertente: inferSpellVertente(sp) });
            });

            // Migração suave: garante catálogo inicial completo caso venha da versão anterior
            if (!parsed.arcanaExpandedV2) {
                const existingIds = loadedSpells.map(function (s) { return s.id; });
                getDefaultSpells().forEach(function (seedSpell) {
                    if (existingIds.indexOf(seedSpell.id) === -1) {
                        loadedSpells.push(seedSpell);
                    }
                });
            }

            const savedMode = (parsed.modoAtivo === 'arcana' || parsed.modoAtivo === 'negra')
                ? parsed.modoAtivo
                : 'arcana';

            return {
                modoAtivo: urlMode || savedMode,
                grimorioTitulo: typeof parsed.grimorioTitulo === 'string' ? parsed.grimorioTitulo : defaults.grimorioTitulo,
                grimorioEscolas: typeof parsed.grimorioEscolas === 'string' ? parsed.grimorioEscolas : defaults.grimorioEscolas,
                grimorioTituloArcana: typeof parsed.grimorioTituloArcana === 'string' ? parsed.grimorioTituloArcana : defaults.grimorioTituloArcana,
                grimorioEscolasArcana: typeof parsed.grimorioEscolasArcana === 'string' ? parsed.grimorioEscolasArcana : defaults.grimorioEscolasArcana,
                dtMagia: Math.max(1, parseInt(parsed.dtMagia, 10) || defaults.dtMagia),
                slotsMax: Math.max(1, parseInt(parsed.slotsMax, 10) || defaults.slotsMax),
                familiarNome: typeof parsed.familiarNome === 'string' ? parsed.familiarNome : defaults.familiarNome,
                condicoesAtivas: Array.isArray(parsed.condicoesAtivas) ? parsed.condicoesAtivas : [],
                condicoesNotas: typeof parsed.condicoesNotas === 'string' ? parsed.condicoesNotas : '',
                arcanaExpandedV2: true,
                magias: loadedSpells
            };
        } catch (err) {
            return defaults;
        }
    }

    function saveMagiasState() {
        try {
            localStorage.setItem(MAGIAS_STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            // Ignora falha de quota
        }
    }

    // ======================================================================
    // 5. REFERÊNCIAS DO DOM
    // ======================================================================
    const menuBtn = document.getElementById('btn-menu-nav');
    const menuDropdown = document.getElementById('nav-dropdown');

    const modeTabs = Array.from(document.querySelectorAll('.mode-switch-tab[data-mode]'));

    const topDtInput = document.getElementById('top-dt-input');
    const btnTopManaEdit = document.getElementById('btn-top-mana-edit');
    const topManaDisplay = document.getElementById('top-mana-display');
    const topSlotsUsed = document.getElementById('top-slots-used');
    const topSlotsMaxInput = document.getElementById('top-slots-max-input');

    const btnCandleCycle = document.getElementById('btn-candle-cycle');
    const cycleCaptionText = document.getElementById('cycle-caption-text');
    const candlePopover = document.getElementById('candle-rest-popover');
    const restPopoverTitle = document.getElementById('rest-popover-title');
    const restPopoverDesc = document.getElementById('rest-popover-desc');
    const restFullLabel = document.getElementById('rest-full-label');
    const btnCloseCandlePop = document.getElementById('btn-close-candle-pop');
    const candleActionBtns = Array.from(document.querySelectorAll('.candle-action-btn[data-rest]'));

    const familiarInput = document.getElementById('familiar-name-input');

    const spellsEmptyState = document.getElementById('spells-empty-state');
    const spellsEmptyTitle = document.getElementById('spells-empty-title');
    const spellsCardsStack = document.getElementById('spells-cards-stack');
    const btnOpenAddSpell = document.getElementById('btn-open-add-spell');

    const grimoireTitleInput = document.getElementById('grimoire-title-input');
    const grimoireSchoolsInput = document.getElementById('grimoire-schools-input');
    const grimSlotsUsed = document.getElementById('grim-slots-used');
    const grimSlotsMaxMirror = document.getElementById('grim-slots-max-mirror');
    const grimDtMirror = document.getElementById('grim-dt-mirror');
    const grimManaMirror = document.getElementById('grim-mana-mirror');

    const btnOpenBloodModal = document.getElementById('btn-open-blood-modal');
    const grimoireSubTriggerLabel = document.getElementById('grimoire-sub-trigger-label');
    const conditionsCountPill = document.getElementById('conditions-count-pill');

    // Modal de Magia
    const spellModalBackdrop = document.getElementById('spell-modal-backdrop');
    const spellModalKicker = document.getElementById('spell-modal-kicker');
    const spellModalTitle = document.getElementById('spell-modal-title');
    const btnCloseSpellModal = document.getElementById('btn-close-spell-modal');
    const btnCancelSpellModal = document.getElementById('btn-cancel-spell-modal');
    const spellForm = document.getElementById('spell-form');

    const fieldSpellId = document.getElementById('spell-edit-id');
    const fieldSpellName = document.getElementById('spell-name');
    const fieldSpellVertente = document.getElementById('spell-vertente');
    const fieldSpellSchool = document.getElementById('spell-school');
    const fieldSpellRarity = document.getElementById('spell-rarity');
    const fieldSpellLevelMode = document.getElementById('spell-level-mode');
    const wrapDefaultTier = document.getElementById('wrap-default-tier');
    const fieldSpellActiveTier = document.getElementById('spell-active-tier');
    const fieldSpellAction = document.getElementById('spell-action');
    const fieldSpellManaCost = document.getElementById('spell-mana-cost');
    const fieldSpellHpSac = document.getElementById('spell-hp-sacrifice');
    const fieldSpellEffect = document.getElementById('spell-effect');
    const fieldSpellDesc = document.getElementById('spell-desc');
    const fieldSpellInGrimoire = document.getElementById('spell-in-grimoire');

    // Modal 2: Foco Arcano / Sacrifício de Sangue & Condições
    const bloodModalBackdrop = document.getElementById('blood-modal-backdrop');
    const bloodModalKicker = document.getElementById('blood-modal-kicker');
    const bloodModalTitle = document.getElementById('blood-modal-title');
    const ritualConvertHeading = document.getElementById('ritual-convert-heading');
    const sacHpLabel = document.getElementById('sac-hp-label');
    const conditionsNotesLabel = document.getElementById('conditions-notes-label');
    const btnCloseBloodModal = document.getElementById('btn-close-blood-modal');
    const btnSaveBloodModal = document.getElementById('btn-save-blood-modal');
    const syncHpCurrent = document.getElementById('sync-hp-current');
    const syncHpMax = document.getElementById('sync-hp-max');
    const syncManaCurrent = document.getElementById('sync-mana-current');
    const syncManaMax = document.getElementById('sync-mana-max');
    const sacHpCostInput = document.getElementById('sac-hp-cost');
    const sacManaGainInput = document.getElementById('sac-mana-gain');
    const btnExecuteSacrifice = document.getElementById('btn-execute-sacrifice');
    const condChips = Array.from(document.querySelectorAll('.cond-chip[data-cond]'));
    const condNotesInput = document.getElementById('conditions-notes');

    // Toast
    let toastTimer = null;
    function showToast(msg) {
        const toast = document.getElementById('odr-toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.removeAttribute('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            toast.setAttribute('hidden', '');
        }, 2800);
    }

    // ======================================================================
    // 6. ALTERNÂNCIA DE MODO VISUAL (MAGIA ARCANA <-> MAGIA NEGRA)
    // ======================================================================
    function applyThemeModeUI() {
        const isArcana = state.modoAtivo === 'arcana';
        document.body.setAttribute('data-magic-mode', isArcana ? 'arcana' : 'negra');

        modeTabs.forEach(function (tab) {
            const tabMode = tab.getAttribute('data-mode');
            const active = tabMode === state.modoAtivo;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', String(active));
        });

        // Legenda do Ciclo de Velas (ativa apenas no modo Magia Negra; oculta em Magia Arcana)
        if (cycleCaptionText) {
            cycleCaptionText.textContent = 'Ciclo de Velas (Mana / Descanso)';
        }
        if (btnCandleCycle) {
            btnCandleCycle.setAttribute('aria-hidden', isArcana ? 'true' : 'false');
            btnCandleCycle.tabIndex = isArcana ? -1 : 0;
        }
        if (isArcana) {
            toggleCandlePopover(false);
        }
        if (restPopoverTitle) {
            restPopoverTitle.textContent = 'Ritual de Descanso';
        }
        if (restPopoverDesc) {
            restPopoverDesc.textContent = 'Acenda as velas para restaurar a Mana sincronizada com sua Ficha:';
        }
        if (restFullLabel) {
            restFullLabel.textContent = 'Descanso Completo (5 Velas)';
        }

        if (grimoireSubTriggerLabel) {
            grimoireSubTriggerLabel.innerHTML = isArcana
                ? 'Foco Arcano &bull; Condições'
                : 'Sacrifício de Sangue &bull; Condições';
        }

        if (spellsEmptyTitle) {
            spellsEmptyTitle.textContent = isArcana
                ? 'Nenhuma Magia Arcana inscrita ainda'
                : 'Nenhuma Magia Negra inscrita ainda';
        }

        // Rótulos contextuais do Modal 2
        if (bloodModalKicker) {
            bloodModalKicker.textContent = isArcana
                ? 'Sintonia Manancial & Estados Arcanos'
                : 'Pacto Vital & Estados Sombrios';
        }
        if (bloodModalTitle) {
            bloodModalTitle.innerHTML = isArcana
                ? 'Foco Arcano &bull; Condições'
                : 'Sacrifício de Sangue &bull; Condições';
        }
        if (ritualConvertHeading) {
            ritualConvertHeading.textContent = isArcana
                ? 'Canalização Vital (Converter PV em Mana)'
                : 'Oferenda de Sangue (Converter PV em Mana)';
        }
        if (sacHpLabel) {
            sacHpLabel.textContent = isArcana ? 'Custo Vital (PV)' : 'Sacrificar PV';
        }
        if (btnExecuteSacrifice) {
            btnExecuteSacrifice.textContent = isArcana ? 'Canalizar Mana' : 'Ofertar Sangue';
        }
        if (conditionsNotesLabel) {
            conditionsNotesLabel.textContent = isArcana
                ? 'Anotações de Foco Arcano / Efeitos / Duração em Rodadas'
                : 'Anotações de Rituais / Maldições / Duração em Rodadas';
        }
    }

    function setActiveMode(nextMode) {
        if (nextMode !== 'arcana' && nextMode !== 'negra') return;
        if (state.modoAtivo === nextMode) return;
        state.modoAtivo = nextMode;
        toggleCandlePopover(false);
        saveMagiasState();
        renderAll();
    }

    modeTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            setActiveMode(tab.getAttribute('data-mode'));
        });
    });

    // ======================================================================
    // 7. HELPERS DE DADOS DAS MAGIAS (RESOLUÇÃO POR NÍVEL 1 / 2 / 3)
    // ======================================================================
    function getSpellEffectiveStats(spell) {
        if (spell.modoNivel !== 'progressivo') {
            return {
                nivelLabel: 'Nível Único',
                custoMana: Math.max(0, Number(spell.custoMana) || 0),
                sacrificioPv: Math.max(0, Number(spell.sacrificioPv) || 0),
                efeito: spell.efeito || ''
            };
        }

        const tier = [1, 2, 3].indexOf(Number(spell.nivelAtivo)) !== -1 ? Number(spell.nivelAtivo) : 1;
        if (spell.tiers && spell.tiers[tier]) {
            const tData = spell.tiers[tier];
            return {
                nivelLabel: 'NVL ' + tier,
                custoMana: Math.max(0, Number(tData.custoMana) || 0),
                sacrificioPv: Math.max(0, Number(tData.sacrificioPv) || 0),
                efeito: tData.efeito || spell.efeito || ''
            };
        }

        const baseMana = Math.max(0, Number(spell.custoMana) || 0);
        const baseSac = Math.max(0, Number(spell.sacrificioPv) || 0);
        const delta = tier - 1;
        return {
            nivelLabel: 'NVL ' + tier,
            custoMana: baseMana + (delta * 15),
            sacrificioPv: baseSac > 0 ? baseSac + (delta * 2) : 0,
            efeito: spell.efeito || ''
        };
    }

    function countUsedGrimoireSlots() {
        return state.magias.reduce(function (acc, sp) {
            return acc + (sp.noGrimorio ? 1 : 0);
        }, 0);
    }

    function getFilteredSpellsForActiveMode() {
        return state.magias.filter(function (sp) {
            return inferSpellVertente(sp) === state.modoAtivo;
        });
    }

    // ======================================================================
    // 8. RENDERIZAÇÃO DE TOPO, GRIMÓRIO E LISTA DE MAGIAS
    // ======================================================================
    function renderTopAndGrimoire() {
        const isArcana = state.modoAtivo === 'arcana';
        const usedSlots = countUsedGrimoireSlots();
        const manaText = vitals.mana.current + ' / ' + vitals.mana.max;

        if (topDtInput && document.activeElement !== topDtInput) {
            topDtInput.value = String(state.dtMagia);
        }
        if (topManaDisplay) {
            topManaDisplay.textContent = manaText;
        }
        if (topSlotsUsed) {
            topSlotsUsed.textContent = String(usedSlots);
        }
        if (topSlotsMaxInput && document.activeElement !== topSlotsMaxInput) {
            topSlotsMaxInput.value = String(state.slotsMax);
        }

        if (familiarInput && document.activeElement !== familiarInput) {
            familiarInput.value = state.familiarNome;
        }

        const activeTitle = isArcana ? state.grimorioTituloArcana : state.grimorioTitulo;
        const activeSchools = isArcana ? state.grimorioEscolasArcana : state.grimorioEscolas;

        if (grimoireTitleInput && document.activeElement !== grimoireTitleInput) {
            grimoireTitleInput.value = activeTitle;
        }
        if (grimoireSchoolsInput && document.activeElement !== grimoireSchoolsInput) {
            grimoireSchoolsInput.value = activeSchools;
        }

        if (grimSlotsUsed) grimSlotsUsed.textContent = String(usedSlots);
        if (grimSlotsMaxMirror) grimSlotsMaxMirror.textContent = String(state.slotsMax);
        if (grimDtMirror) grimDtMirror.textContent = String(state.dtMagia);
        if (grimManaMirror) grimManaMirror.textContent = manaText;

        if (conditionsCountPill) {
            const totalCond = state.condicoesAtivas.length;
            if (totalCond > 0) {
                conditionsCountPill.textContent = String(totalCond);
                conditionsCountPill.removeAttribute('hidden');
            } else {
                conditionsCountPill.setAttribute('hidden', '');
            }
        }
    }

    function buildSpellCardElement(spell) {
        const eff = getSpellEffectiveStats(spell);
        const isArcana = state.modoAtivo === 'arcana';

        const article = document.createElement('article');
        article.className = 'spell-card';
        article.setAttribute('data-spell-id', spell.id);

        // 1. Faixa superior: Nome em caixa alta à esquerda + Custo de Mana à direita ao lado da gota
        const header = document.createElement('header');
        header.className = 'spell-card-header';

        const titleEl = document.createElement('h3');
        titleEl.className = 'spell-title-text';
        titleEl.textContent = (spell.nome || 'MAGIA SEM NOME').toUpperCase();
        titleEl.title = spell.nome || '';

        const manaHeaderEl = document.createElement('span');
        manaHeaderEl.className = 'spell-header-mana';
        manaHeaderEl.textContent = eff.custoMana + ' MANA';

        header.appendChild(titleEl);
        header.appendChild(manaHeaderEl);

        // 2. Corpo do Card
        const body = document.createElement('div');
        body.className = 'spell-card-body';

        // Lado Esquerdo do Corpo
        const leftCol = document.createElement('div');
        leftCol.className = 'spell-body-left';

        // Linha 1: Escola • Nível • Raridade
        const metaLine = document.createElement('div');
        metaLine.className = 'spell-meta-line';
        const defaultSchool = isArcana ? 'Magia Arcana' : 'Magia Negra';
        const metaParts = [
            spell.escola || defaultSchool,
            eff.nivelLabel,
            spell.raridade || 'Comum'
        ];
        metaLine.textContent = metaParts.join(' \u2022 ');
        leftCol.appendChild(metaLine);

        // Linha 2: Ação | Custo: XX Mana | Sacrifício: X PV (quando houver)
        const execLine = document.createElement('div');
        execLine.className = 'spell-exec-line';
        const actionSpan = document.createElement('span');
        actionSpan.textContent = (spell.acao || 'Ação Padrão') + ' | Custo: ' + eff.custoMana + ' Mana';
        execLine.appendChild(actionSpan);

        if (eff.sacrificioPv > 0) {
            const sacSpan = document.createElement('span');
            sacSpan.className = 'spell-exec-sac';
            sacSpan.textContent = ' | Sacrifício: ' + eff.sacrificioPv + ' PV';
            execLine.appendChild(sacSpan);
        }
        leftCol.appendChild(execLine);

        // Linha 3: Seletor interativo de nível (NVL [1] 2 3 ou Nível Único)
        const tierRow = document.createElement('div');
        tierRow.className = 'spell-tier-row';
        if (spell.modoNivel === 'progressivo') {
            const prefix = document.createElement('span');
            prefix.textContent = 'NVL';
            tierRow.appendChild(prefix);

            [1, 2, 3].forEach(function (lvl) {
                const isSelected = Number(spell.nivelAtivo || 1) === lvl;
                const tBtn = document.createElement('button');
                tBtn.type = 'button';
                tBtn.className = 'tier-btn' + (isSelected ? ' is-active' : '');
                tBtn.textContent = isSelected ? '[' + lvl + ']' : String(lvl);
                tBtn.title = 'Alternar para Nível ' + lvl;
                tBtn.addEventListener('click', function () {
                    spell.nivelAtivo = lvl;
                    saveMagiasState();
                    renderSpellsList();
                });
                tierRow.appendChild(tBtn);
            });
        } else {
            const uniqueTag = document.createElement('span');
            uniqueTag.className = 'tier-unique-tag';
            uniqueTag.textContent = 'Nível Único';
            tierRow.appendChild(uniqueTag);
        }
        leftCol.appendChild(tierRow);

        // Linha 4: Dados / Dano / Alcance / Efeito
        if (eff.efeito) {
            const effectLine = document.createElement('div');
            effectLine.className = 'spell-effect-line';
            effectLine.textContent = eff.efeito;
            leftCol.appendChild(effectLine);
        }

        // Linha 5: Descrição curta
        if (spell.descricao) {
            const descP = document.createElement('p');
            descP.className = 'spell-desc-line';
            descP.textContent = spell.descricao;
            descP.title = spell.descricao;
            leftCol.appendChild(descP);
        }

        // Rodapé Esquerdo: Editar | Excluir
        const actionsBar = document.createElement('div');
        actionsBar.className = 'spell-card-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'spell-mini-action';
        editBtn.innerHTML = '<span aria-hidden="true">&#9998;</span><span>Editar</span>';
        editBtn.addEventListener('click', function () {
            openEditSpellModal(spell);
        });

        const sep = document.createElement('span');
        sep.className = 'spell-actions-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '|';

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'spell-mini-action is-delete';
        delBtn.innerHTML = '<span aria-hidden="true">&#128465;</span><span>Excluir</span>';
        delBtn.addEventListener('click', function () {
            deleteSpell(spell.id);
        });

        actionsBar.appendChild(editBtn);
        actionsBar.appendChild(sep);
        actionsBar.appendChild(delBtn);
        leftCol.appendChild(actionsBar);

        // Lado Direito do Corpo: CONJURAR (-XX MANA) + ✓ No Grimório
        const rightCol = document.createElement('div');
        rightCol.className = 'spell-body-right';

        const castBtn = document.createElement('button');
        castBtn.type = 'button';
        castBtn.className = 'btn-cast-spell';
        castBtn.innerHTML = '<span aria-hidden="true">&#9889;</span><span>CONJURAR (-' + eff.custoMana + ' MANA)</span>';
        castBtn.addEventListener('click', function () {
            castSpell(spell, article);
        });

        const slotBtn = document.createElement('button');
        slotBtn.type = 'button';
        slotBtn.className = 'btn-grimoire-slot' + (spell.noGrimorio ? ' is-inscribed' : '');
        slotBtn.innerHTML = spell.noGrimorio
            ? '<span class="slot-check-mark" aria-hidden="true">&#10003;</span><span>No Grimório</span>'
            : '<span class="slot-check-mark" aria-hidden="true">&#9675;</span><span>Fora do Grimório</span>';
        slotBtn.title = 'Clique para marcar ou desmarcar se esta magia ocupa slot do Grimório';
        slotBtn.addEventListener('click', function () {
            toggleSpellGrimoireSlot(spell);
        });

        rightCol.appendChild(castBtn);
        rightCol.appendChild(slotBtn);

        body.appendChild(leftCol);
        body.appendChild(rightCol);

        article.appendChild(header);
        article.appendChild(body);

        return article;
    }

    function renderSpellsList() {
        if (!spellsCardsStack) return;
        spellsCardsStack.innerHTML = '';

        const visibleSpells = getFilteredSpellsForActiveMode();

        if (visibleSpells.length === 0) {
            if (spellsEmptyState) spellsEmptyState.removeAttribute('hidden');
            return;
        }

        if (spellsEmptyState) spellsEmptyState.setAttribute('hidden', '');

        const frag = document.createDocumentFragment();
        visibleSpells.forEach(function (sp) {
            frag.appendChild(buildSpellCardElement(sp));
        });
        spellsCardsStack.appendChild(frag);
    }

    function renderAll() {
        applyThemeModeUI();
        renderTopAndGrimoire();
        renderSpellsList();
    }

    // ======================================================================
    // 9. AÇÕES DE JOGO: CONJURAR MAGIA, SLOTS E EXCLUIR
    // ======================================================================
    function castSpell(spell, cardEl) {
        const eff = getSpellEffectiveStats(spell);

        if (vitals.mana.current < eff.custoMana) {
            if (cardEl) {
                cardEl.classList.remove('is-cast-denied');
                void cardEl.offsetWidth;
                cardEl.classList.add('is-cast-denied');
            }
            showToast('Mana insuficiente para conjurar ' + spell.nome.toUpperCase() + '! (' + vitals.mana.current + '/' + eff.custoMana + ' Mana)');
            return;
        }

        if (eff.sacrificioPv > 0 && vitals.health.current <= eff.sacrificioPv) {
            if (cardEl) {
                cardEl.classList.remove('is-cast-denied');
                void cardEl.offsetWidth;
                cardEl.classList.add('is-cast-denied');
            }
            showToast('PV insuficiente para o custo vital! (' + vitals.health.current + ' PV atual / exige ' + eff.sacrificioPv + ' PV)');
            return;
        }

        vitals.mana.current = Math.max(0, vitals.mana.current - eff.custoMana);
        if (eff.sacrificioPv > 0) {
            vitals.health.current = Math.max(0, vitals.health.current - eff.sacrificioPv);
        }

        saveVitalsToSheet();
        renderTopAndGrimoire();

        if (cardEl) {
            cardEl.classList.remove('is-cast-flash');
            void cardEl.offsetWidth;
            cardEl.classList.add('is-cast-flash');
        }

        const sacMsg = eff.sacrificioPv > 0 ? ' e -' + eff.sacrificioPv + ' PV' : '';
        showToast('\u26A1 ' + spell.nome.toUpperCase() + ' conjurada! (-' + eff.custoMana + ' Mana' + sacMsg + ')');
    }

    function toggleSpellGrimoireSlot(spell) {
        if (!spell.noGrimorio) {
            const used = countUsedGrimoireSlots();
            if (used >= state.slotsMax) {
                showToast('Slots do Grimório lotados (' + used + '/' + state.slotsMax + ')! Desmarque outra magia ou aumente o limite.');
                return;
            }
            spell.noGrimorio = true;
            saveMagiasState();
            renderAll();
            showToast('"' + spell.nome + '" inscrita no Grimório (' + countUsedGrimoireSlots() + '/' + state.slotsMax + ').');
        } else {
            spell.noGrimorio = false;
            saveMagiasState();
            renderAll();
            showToast('"' + spell.nome + '" removida dos slots ativos do Grimório.');
        }
    }

    function deleteSpell(spellId) {
        const idx = state.magias.findIndex(function (s) { return s.id === spellId; });
        if (idx === -1) return;
        const removed = state.magias.splice(idx, 1)[0];
        saveMagiasState();
        renderAll();
        showToast('Magia "' + removed.nome + '" removida do grimório.');
    }

    // ======================================================================
    // 10. MODAL DE CRIAR / EDITAR MAGIA (PRÉ-CONFIGURADO PELO MODO ATUAL)
    // ======================================================================
    function syncTierSelectVisibility() {
        if (!fieldSpellLevelMode || !wrapDefaultTier) return;
        if (fieldSpellLevelMode.value === 'unico') {
            wrapDefaultTier.setAttribute('hidden', '');
        } else {
            wrapDefaultTier.removeAttribute('hidden');
        }
    }

    function openAddSpellModal() {
        if (!spellModalBackdrop) return;
        const isArcana = state.modoAtivo === 'arcana';

        fieldSpellId.value = '';
        fieldSpellName.value = '';
        if (fieldSpellVertente) fieldSpellVertente.value = isArcana ? 'arcana' : 'negra';
        fieldSpellSchool.value = isArcana ? 'Magia Arcana' : 'Magia Negra';
        fieldSpellRarity.value = 'Comum';
        fieldSpellLevelMode.value = 'progressivo';
        fieldSpellActiveTier.value = '1';
        fieldSpellAction.value = 'Ação Padrão';
        fieldSpellManaCost.value = '25';
        fieldSpellHpSac.value = '0';
        fieldSpellEffect.value = '';
        fieldSpellDesc.value = '';
        fieldSpellInGrimoire.checked = countUsedGrimoireSlots() < state.slotsMax;

        syncTierSelectVisibility();
        if (spellModalKicker) {
            spellModalKicker.textContent = isArcana ? 'Inscrição no Tomo Arcano' : 'Inscrição de Magia Negra';
        }
        if (spellModalTitle) {
            spellModalTitle.textContent = isArcana ? 'Nova Magia Arcana' : 'Nova Magia Negra';
        }

        spellModalBackdrop.removeAttribute('hidden');
        setTimeout(function () {
            fieldSpellName.focus();
        }, 40);
    }

    function openEditSpellModal(spell) {
        if (!spellModalBackdrop) return;
        const eff = getSpellEffectiveStats(spell);
        const vert = inferSpellVertente(spell);

        fieldSpellId.value = spell.id;
        fieldSpellName.value = spell.nome || '';
        if (fieldSpellVertente) fieldSpellVertente.value = vert;
        fieldSpellSchool.value = spell.escola || (vert === 'arcana' ? 'Magia Arcana' : 'Magia Negra');
        fieldSpellRarity.value = spell.raridade || 'Comum';
        fieldSpellLevelMode.value = spell.modoNivel === 'unico' ? 'unico' : 'progressivo';
        fieldSpellActiveTier.value = String(spell.nivelAtivo || 1);
        fieldSpellAction.value = spell.acao || 'Ação Padrão';
        fieldSpellManaCost.value = String(eff.custoMana);
        fieldSpellHpSac.value = String(eff.sacrificioPv);
        fieldSpellEffect.value = eff.efeito || '';
        fieldSpellDesc.value = spell.descricao || '';
        fieldSpellInGrimoire.checked = Boolean(spell.noGrimorio);

        syncTierSelectVisibility();
        if (spellModalKicker) spellModalKicker.textContent = 'Reescrita do Grimório';
        if (spellModalTitle) spellModalTitle.textContent = 'Editar • ' + spell.nome;

        spellModalBackdrop.removeAttribute('hidden');
        setTimeout(function () {
            fieldSpellName.focus();
        }, 40);
    }

    function closeSpellModal() {
        if (spellModalBackdrop) spellModalBackdrop.setAttribute('hidden', '');
    }

    if (fieldSpellLevelMode) {
        fieldSpellLevelMode.addEventListener('change', syncTierSelectVisibility);
    }

    if (fieldSpellVertente) {
        fieldSpellVertente.addEventListener('change', function () {
            const currentSchool = (fieldSpellSchool.value || '').trim();
            if (fieldSpellVertente.value === 'arcana' && (!currentSchool || currentSchool === 'Magia Negra')) {
                fieldSpellSchool.value = 'Magia Arcana';
            } else if (fieldSpellVertente.value === 'negra' && (!currentSchool || currentSchool === 'Magia Arcana')) {
                fieldSpellSchool.value = 'Magia Negra';
            }
        });
    }

    if (fieldSpellActiveTier) {
        fieldSpellActiveTier.addEventListener('change', function () {
            const editingId = (fieldSpellId.value || '').trim();
            if (!editingId) return;
            const existing = state.magias.find(function (s) { return s.id === editingId; });
            if (!existing || existing.modoNivel !== 'progressivo') return;

            const tempClone = Object.assign({}, existing, { nivelAtivo: Number(fieldSpellActiveTier.value) || 1 });
            const eff = getSpellEffectiveStats(tempClone);
            fieldSpellManaCost.value = String(eff.custoMana);
            fieldSpellHpSac.value = String(eff.sacrificioPv);
            fieldSpellEffect.value = eff.efeito;
        });
    }

    if (btnOpenAddSpell) btnOpenAddSpell.addEventListener('click', openAddSpellModal);
    if (btnCloseSpellModal) btnCloseSpellModal.addEventListener('click', closeSpellModal);
    if (btnCancelSpellModal) btnCancelSpellModal.addEventListener('click', closeSpellModal);

    if (spellModalBackdrop) {
        spellModalBackdrop.addEventListener('pointerdown', function (e) {
            if (e.target === spellModalBackdrop) closeSpellModal();
        });
    }

    if (spellForm) {
        spellForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const nome = (fieldSpellName.value || '').trim();
            if (!nome) {
                fieldSpellName.focus();
                return;
            }

            const chosenVertente = (fieldSpellVertente && fieldSpellVertente.value === 'negra') ? 'negra' : 'arcana';
            const defaultSchool = chosenVertente === 'arcana' ? 'Magia Arcana' : 'Magia Negra';
            const modoNivel = fieldSpellLevelMode.value === 'unico' ? 'unico' : 'progressivo';
            const tierSel = modoNivel === 'progressivo' ? (parseInt(fieldSpellActiveTier.value, 10) || 1) : 1;
            const manaCost = Math.max(0, parseInt(fieldSpellManaCost.value, 10) || 0);
            const sacPv = Math.max(0, parseInt(fieldSpellHpSac.value, 10) || 0);
            const efeito = (fieldSpellEffect.value || '').trim();
            const descricao = (fieldSpellDesc.value || '').trim();

            let wantsGrimoire = Boolean(fieldSpellInGrimoire.checked);
            const editingId = (fieldSpellId.value || '').trim();
            const existingIdx = editingId ? state.magias.findIndex(function (s) { return s.id === editingId; }) : -1;
            const alreadyInGrimoire = existingIdx !== -1 && Boolean(state.magias[existingIdx].noGrimorio);

            if (wantsGrimoire && !alreadyInGrimoire && countUsedGrimoireSlots() >= state.slotsMax) {
                wantsGrimoire = false;
                showToast('Magia salva fora dos slots ativos (limite ' + state.slotsMax + '/' + state.slotsMax + ' atingido).');
            }

            if (existingIdx !== -1) {
                const target = state.magias[existingIdx];
                target.vertente = chosenVertente;
                target.nome = nome.toUpperCase();
                target.escola = (fieldSpellSchool.value || '').trim() || defaultSchool;
                target.raridade = fieldSpellRarity.value || 'Comum';
                target.modoNivel = modoNivel;
                target.nivelAtivo = tierSel;
                target.acao = (fieldSpellAction.value || '').trim() || 'Ação Padrão';
                target.descricao = descricao;
                target.noGrimorio = wantsGrimoire;

                if (modoNivel === 'progressivo') {
                    if (!target.tiers || typeof target.tiers !== 'object') {
                        target.tiers = {
                            1: getSpellEffectiveStats(Object.assign({}, target, { nivelAtivo: 1 })),
                            2: getSpellEffectiveStats(Object.assign({}, target, { nivelAtivo: 2 })),
                            3: getSpellEffectiveStats(Object.assign({}, target, { nivelAtivo: 3 }))
                        };
                    }
                    target.tiers[tierSel] = {
                        custoMana: manaCost,
                        sacrificioPv: sacPv,
                        efeito: efeito
                    };
                    if (tierSel === 1) {
                        target.custoMana = manaCost;
                        target.sacrificioPv = sacPv;
                        target.efeito = efeito;
                    }
                } else {
                    target.custoMana = manaCost;
                    target.sacrificioPv = sacPv;
                    target.efeito = efeito;
                    target.tiers = null;
                }

                state.modoAtivo = chosenVertente;
                saveMagiasState();
                closeSpellModal();
                renderAll();
                showToast('Magia "' + target.nome + '" atualizada!');
            } else {
                let tiersObj = null;
                if (modoNivel === 'progressivo') {
                    const baseAt1 = Math.max(0, manaCost - ((tierSel - 1) * 15));
                    tiersObj = {
                        1: { custoMana: baseAt1, sacrificioPv: sacPv, efeito: efeito },
                        2: { custoMana: baseAt1 + 15, sacrificioPv: sacPv > 0 ? sacPv + 2 : 0, efeito: efeito },
                        3: { custoMana: baseAt1 + 30, sacrificioPv: sacPv > 0 ? sacPv + 4 : 0, efeito: efeito }
                    };
                    tiersObj[tierSel] = { custoMana: manaCost, sacrificioPv: sacPv, efeito: efeito };
                }

                const newSpell = {
                    id: 'sp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
                    vertente: chosenVertente,
                    nome: nome.toUpperCase(),
                    escola: (fieldSpellSchool.value || '').trim() || defaultSchool,
                    raridade: fieldSpellRarity.value || 'Comum',
                    modoNivel: modoNivel,
                    nivelAtivo: tierSel,
                    acao: (fieldSpellAction.value || '').trim() || 'Ação Padrão',
                    custoMana: manaCost,
                    sacrificioPv: sacPv,
                    efeito: efeito,
                    descricao: descricao,
                    noGrimorio: wantsGrimoire,
                    tiers: tiersObj
                };

                state.magias.push(newSpell);
                state.modoAtivo = chosenVertente;
                saveMagiasState();
                closeSpellModal();
                renderAll();
                showToast('Magia "' + newSpell.nome + '" inscrita!');
            }
        });
    }

    // ======================================================================
    // 11. CICLO DE DESCANSO & RECUPERAÇÃO DE MANA (PERGAMINHOS / VELAS)
    // ======================================================================
    function toggleCandlePopover(forceState) {
        if (!candlePopover || !btnCandleCycle) return;
        if (state.modoAtivo === 'arcana') {
            candlePopover.setAttribute('hidden', '');
            btnCandleCycle.setAttribute('aria-expanded', 'false');
            return;
        }
        const willOpen = typeof forceState === 'boolean' ? forceState : candlePopover.hasAttribute('hidden');
        if (willOpen) {
            candlePopover.removeAttribute('hidden');
            btnCandleCycle.setAttribute('aria-expanded', 'true');
        } else {
            candlePopover.setAttribute('hidden', '');
            btnCandleCycle.setAttribute('aria-expanded', 'false');
        }
    }

    if (btnCandleCycle) {
        btnCandleCycle.addEventListener('click', function (e) {
            e.stopPropagation();
            toggleCandlePopover();
        });
    }

    if (btnCloseCandlePop) {
        btnCloseCandlePop.addEventListener('click', function () {
            toggleCandlePopover(false);
        });
    }

    candleActionBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const mode = btn.getAttribute('data-rest');
            const isArcana = state.modoAtivo === 'arcana';

            if (mode === 'meditar') {
                const gain = 15;
                vitals.mana.current = Math.min(vitals.mana.max, vitals.mana.current + gain);
                showToast((isArcana ? 'Ciclo Arcano' : 'Ciclo de Velas') + ': Meditação concluiu (+15 Mana \u2192 ' + vitals.mana.current + '/' + vitals.mana.max + ').');
            } else if (mode === 'curto') {
                const gainHalf = Math.max(1, Math.round(vitals.mana.max * 0.5));
                vitals.mana.current = Math.min(vitals.mana.max, vitals.mana.current + gainHalf);
                showToast('Descanso Curto concluído (+' + gainHalf + ' Mana \u2192 ' + vitals.mana.current + '/' + vitals.mana.max + ').');
            } else {
                vitals.mana.current = vitals.mana.max;
                vitals.health.current = vitals.health.max;
                showToast(isArcana
                    ? 'Ciclo Arcano completo: Mana (' + vitals.mana.max + ') e PV (' + vitals.health.max + ') 100% restaurados!'
                    : 'As 5 Velas arderam: Mana (' + vitals.mana.max + ') e PV (' + vitals.health.max + ') 100% restaurados!');
            }

            saveVitalsToSheet();
            renderTopAndGrimoire();
            toggleCandlePopover(false);
        });
    });

    // ======================================================================
    // 12. MODAL DE FOCO ARCANO / SACRIFÍCIO DE SANGUE • CONDIÇÕES & MANA
    // ======================================================================
    function syncBloodModalFields() {
        if (syncHpCurrent) syncHpCurrent.value = String(vitals.health.current);
        if (syncHpMax) syncHpMax.value = String(vitals.health.max);
        if (syncManaCurrent) syncManaCurrent.value = String(vitals.mana.current);
        if (syncManaMax) syncManaMax.value = String(vitals.mana.max);
        if (condNotesInput) condNotesInput.value = state.condicoesNotas || '';

        condChips.forEach(function (chip) {
            const name = chip.getAttribute('data-cond');
            chip.classList.toggle('is-active', state.condicoesAtivas.indexOf(name) !== -1);
        });
    }

    function openBloodModal() {
        if (!bloodModalBackdrop) return;
        vitals = loadVitalsFromSheet();
        renderTopAndGrimoire();
        syncBloodModalFields();
        bloodModalBackdrop.removeAttribute('hidden');
    }

    function applyManualVitalInputs() {
        if (!syncHpCurrent || !syncHpMax || !syncManaCurrent || !syncManaMax) return;
        const hMax = Math.max(1, parseInt(syncHpMax.value, 10) || vitals.health.max);
        const hCur = Math.max(0, Math.min(hMax, parseInt(syncHpCurrent.value, 10) || 0));
        const mMax = Math.max(1, parseInt(syncManaMax.value, 10) || vitals.mana.max);
        const mCur = Math.max(0, Math.min(mMax, parseInt(syncManaCurrent.value, 10) || 0));

        vitals.health.max = hMax;
        vitals.health.current = hCur;
        vitals.mana.max = mMax;
        vitals.mana.current = mCur;
        saveVitalsToSheet();
        renderTopAndGrimoire();
    }

    function closeBloodModal() {
        applyManualVitalInputs();
        if (condNotesInput) {
            state.condicoesNotas = condNotesInput.value;
            saveMagiasState();
        }
        if (bloodModalBackdrop) bloodModalBackdrop.setAttribute('hidden', '');
    }

    if (btnOpenBloodModal) btnOpenBloodModal.addEventListener('click', openBloodModal);
    if (btnTopManaEdit) btnTopManaEdit.addEventListener('click', openBloodModal);
    if (btnCloseBloodModal) btnCloseBloodModal.addEventListener('click', closeBloodModal);
    if (btnSaveBloodModal) {
        btnSaveBloodModal.addEventListener('click', function () {
            closeBloodModal();
            showToast('Status vitais e condições sincronizados com a Ficha!');
        });
    }

    if (bloodModalBackdrop) {
        bloodModalBackdrop.addEventListener('pointerdown', function (e) {
            if (e.target === bloodModalBackdrop) closeBloodModal();
        });
    }

    [syncHpCurrent, syncHpMax, syncManaCurrent, syncManaMax].forEach(function (inp) {
        if (inp) {
            inp.addEventListener('change', function () {
                applyManualVitalInputs();
                syncBloodModalFields();
            });
        }
    });

    if (btnExecuteSacrifice) {
        btnExecuteSacrifice.addEventListener('click', function () {
            applyManualVitalInputs();
            const hpCost = Math.max(1, parseInt(sacHpCostInput.value, 10) || 5);
            const manaGain = Math.max(1, parseInt(sacManaGainInput.value, 10) || 10);

            if (vitals.health.current <= hpCost) {
                showToast('PV insuficiente! É preciso manter ao menos 1 PV após a conversão.');
                return;
            }

            vitals.health.current -= hpCost;
            vitals.mana.current = Math.min(vitals.mana.max, vitals.mana.current + manaGain);
            saveVitalsToSheet();
            syncBloodModalFields();
            renderTopAndGrimoire();
            showToast((state.modoAtivo === 'arcana' ? 'Canalização concluída: -' : 'Sacrifício realizado: -') + hpCost + ' PV \u2192 +' + manaGain + ' Mana!');
        });
    }

    condChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            const name = chip.getAttribute('data-cond');
            if (!name) return;
            const idx = state.condicoesAtivas.indexOf(name);
            if (idx === -1) {
                state.condicoesAtivas.push(name);
            } else {
                state.condicoesAtivas.splice(idx, 1);
            }
            chip.classList.toggle('is-active', idx === -1);
            saveMagiasState();
            renderTopAndGrimoire();
        });
    });

    if (condNotesInput) {
        condNotesInput.addEventListener('input', function () {
            state.condicoesNotas = condNotesInput.value;
            saveMagiasState();
        });
    }

    // ======================================================================
    // 13. CAMPOS INLINE EDITÁVEIS (DT, SLOTS MÁX, FAMILIAR, TÍTULO E ESCOLAS)
    // ======================================================================
    if (topDtInput) {
        topDtInput.addEventListener('input', function () {
            const val = parseInt(topDtInput.value, 10);
            if (!isNaN(val) && val > 0) {
                state.dtMagia = val;
                saveMagiasState();
                if (grimDtMirror) grimDtMirror.textContent = String(val);
            }
        });
        topDtInput.addEventListener('blur', renderTopAndGrimoire);
    }

    if (topSlotsMaxInput) {
        topSlotsMaxInput.addEventListener('input', function () {
            const val = parseInt(topSlotsMaxInput.value, 10);
            if (!isNaN(val) && val > 0) {
                state.slotsMax = Math.min(30, val);
                saveMagiasState();
                if (grimSlotsMaxMirror) grimSlotsMaxMirror.textContent = String(state.slotsMax);
            }
        });
        topSlotsMaxInput.addEventListener('blur', renderTopAndGrimoire);
    }

    if (familiarInput) {
        familiarInput.addEventListener('input', function () {
            state.familiarNome = familiarInput.value;
            saveMagiasState();
        });
    }

    if (grimoireTitleInput) {
        grimoireTitleInput.addEventListener('input', function () {
            if (state.modoAtivo === 'arcana') {
                state.grimorioTituloArcana = grimoireTitleInput.value;
            } else {
                state.grimorioTitulo = grimoireTitleInput.value;
            }
            saveMagiasState();
        });
    }

    if (grimoireSchoolsInput) {
        grimoireSchoolsInput.addEventListener('input', function () {
            if (state.modoAtivo === 'arcana') {
                state.grimorioEscolasArcana = grimoireSchoolsInput.value;
            } else {
                state.grimorioEscolas = grimoireSchoolsInput.value;
            }
            saveMagiasState();
        });
    }

    // ======================================================================
    // 14. NAVEGAÇÃO (MENU SUPERIOR, PÍLULA INFERIOR E EVENTOS GLOBAIS)
    // ======================================================================
    function buildUrlWithParams(page) {
        return page + (window.location.search || '');
    }

    document.querySelectorAll('a[data-keep-query="true"]').forEach(function (link) {
        const baseHref = link.getAttribute('href');
        if (baseHref && window.location.search) {
            link.setAttribute('href', buildUrlWithParams(baseHref));
        }
    });

    if (menuBtn && menuDropdown) {
        menuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const isOpen = !menuDropdown.hasAttribute('hidden');
            if (isOpen) {
                menuDropdown.setAttribute('hidden', '');
                menuBtn.setAttribute('aria-expanded', 'false');
            } else {
                menuDropdown.removeAttribute('hidden');
                menuBtn.setAttribute('aria-expanded', 'true');
            }
        });
    }

    document.addEventListener('click', function (e) {
        if (menuDropdown && !menuDropdown.hasAttribute('hidden')) {
            menuDropdown.setAttribute('hidden', '');
            if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        }
        if (candlePopover && !candlePopover.hasAttribute('hidden')) {
            if (!candlePopover.contains(e.target) && e.target !== btnCandleCycle && !btnCandleCycle.contains(e.target)) {
                toggleCandlePopover(false);
            }
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            if (spellModalBackdrop && !spellModalBackdrop.hasAttribute('hidden')) {
                closeSpellModal();
            } else if (bloodModalBackdrop && !bloodModalBackdrop.hasAttribute('hidden')) {
                closeBloodModal();
            } else if (candlePopover && !candlePopover.hasAttribute('hidden')) {
                toggleCandlePopover(false);
            }
        }
    });

    // Pílula inferior: Ficha | Inventário | Magias | Habilidades
    document.querySelectorAll('.seg-tab[data-view]').forEach(function (tab) {
        tab.addEventListener('click', function () {
            const view = tab.getAttribute('data-view');
            if (view === 'magias') return;

            if (view === 'habilidades') {
                showToast('A aba de Habilidades será habilitada na próxima etapa.');
                return;
            }

            saveMagiasState();
            saveVitalsToSheet();

            const targetMap = {
                ficha: 'ficha.html',
                inventario: 'inventario.html'
            };
            const dest = targetMap[view];
            if (!dest) return;

            const nextUrl = buildUrlWithParams(dest);
            if (typeof window.odrNavigateTo === 'function') {
                window.odrNavigateTo(nextUrl);
            } else {
                window.location.href = nextUrl;
            }
        });
    });

    // Atualiza Mana/PV automaticamente caso alterados na Ficha (bfcache ou outra aba)
    window.addEventListener('pageshow', function () {
        vitals = loadVitalsFromSheet();
        renderTopAndGrimoire();
    });

    window.addEventListener('storage', function (e) {
        if (e.key === SHEET_STORAGE_KEY) {
            vitals = loadVitalsFromSheet();
            renderTopAndGrimoire();
        }
    });

    // Inicialização
    renderAll();
})();
