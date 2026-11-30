const { Readable } = require('stream'); // Этот модуль нужен ровно для одной строчки 
// — чтобы «переливать» потоковый ответ (стрим) от нейросети сразу в браузер.

const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = 3000;

// Подсказываем браузеру, какой тип файла мы ему отдаём
const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8'
};

// async перед функцией — 
// это просто «разрешение» использовать внутри неё слово await.
// req: запрос от браузера к твоему серверу.
// res: ответ твоего сервера обратно в браузер.
const server = http.createServer(async (req, res) => {
    // Берём путь из URL (например, "/" или "/style.css")
    const urlPath = new URL(req.url, `http://127.0.0.1:${PORT}`).pathname;
    if (req.method === 'POST' && urlPath === '/api/proxy') {
        await handleProxy(req, res);
        return;
    }
    const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const filePath = path.resolve(__dirname, relativePath);

    // Защита: не даём читать файлы вне папки сервера
    // path.sep (от слова separator — «разделитель») — 
    // это символ слэша между папками в системе:
    if (!filePath.startsWith(__dirname + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Доступ запрещён');
        return;
    }

    try {
        const content = await fs.readFile(filePath);
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(content);
    } catch {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Файл не найден');
    }
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`Server started: http://127.0.0.1:${PORT}`);
});


// Склеивает тело входящего запроса от браузера в объект JSON
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => { data += chunk; });
        req.on('end', () => {
            try {
                resolve(JSON.parse(data || '{}'));
            } catch {
                reject(new Error('Некорректный JSON в запросе к прокси.'));
            }
        });
        req.on('error', reject);
    });
}

// Пересылает запрос от браузера на внешний API (без ограничений CORS)
async function handleProxy(req, res) {
    try {
        const { url, method = 'POST', headers = {}, body } = await readJsonBody(req);

        // Разрешаем пересылать только на обычные http/https адреса
        const targetUrl = new URL(url);
        if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ error: { message: 'Недопустимый протокол URL.' } }));
            return;
        }

        const fetchOptions = { method, headers };
        // По правилам HTTP у GET-запросов (например, когда мы просто запрашиваем список моделей по кнопке ↻) 
        // не бывает тела (body) — если попытаться его туда засунуть, fetch сразу упадёт с ошибкой.
        // Поэтому мы проверяем: «Тело вообще передали (body !== undefined), 
        // И метод не GET, И не HEAD?» — и только тогда добавляем body в запрос.
        if (body !== undefined && method !== 'GET' && method !== 'HEAD') {
            fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
        }

        const upstream = await fetch(targetUrl, fetchOptions);
        const contentType = upstream.headers.get('content-type') || 'application/json; charset=utf-8';

        res.writeHead(upstream.status, { 'Content-Type': contentType });

        if (upstream.body) {
            // Переливаем поток ответа напрямую в браузер (работает и для JSON, и для стриминга)
            const stream = Readable.fromWeb(upstream.body);
            stream.on('error', () => res.end());
            stream.pipe(res);
        } else {
            res.end();
        }
    } catch (err) {
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: { message: `Ошибка локального прокси: ${err.message}` } }));
    }
}
