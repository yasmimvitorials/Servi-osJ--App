const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('estrutura SQL cria e seleciona servicoja sem remover dados', () => {
  const sql = read('database/01_estrutura.sql');
  assert.match(sql, /CREATE DATABASE IF NOT EXISTS servicoja/i);
  assert.match(sql, /USE servicoja;/i);
  assert.doesNotMatch(sql, /\b(DROP|TRUNCATE|DELETE)\s/i);
  assert.doesNotMatch(sql, /INSERT\s+INTO\s+`?usuarios`?/i);
});

test('as 12 tabelas e todas as referências estão presentes', () => {
  const sql = read('database/01_estrutura.sql');
  const tables = new Set([...sql.matchAll(/CREATE TABLE IF NOT EXISTS `([^`]+)`/g)].map(m => m[1]));
  assert.equal(tables.size, 12);
  const modelDir = path.join(root, 'backend/src/main/java/br/com/servicosja/backend/model');
  for (const file of fs.readdirSync(modelDir).filter(name => name.endsWith('.java'))) {
    const model = fs.readFileSync(path.join(modelDir, file), 'utf8');
    const table = model.match(/@Table\(name\s*=\s*"([^"]+)"/);
    if (table) assert.ok(tables.has(table[1]), `Tabela ausente: ${table[1]}`);
  }
  for (const match of sql.matchAll(/REFERENCES `([^`]+)`/g)) assert.ok(tables.has(match[1]));
});

test('seed é apenas catálogo, com proteção contra repetição', () => {
  const sql = read('database/02_dados_iniciais.sql');
  assert.match(sql, /INSERT IGNORE INTO categorias/);
  assert.equal((sql.match(/INSERT INTO servicos/g) ?? []).length, (sql.match(/AND NOT EXISTS/g) ?? []).length);
  assert.doesNotMatch(sql, /INSERT\s+INTO\s+`?usuarios`?/i);
});

test('Compose preserva o projeto e monta os scripts na inicialização', () => {
  const compose = read('compose.yaml');
  assert.match(compose, /^name: servicosja/m);
  assert.match(compose, /mysql_data:\/var\/lib\/mysql/);
  for (const script of ['01_estrutura.sql', '02_dados_iniciais.sql']) assert.ok(compose.includes(`./database/${script}:/docker-entrypoint-initdb.d/${script}:ro`));
  for (const key of ['ADMIN_ENABLED', 'ADMIN_EMAIL', 'ADMIN_SENHA', 'ADMIN_CPF']) assert.ok(compose.includes(key));
});

test('build web inclui painel e usa dependências do lockfile', () => {
  const dockerfile = read('frontend/Dockerfile');
  assert.match(dockerfile, /COPY frontend\/package.json frontend\/package-lock.json/);
  assert.match(dockerfile, /npm ci/);
  assert.match(dockerfile, /COPY admin-web\/index.html admin-web\/app.js admin-web\/style.css/);
  const pkg = JSON.parse(read('frontend/package.json'));
  const lock = JSON.parse(read('frontend/package-lock.json')).packages[''];
  for (const group of ['dependencies', 'devDependencies']) assert.deepEqual(pkg[group], lock[group]);
});

test('proxy atende /admin/ e preserva host e protocolo', () => {
  const nginx = read('frontend/nginx.conf');
  assert.match(nginx, /location \/admin\//);
  assert.match(nginx, /proxy_pass http:\/\/backend:8080\//);
  assert.match(nginx, /proxy_set_header Host \$http_host/);
  assert.match(nginx, /proxy_set_header X-Forwarded-Proto \$original_scheme/);
  assert.match(read('backend/src/main/resources/application.properties'), /server.forward-headers-strategy=framework/);
});

test('links locais principais da documentação apontam para arquivos existentes', () => {
  for (const name of ['README.md', 'database/README.md', 'docker/EXECUTAR.md', 'docs/ARQUITETURA.md']) {
    for (const match of read(name).matchAll(/\]\(([^)]+)\)/g)) {
      const target = match[1];
      if (/^https?:|^#/.test(target)) continue;
      assert.ok(fs.existsSync(path.resolve(root, path.dirname(name), target)), `${name}: ${target}`);
    }
  }
});

test('segredos e artefatos locais são ignorados no contexto Docker', () => {
  const ignored = read('.dockerignore').split(/\r?\n/);
  for (const rule of ['.env', '.env.*', '**/target/', '**/node_modules/']) assert.ok(ignored.includes(rule));
});
