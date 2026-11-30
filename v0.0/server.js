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
