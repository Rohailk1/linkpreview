const form = document.getElementById('preview-form');
const urlInput = document.getElementById('url-input');
const submitBtn = document.getElementById('submit-btn');
const result = document.getElementById('result');

const API = '/api/preview?url=';

renderEmpty();

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    if (!url) {
        renderEmpty();
        return;
    }

    const validationError = validateUrl(url);
    if (validationError) {
        renderError(validationError);
        return;
    }

    setLoading(true);
    renderSkeleton();

    try {
        const meta = await fetchMetadata(url);
        renderCard(url, meta);
    } catch (err) {
        renderError(err.message);
    } finally {
        setLoading(false);
    }
});

function validateUrl(value) {
    let parsed;
    try {
        parsed = new URL(value);
    } catch {
        return "That doesn't look like a valid URL. Try something like https://example.com.";
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return `Only http and https URLs work — "${parsed.protocol}" isn't supported.`;
    }

    if (!parsed.hostname || !parsed.hostname.includes('.')) {
        return 'That URL is missing a valid domain (e.g. example.com).';
    }

    return null;
}

async function fetchMetadata(url) {
    let response;
    try {
        response = await fetch(API + encodeURIComponent(url));
    } catch {
        throw new Error("The preview service isn't reachable. If you're running locally, start it with `vercel dev`.");
    }

    let data;
    try {
        data = await response.json();
    } catch {
        throw new Error("The preview service returned a response we couldn't read.");
    }

    if (!response.ok) {
        throw new Error(data?.error || `The preview service returned status ${response.status}.`);
    }

    return data;
}

function renderCard(url, meta) {
    if (!meta.title && !meta.description && !meta.image) {
        const host = safeHostname(url);
        renderError(`${host} doesn't expose any preview metadata (no Open Graph or Twitter Card tags). Login pages, search results, and some apps don't define these.`);
        return;
    }

    const domain = meta.siteName || safeHostname(url);
    const safeUrl = escapeAttr(url);

    result.innerHTML = `
        <article class="card">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer">
                ${meta.image ? `<img class="card-image" src="${escapeAttr(meta.image)}" alt="" onerror="this.style.display='none'">` : ''}
                <div class="card-body">
                    <div class="card-domain">${escapeText(domain)}</div>
                    ${meta.title ? `<h2 class="card-title">${escapeText(meta.title)}</h2>` : ''}
                    ${meta.description ? `<p class="card-description">${escapeText(meta.description)}</p>` : ''}
                </div>
            </a>
        </article>
    `;
}

function renderEmpty() {
    result.innerHTML = `
        <div class="empty">
            <div class="empty-icon" aria-hidden="true">🔗</div>
            <p class="empty-text">Enter a URL above to see its preview.</p>
        </div>
    `;
}

function renderSkeleton() {
    result.innerHTML = `
        <div class="skeleton" aria-busy="true" aria-label="Loading preview">
            <div class="skeleton-image"></div>
            <div class="skeleton-body">
                <div class="skeleton-line short"></div>
                <div class="skeleton-line medium"></div>
                <div class="skeleton-line long"></div>
                <div class="skeleton-line long-2"></div>
            </div>
        </div>
    `;
}

function renderError(message) {
    result.innerHTML = `
        <div class="error" role="alert">
            <div class="error-icon" aria-hidden="true">⚠️</div>
            <div class="error-content">
                <strong>Couldn't load preview</strong>
                <p>${escapeText(message)}</p>
            </div>
        </div>
    `;
}

function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? 'Loading…' : 'Preview';
}

function escapeText(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function escapeAttr(str) {
    return escapeText(str).replace(/"/g, '&quot;');
}

function safeHostname(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return 'That page';
    }
}
