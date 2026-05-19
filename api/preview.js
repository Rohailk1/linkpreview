const { parse } = require('node-html-parser');

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 2 * 1024 * 1024;

module.exports = async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed.' });
    }

    const raw = Array.isArray(req.query.url) ? req.query.url[0] : req.query.url;
    if (!raw) {
        return res.status(400).json({ error: 'Missing "url" query parameter.' });
    }

    let target;
    try {
        target = new URL(raw);
    } catch {
        return res.status(400).json({ error: 'Invalid URL.' });
    }

    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
        return res.status(400).json({ error: 'Only http and https URLs are supported.' });
    }

    try {
        const html = await fetchHtml(target);
        return res.status(200).json(extractMeta(html, target));
    } catch (err) {
        return res.status(502).json({ error: err.message });
    }
};

async function fetchHtml(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    let response;
    try {
        response = await fetch(url, {
            redirect: 'follow',
            signal: controller.signal,
            headers: {
                'User-Agent': 'LinkPreview/1.0',
                'Accept': 'text/html,application/xhtml+xml',
            },
        });
    } catch (err) {
        clearTimeout(timer);
        if (err.name === 'AbortError') {
            throw new Error(`${url.hostname} took too long to respond (over ${TIMEOUT_MS / 1000}s).`);
        }
        const code = err.cause?.code;
        if (code === 'ENOTFOUND') {
            throw new Error(`Couldn't find ${url.hostname}. Is the domain spelled correctly?`);
        }
        if (code === 'ECONNREFUSED') {
            throw new Error(`${url.hostname} refused the connection.`);
        }
        if (code === 'ECONNRESET' || code === 'EPIPE') {
            throw new Error(`The connection to ${url.hostname} was interrupted.`);
        }
        throw new Error(`Couldn't reach ${url.hostname}. The site may be down.`);
    }

    if (!response.ok) {
        clearTimeout(timer);
        const status = response.status;
        if (status === 404) {
            throw new Error(`That page returned 404 — it doesn't exist on ${url.hostname}.`);
        }
        if (status === 403 || status === 401) {
            throw new Error(`${url.hostname} blocked the request (status ${status}). The page may require login.`);
        }
        if (status >= 500) {
            throw new Error(`${url.hostname} is having problems (status ${status}). Try again later.`);
        }
        throw new Error(`${url.hostname} returned status ${status}.`);
    }

    try {
        const reader = response.body.getReader();
        const chunks = [];
        let total = 0;

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            total += value.length;
            if (total > MAX_BYTES) {
                controller.abort();
                throw new Error('That page is over 2 MB — too large to preview.');
            }
            chunks.push(value);
        }

        return Buffer.concat(chunks).toString('utf-8');
    } catch (err) {
        if (err.name === 'AbortError') {
            throw new Error(`${url.hostname} took too long to send its response.`);
        }
        throw err;
    } finally {
        clearTimeout(timer);
    }
}

function extractMeta(html, baseUrl) {
    const root = parse(html);
    const get = (selector) =>
        root.querySelector(selector)?.getAttribute('content')?.trim() || '';

    let image =
        get('meta[property="og:image"]') ||
        get('meta[name="twitter:image"]') ||
        '';

    if (image) {
        try {
            image = new URL(image, baseUrl).href;
        } catch {
            // leave as-is
        }
    }

    return {
        url: baseUrl.href,
        title:
            get('meta[property="og:title"]') ||
            get('meta[name="twitter:title"]') ||
            root.querySelector('title')?.text?.trim() ||
            '',
        description:
            get('meta[property="og:description"]') ||
            get('meta[name="twitter:description"]') ||
            get('meta[name="description"]') ||
            '',
        image,
        siteName: get('meta[property="og:site_name"]'),
    };
}
