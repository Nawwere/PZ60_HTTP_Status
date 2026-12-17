'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const PORT = 30560;
const ROOT = path.join(__dirname, 'public');

function json(res, status, data) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (req.method === 'GET' && pathname.startsWith('/api/status/')) {
    const status = Number(pathname.split('/').pop());
    if (status === 200) return json(res, 200, {message:'Сервис доступен',code:200});
    if (status === 400) return json(res, 400, {error:'Некорректный запрос',code:400});
    if (status === 404) return json(res, 404, {error:'Ресурс не найден',code:404});
    if (status === 500) return json(res, 500, {error:'Внутренняя ошибка сервера',code:500});
    if (status === 204) {res.writeHead(204,{'Cache-Control':'no-store'});return res.end();}
    if (status === 302) {res.writeHead(302,{Location:'/api/status/200','Cache-Control':'no-store'});return res.end();}
    return json(res, 404, {error:'Нет такого демонстрационного статуса'});
  }
  if (req.method === 'POST' && pathname === '/api/items') {
    let raw = '';
    req.on('data', chunk => {raw += chunk; if (raw.length > 2048) req.destroy();});
    req.on('end', () => {
      try {
        const body = JSON.parse(raw || '{}');
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        if (name.length < 2) return json(res,400,{error:'Название должно содержать минимум 2 символа'});
        return json(res,201,{id:101,name,message:'Запись создана'});
      } catch {
        return json(res,400,{error:'Некорректный JSON'});
      }
    });
    return;
  }
  if (req.method !== 'GET') return json(res,405,{error:'Метод не поддерживается'});
  const files = {'/':'index.html','/style.css':'style.css','/app.js':'app.js'};
  const file = files[pathname];
  if (!file) return json(res,404,{error:'Маршрут не найден'});
  const mime = file.endsWith('.css')?'text/css; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8';
  res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store'});
  fs.createReadStream(path.join(ROOT,file)).pipe(res);
});
server.listen(PORT,'127.0.0.1',()=>console.log('Откройте http://localhost:'+PORT));
