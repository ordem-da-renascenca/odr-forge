// ==========================================================================
// ODR FORGE — TRANSIÇÃO SIMPLES ENTRE PÁGINAS (transicao.js)
// Fade ultra simples e rápido de opacidade (160ms saída / 185ms entrada),
// preservando exceções de links, botão Voltar (bfcache) e acessibilidade.
// ==========================================================================

(function initOdrSimpleFadeTransition() {
    'use strict';

    const FADE_OUT_MS = 160;
    const FADE_IN_MS = 185;

    const root = document.documentElement;

    function prefersReducedMotion() {
        return Boolean(
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }

    // Inicia invisível apenas quando animação está permitida (evita flash na entrada)
    if (root && !prefersReducedMotion()) {
        root.classList.add('odr-fade-init');
    }

    let isNavigating = false;
    let navTimer = null;
    let enterTimer = null;

    function clearTimers() {
        if (navTimer) {
            clearTimeout(navTimer);
            navTimer = null;
        }
        if (enterTimer) {
            clearTimeout(enterTimer);
            enterTimer = null;
        }
    }

    function resetFadeClasses() {
        if (!root) return;
        root.classList.remove('odr-fade-init', 'odr-fade-in', 'odr-fade-out');
    }

    function revealCurrentPage() {
        isNavigating = false;
        clearTimers();

        // Remove qualquer overlay legado caso exista
        const legacyOverlay = document.getElementById('odr-transition-overlay');
        if (legacyOverlay) {
            legacyOverlay.remove();
        }

        if (!root || prefersReducedMotion()) {
            resetFadeClasses();
            return;
        }

        root.classList.remove('odr-fade-out');

        if (document.body) {
            // Garante que o estado inicial opacity: 0 foi registrado antes do fade-in
            void document.body.offsetHeight;
        }

        root.classList.add('odr-fade-in');
        root.classList.remove('odr-fade-init');

        enterTimer = setTimeout(function () {
            enterTimer = null;
            if (!isNavigating) {
                resetFadeClasses();
            }
        }, FADE_IN_MS + 20);
    }

    function isInternalDestination(rawTarget) {
        if (!rawTarget || typeof rawTarget !== 'string') return null;
        const trimmed = rawTarget.trim();
        if (
            !trimmed ||
            trimmed.charAt(0) === '#' ||
            /^javascript:/i.test(trimmed) ||
            /^mailto:/i.test(trimmed) ||
            /^tel:/i.test(trimmed) ||
            /^blob:/i.test(trimmed) ||
            /^data:/i.test(trimmed)
        ) {
            return null;
        }

        let parsed;
        try {
            parsed = new URL(trimmed, window.location.href);
        } catch (err) {
            return null;
        }

        // Suporta execução local via file:// e servidores HTTP/HTTPS
        const sameScope = window.location.protocol === 'file:'
            ? parsed.protocol === 'file:'
            : parsed.origin === window.location.origin;

        if (!sameScope) return null;

        // Ignora âncoras ou ações na própria página atual
        const sameDocument =
            parsed.pathname === window.location.pathname &&
            parsed.search === window.location.search;

        if (sameDocument) return null;

        return parsed.href;
    }

    function navigateWithTransition(targetUrl) {
        if (!targetUrl) return;

        const validHref = isInternalDestination(targetUrl);
        if (!validHref) {
            try {
                const candidate = new URL(targetUrl, window.location.href);
                if (candidate.href === window.location.href) return;
            } catch (err) {
                // Continua fallback nativo
            }
            window.location.href = targetUrl;
            return;
        }

        if (prefersReducedMotion() || !root) {
            window.location.href = validHref;
            return;
        }

        if (isNavigating) return;
        isNavigating = true;
        clearTimers();

        root.classList.remove('odr-fade-init', 'odr-fade-in');
        root.classList.add('odr-fade-out');

        navTimer = setTimeout(function () {
            navTimer = null;
            window.location.href = validHref;
        }, FADE_OUT_MS);
    }

    // API global usada pelos botões de navegação (ex: Ficha | Inventário | Magias)
    window.odrNavigateTo = navigateWithTransition;

    // 1. Entrada ao carregar o DOM + Failsafe rápido para nunca travar invisível
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', revealCurrentPage, { once: true });
    } else {
        revealCurrentPage();
    }

    setTimeout(function () {
        if (!isNavigating) {
            resetFadeClasses();
        }
    }, 450);

    // 2. Botão "Voltar" / "Avançar" do navegador (bfcache): restaura visibilidade imediata
    window.addEventListener('pageshow', function () {
        isNavigating = false;
        clearTimers();
        resetFadeClasses();
    });

    // 3. Interceptação de elementos com onclick inline de redirecionamento
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!e.target || typeof e.target.closest !== 'function') return;

        const inlineNavEl = e.target.closest('[onclick*="window.location.href"]');
        if (!inlineNavEl || inlineNavEl.hasAttribute('data-no-transition')) return;

        const onclickCode = inlineNavEl.getAttribute('onclick') || '';
        const match = onclickCode.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
        if (!match || !match[1]) return;

        const resolved = isInternalDestination(match[1]);
        if (!resolved) return;

        e.preventDefault();
        e.stopImmediatePropagation();
        navigateWithTransition(resolved);
    }, true);

    // 4. Interceptação de links <a> internos (respeitando todas as exceções)
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!e.target || typeof e.target.closest !== 'function') return;

        const link = e.target.closest('a[href]');
        if (!link || link.hasAttribute('data-no-transition')) return;

        const targetAttr = (link.getAttribute('target') || '').trim();
        if (targetAttr && targetAttr.toLowerCase() !== '_self') return;
        if (link.hasAttribute('download')) return;

        const rawHref = link.getAttribute('href');
        if (!rawHref || rawHref.trim().charAt(0) === '#') return;

        const validHref = isInternalDestination(rawHref);
        if (!validHref) return;

        e.preventDefault();
        navigateWithTransition(validHref);
    });

    // 5. Interceptação de formulários GET internos (ex: Login -> Menu Principal)
    document.addEventListener('submit', function (e) {
        if (e.defaultPrevented) return;
        const form = e.target;
        if (!form || form.tagName !== 'FORM' || form.hasAttribute('data-no-transition')) return;

        const method = (form.getAttribute('method') || 'get').toLowerCase();
        if (method !== 'get') return;

        const targetAttr = (form.getAttribute('target') || '').trim();
        if (targetAttr && targetAttr.toLowerCase() !== '_self') return;

        const actionAttr = form.getAttribute('action');
        if (!actionAttr) return;

        if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
            return;
        }

        const validHref = isInternalDestination(actionAttr);
        if (!validHref) return;

        e.preventDefault();
        navigateWithTransition(validHref);
    });
})();
