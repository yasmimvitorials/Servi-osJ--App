# ServiçosJá

Aplicação web de contratação de serviços. Frontend React/TypeScript, painel administrativo HTML/JavaScript, API Java 17/Spring Boot e banco MySQL 8.4. A execução usa Docker Compose.

## Executar

Requer Docker Desktop com containers Linux. Na raiz do projeto, mantenha seu .env existente. Em uma nova cópia, copie .env.example para .env e substitua as senhas e a chave JWT (mínimo de 32 caracteres).

```powershell
docker compose config --quiet
docker compose pull mysql
docker compose build backend frontend
docker compose up -d --no-build --pull never
docker compose ps
```

- Aplicação: http://localhost:3000
- Painel administrativo: http://localhost:3000/admin/
- Swagger: http://localhost:8080/swagger-ui.html

O administrador inicial é opcional. Para criá-lo, configure ADMIN_ENABLED=true, ADMIN_EMAIL, ADMIN_SENHA (pelo menos 8 caracteres) e ADMIN_CPF (11 dígitos) no .env. A senha em texto é somente a entrada de configuração: a API grava BCrypt no banco. Não envie .env ao GitHub. Se o administrador já existir, sua senha não é alterada.

## Documentação da entrega

| Item | Arquivo |
| --- | --- |
| Arquitetura e diagrama de componentes | [docs/ARQUITETURA.md](docs/ARQUITETURA.md) |
| Estrutura das 12 tabelas | [database/01_estrutura.sql](database/01_estrutura.sql) |
| Catálogo inicial | [database/02_dados_iniciais.sql](database/02_dados_iniciais.sql) |
| Modelo lógico e relacionamentos | [database/diagrama/servicoja.png](database/diagrama/servicoja.png) |
| Modelo editável do Workbench | [database/modelo/servicoja.mwb](database/modelo/servicoja.mwb) |
| Execução, preservação dos dados e publicação | [docker/EXECUTAR.md](docker/EXECUTAR.md) |
| Frontend e testes HTTP | [frontend/README.md](frontend/README.md) |
| Painel administrativo | [admin-web/README.md](admin-web/README.md) |

Os scripts são carregados pelo MySQL somente na primeira inicialização de um volume vazio. Em um volume existente, os dados são mantidos. O catálogo pode ser importado manualmente seguindo database/README.md.

## Funcionalidades

Cadastro/login, perfil e endereço, catálogo, pedidos, configuração do prestador, matching e convites, início/conclusão do atendimento, mensagens, uma avaliação por participante por pedido e pagamento simulado. O administrador cria, edita e exclui categorias e serviços respeitando vínculos existentes.

O upload de fotos ainda não foi implementado. O pagamento não realiza cobrança real. A pasta android é apenas uma estrutura inicial; o produto atual é web.

## Imagens

As versões backend:1.1 e frontend:1.0 foram publicadas e usadas na demonstração anterior. Esta revisão usa novas tags para não substituir aquelas imagens:

- Backend: jlucasgoat/servicoja-backend:1.2
- Frontend e painel: jlucasgoat/servicoja-frontend:1.1
- Banco: imagem oficial mysql:8.4

As novas tags ainda precisam ser construídas, testadas nos containers e publicadas. Não se deve presumir que a imagem antiga contém o código atual do GitHub.

## Testes

Na pasta backend, execute `.\mvnw.cmd test` no PowerShell ou `./mvnw test` no Linux, com Java 17. Na pasta frontend, execute `npm ci`, `npm test` e `npm run build`, com Node 22 atualizado. O painel tem testes com `node --test admin-web/app.test.cjs` a partir da raiz. Os Dockerfiles executam os testes durante a compilação.

Consulte [docs/VALIDACAO.md](docs/VALIDACAO.md) para as verificações realizadas e os testes de containers que ainda precisam ser executados nesta revisão.
