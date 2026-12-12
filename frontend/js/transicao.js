// ==========================================================================
// ODR FORGE — TRANSIÇÃO MEDIEVAL SUAVE ENTRE PÁGINAS (transicao.js)
// Gerencia entrada/saída suave (360ms–380ms), links, botões JS e bfcache.
// ==========================================================================

(function initOdrPageTransition() {
    'use strict';

    const EXIT_DELAY_MS = 365;

    function prefersReducedMotion() {
        return Boolean(
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        );
    }

    // Ativa cortina pré-DOM imediata no <html> para evitar flash claro na entrada
    if (!prefersReducedMotion()) {
        document.documentElement.classList.add('odr-preload-curtain');
    }

    let overlayEl = null;
    let isNavigating = false;
    let navTimer = null;

    function buildOverlayMarkup() {
        const div = document.createElement('div');
        div.className = 'odr-transition-overlay';
        div.id = 'odr-transition-overlay';
        div.setAttribute('aria-hidden', 'true');
        div.innerHTML =
            '<div class="odr-transition-seal">' +
                '<div class="odr-transition-diamond">' +
                    '<svg class="odr-transition-logo" viewBox="0 0 132 44" aria-hidden="true">' +
                        '<g fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">' +
                            '<path d="M24,6 L38,22 L24,38 L10,22 Z"/>' +
                            '<circle cx="6" cy="35" r="1.4" fill="currentColor" stroke="none"/>' +
                            '<path d="M50,8 L50,36 M48,8 C66,7 74,14 74,22 C74,31 65,37 48,36"/>' +
                            '<path d="M88,8 L88,36 M87,9 C103,7 110,11 110,17 C110,22 101,25 88,24 M97,24 L117,35"/>' +
                        '</g>' +
                    '</svg>' +
                '</div>' +
                '<span class="odr-transition-divider"></span>' +
            '</div>';
        return div;
    }

    function ensureOverlayMounted() {
        if (overlayEl && document.body && document.body.contains(overlayEl)) {
            return overlayEl;
        }
        if (!document.body) return null;
        overlayEl = document.getElementById('odr-transition-overlay') || buildOverlayMarkup();
        if (!overlayEl.parentNode) {
            document.body.appendChild(overlayEl);
        }
        return overlayEl;
    }

    function revealCurrentPage() {
        isNavigating = false;
        if (navTimer) {
            clearTimeout(navTimer);
            navTimer = null;
        }

        if (prefersReducedMotion()) {
            document.documentElement.classList.remove('odr-preload-curtain');
            if (overlayEl) {
                overlayEl.classList.remove('is-closing');
                overlayEl.classList.add('is-hidden');
            }
            return;
        }

        const el = ensureOverlayMounted();
        document.documentElement.classList.remove('odr-preload-curtain');
        if (!el) return;

        el.classList.remove('is-closing');
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                el.classList.add('is-hidden');
            });
        });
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

        // Ignora âncoras na mesma página (mesmo path + mesma query)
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
            // Caso seja a própria página atual sem mudança, evita loop desnecessário
            try {
                const candidate = new URL(targetUrl, window.location.href);
                if (candidate.href === window.location.href) return;
            } catch (err) {
                // Continua fallback padrão
            }
            window.location.href = targetUrl;
            return;
        }

        if (prefersReducedMotion()) {
            window.location.href = validHref;
            return;
        }

        if (isNavigating) return;
        isNavigating = true;

        const el = ensureOverlayMounted();
        if (!el) {
            window.location.href = validHref;
            return;
        }

        el.classList.remove('is-hidden');
        // Força reflow para garantir disparo suave da transição CSS de saída
        void el.offsetWidth;
        el.classList.add('is-closing');

        navTimer = setTimeout(function () {
            window.location.href = validHref;
        }, EXIT_DELAY_MS);
    }

    // API global para botões com navegação programática (ex: Ficha <-> Inventário)
    window.odrNavigateTo = navigateWithTransition;

    // 1. Entrada ao carregar DOM + Failsafe de segurança
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', revealCurrentPage, { once: true });
    } else {
        revealCurrentPage();
    }

    // Garantia extra contra travamento caso algum recurso externo atrase
    setTimeout(function () {
        if (!isNavigating) {
            document.documentElement.classList.remove('odr-preload-curtain');
            if (overlayEl && !overlayEl.classList.contains('is-hidden')) {
                overlayEl.classList.add('is-hidden');
            }
        }
    }, 680);

    // 2. Tratamento obrigatório do botão Voltar / Avançar do navegador (bfcache)
    window.addEventListener('pageshow', function () {
        isNavigating = false;
        if (navTimer) {
            clearTimeout(navTimer);
            navTimer = null;
        }
        document.documentElement.classList.remove('odr-preload-curtain');
        const el = ensureOverlayMounted();
        if (el) {
            el.classList.remove('is-closing');
            el.classList.add('is-hidden');
        }
    });

    // 3. Interceptação de elementos com onclick inline de redirecionamento
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!e.target || typeof e.target.closest !== 'function') return;

        const inlineNavEl = e.target.closest('[onclick*="window.location.href"]');
        if (!inlineNavEl) return;

        const onclickCode = inlineNavEl.getAttribute('onclick') || '';
        const match = onclickCode.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
        if (!match || !match[1]) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        const resolved = isInternalDestination(match[1]);
        if (resolved) {
            navigateWithTransition(resolved);
        }
    }, true);

    // 4. Interceptação de links <a> internos
    document.addEventListener('click', function (e) {
        if (e.defaultPrevented) return;
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (!e.target || typeof e.target.closest !== 'function') return;

        const link = e.target.closest('a[href]');
        if (!link) return;

        const targetAttr = (link.getAttribute('target') || '').trim();
        if (targetAttr && targetAttr.toLowerCase() !== '_self') return;
        if (link.hasAttribute('download')) return;

        const rawHref = link.getAttribute('href');
        const validHref = isInternalDestination(rawHref);
        if (!validHref) return;

        e.preventDefault();
        navigateWithTransition(validHref);
    });

    // 5. Interceptação suave de formulários GET internos (ex: Login -> Menu Principal)
    document.addEventListener('submit', function (e) {
        if (e.defaultPrevented) return;
        const form = e.target;
        if (!form || form.tagName !== 'FORM') return;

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
