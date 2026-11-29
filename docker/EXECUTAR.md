# Executar e atualizar os containers

## Preservar a instalação atual

Mantenha o .env e o volume mysql_data. O Compose agora fixa o nome do projeto em servicosja, que é o mesmo da instalação anterior feita na pasta ServicosJa. Assim, a revisão continua usando servicosja_mysql_data, mesmo se estiver em outra pasta. Não execute a versão antiga e a revisão ao mesmo tempo. Não use down -v para atualizar.

Se sua instalação anterior usou outro nome com docker compose -p, continue usando o mesmo -p nos comandos. Os dados não são transferidos entre volumes de projetos diferentes.

## Variáveis

Em uma nova cópia, execute `Copy-Item .env.example .env` e preencha as senhas e uma JWT_SECRET com pelo menos 32 caracteres. Se já existe .env, preserve os valores: mudar a variável não troca a senha do MySQL já inicializado.

A criação do administrador é desativada por padrão e não impede a API de iniciar. Para ativar, abra o .env com `notepad .env` e configure:

```dotenv
ADMIN_ENABLED=true
ADMIN_EMAIL=admin@example.com
ADMIN_SENHA=substitua-por-uma-senha-forte
ADMIN_CPF=11144477735
```

O CPF de teste e o e-mail não podem pertencer a um cliente ou prestador. ADMIN_SENHA é uma senha comum com pelo menos 8 caracteres; a API gera o hash BCrypt. O inicializador não altera senhas de administradores existentes. Após a primeira criação, ADMIN_ENABLED pode voltar a false sem excluir a conta.

## Construir esta revisão

Abra o Docker Desktop e, no PowerShell, entre na pasta que contém o compose.yaml revisado:

```powershell
docker compose config --quiet
docker compose pull mysql
docker compose build backend frontend
docker compose up -d --no-build --pull never
docker compose ps
docker compose logs --tail=80 backend frontend mysql
```

Os builds executam os testes. Se algum comando falhar, não avance até conferir o erro. O build web usa o contexto da raiz para incluir frontend e admin-web, com npm ci e package-lock.json.

- Site: http://localhost:3000
- Administração: http://localhost:3000/admin/
- Swagger: http://localhost:8080/swagger-ui.html

O Nginx entrega as duas interfaces e encaminha /api/ para a API Java. Aguarde a mensagem Started ServicoJaApplication antes de testar login.

## Banco novo e banco existente

No primeiro início com volume vazio, o MySQL executa automaticamente 01_estrutura.sql e 02_dados_iniciais.sql. Não são executados novamente quando o volume já existe. Os scripts não contêm DROP TABLE e não criam usuários.

Em um volume já usado, o catálogo não é alterado automaticamente. Para importar as categorias e serviços novos sem apagar pedidos, siga [database/README.md](../database/README.md). A carga CatalogoDemo Java foi removida na versão atual do repositório; a inicialização agora vem do SQL ou do painel.

## Roteiro de validação

1. Entre com um cliente já salvo e confira seus pedidos e mensagens.
2. Configure um prestador e crie um pedido novo de um serviço oferecido por ele. Confira convite, aceite, início e conclusão.
3. Envie uma avaliação, volte à lista e reabra o pedido. A avaliação deve continuar visível e sem novo formulário para a mesma pessoa.
4. Registre o pagamento simulado e reabra o pedido. Deve mostrar o pagamento salvo, sem nova simulação. Não há cobrança real.
5. No /admin/, entre como administrador. Crie uma categoria e um serviço de teste, edite-os e exclua primeiro o serviço e depois a categoria. Não exclua registros usados por pedidos reais.
6. Confira o catálogo pela conta do cliente e do prestador.
7. Execute docker compose down e docker compose up -d --no-build --pull never. Confirme que usuários e pedidos permaneceram salvos.

## Acesso temporário pelo Cloudflare

Com o site rodando:

```powershell
docker run --rm cloudflare/cloudflared:latest tunnel --url http://host.docker.internal:3000
```

O terminal informa uma URL temporária. Deixe computador, Docker e túnel ativos. O painel fica na mesma URL com /admin/. O endereço muda ao criar outro túnel; o acesso termina ao fechar o processo. O proxy preserva o host e o protocolo HTTPS originais, sem liberar CORS para qualquer site.

## Publicar novas imagens depois de testar

As tags anteriores backend:1.1 e frontend:1.0 foram publicadas na etapa anterior. Esta revisão reserva novas tags, que não foram publicadas pelo assistente:

```powershell
docker login
docker push jlucasgoat/servicoja-backend:1.2
docker push jlucasgoat/servicoja-frontend:1.1
```

Após publicar e disponibilizar o código revisado, outra pessoa pode configurar .env e executar:

```powershell
docker compose pull
docker compose up -d --no-build
```

O serviço MySQL usa a imagem oficial mysql:8.4, que não precisa ser republicada pela equipe. Para parar sem apagar os dados, use docker compose down.

## Estado da revisão

As evidências e limites estão em [docs/VALIDACAO.md](../docs/VALIDACAO.md). A validação de configuração não equivale a executar os containers; o painel, a importação SQL e as novas imagens precisam passar pelo roteiro acima no Docker do usuário.
