-- ServicoJa: dados iniciais do catalogo (categorias e servicos)
-- Execute depois de 01_estrutura.sql (ou depois de a API criar as tabelas).
-- O script pode ser executado mais de uma vez: nao duplica registros.
-- O administrador é criado somente pela API, quando ADMIN_ENABLED=true e as credenciais estão configuradas.

USE servicoja;
SET NAMES utf8mb4;

-- ---------- categorias ----------
INSERT IGNORE INTO categorias (nome) VALUES
  ('Pedreiro e reformas'),
  ('Pintura'),
  ('Elétrica'),
  ('Hidráulica'),
  ('Chaveiro'),
  ('Limpeza e diarista'),
  ('Montagem e instalações');

-- ---------- servicos ----------
-- Pedreiro e reformas
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Alvenaria e pequenos reparos', 'Levantamento de muros, paredes e consertos em geral', c.id FROM categorias c
 WHERE c.nome = 'Pedreiro e reformas'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Alvenaria e pequenos reparos' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Reboco e acabamento', 'Reboco, massa corrida e acabamentos', c.id FROM categorias c
 WHERE c.nome = 'Pedreiro e reformas'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Reboco e acabamento' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Assentamento de piso e azulejo', 'Colocação de pisos, revestimentos e rodapés', c.id FROM categorias c
 WHERE c.nome = 'Pedreiro e reformas'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Assentamento de piso e azulejo' AND s.categoria_id = c.id);

-- Pintura
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Pintura de parede', 'Pintura interna ou externa de paredes e tetos', c.id FROM categorias c
 WHERE c.nome = 'Pintura'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Pintura de parede' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Pintura de portão e grades', 'Pintura e tratamento de superfícies metálicas', c.id FROM categorias c
 WHERE c.nome = 'Pintura'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Pintura de portão e grades' AND s.categoria_id = c.id);

-- Elétrica
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Instalação de tomadas e interruptores', 'Instalação e troca de tomadas e interruptores', c.id FROM categorias c
 WHERE c.nome = 'Elétrica'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Instalação de tomadas e interruptores' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Troca de chuveiro e fiação', 'Troca de chuveiro elétrico, resistência e fiação', c.id FROM categorias c
 WHERE c.nome = 'Elétrica'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Troca de chuveiro e fiação' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Instalação de luminárias e ventiladores', 'Instalação de lustres, luminárias e ventiladores de teto', c.id FROM categorias c
 WHERE c.nome = 'Elétrica'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Instalação de luminárias e ventiladores' AND s.categoria_id = c.id);

-- Hidráulica
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Reparo de vazamentos', 'Conserto de vazamentos em torneiras, canos e descargas', c.id FROM categorias c
 WHERE c.nome = 'Hidráulica'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Reparo de vazamentos' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Desentupimento', 'Desentupimento de pias, ralos e vasos sanitários', c.id FROM categorias c
 WHERE c.nome = 'Hidráulica'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Desentupimento' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Instalação de torneiras e registros', 'Troca e instalação de torneiras, registros e sifões', c.id FROM categorias c
 WHERE c.nome = 'Hidráulica'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Instalação de torneiras e registros' AND s.categoria_id = c.id);

-- Chaveiro
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Abertura de portas', 'Abertura de portas e portões trancados', c.id FROM categorias c
 WHERE c.nome = 'Chaveiro'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Abertura de portas' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Troca de fechaduras e cópia de chaves', 'Troca de fechaduras, miolos e cópia de chaves', c.id FROM categorias c
 WHERE c.nome = 'Chaveiro'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Troca de fechaduras e cópia de chaves' AND s.categoria_id = c.id);

-- Limpeza e diarista
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Limpeza residencial', 'Limpeza completa de casas e apartamentos', c.id FROM categorias c
 WHERE c.nome = 'Limpeza e diarista'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Limpeza residencial' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Limpeza pós-obra', 'Limpeza pesada após reformas e construções', c.id FROM categorias c
 WHERE c.nome = 'Limpeza e diarista'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Limpeza pós-obra' AND s.categoria_id = c.id);

-- Montagem e instalações
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Montagem de móveis', 'Montagem de guarda-roupas, camas, estantes e outros móveis', c.id FROM categorias c
 WHERE c.nome = 'Montagem e instalações'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Montagem de móveis' AND s.categoria_id = c.id);
INSERT INTO servicos (nome, descricao, categoria_id)
SELECT 'Instalação de ar-condicionado', 'Instalação e manutenção de aparelhos de ar-condicionado', c.id FROM categorias c
 WHERE c.nome = 'Montagem e instalações'
   AND NOT EXISTS (SELECT 1 FROM servicos s WHERE s.nome = 'Instalação de ar-condicionado' AND s.categoria_id = c.id);

-- conferencia
SELECT c.nome AS categoria, s.nome AS servico FROM servicos s JOIN categorias c ON c.id = s.categoria_id ORDER BY c.nome, s.nome;
