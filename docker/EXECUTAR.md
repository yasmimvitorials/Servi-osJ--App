# Backend e MySQL com Docker

Abra o Docker Desktop e aguarde o motor iniciar. No PowerShell, entre na raiz do projeto (pasta do compose.yaml).

O arquivo .env local foi preparado. Em outra cópia do projeto, execute o comando abaixo e substitua os três valores no arquivo .env. JWT_SECRET deve ter pelo menos 32 caracteres. Não envie .env para o GitHub.

```powershell
Copy-Item .env.example .env
```

## Executar a imagem publicada

A imagem do backend está em https://hub.docker.com/r/jlucasgoat/servicoja-backend e usa a tag 1.0. O MySQL usa a imagem oficial mysql:8.4. Não é necessário instalar Java ou Maven para executar as imagens.

```powershell
docker compose config --quiet
docker compose pull
docker compose up -d --no-build
docker compose ps
docker compose logs --tail=80 backend
```

Abra http://localhost:8080/swagger-ui.html depois que o backend terminar de iniciar. Se a porta 8080 já estiver ocupada, altere o lado esquerdo de 8080:8080 no Compose e a porta da URL.

## Compilar alterações do código

Se modificar o backend, gere uma nova imagem. Para não substituir a tag publicada 1.0 localmente, use uma tag local durante o desenvolvimento:

```powershell
docker build -t servicoja-backend:local ./backend
```

O Dockerfile usa Java 17 e Maven em uma etapa de compilação que executa os testes. A imagem final contém o JAR e o Java, executando com usuário sem privilégios de administrador. Mudanças no código não alteram automaticamente a imagem 1.0 do Docker Hub. Uma nova publicação deve receber outra versão e ser referenciada no Compose.

Para parar sem apagar os dados:

```powershell
docker compose down
```

O volume mysql_data mantém os dados. Não use down -v a menos que queira apagar o banco. O MySQL não expõe uma porta no computador; o backend acessa o banco pela rede interna do Compose.

## Validação realizada

Os relatórios Maven da execução local registraram 162 testes, sem falhas, erros ou testes ignorados. A configuração Compose passou em docker compose config --quiet.

Na execução feita pelo usuário, o MySQL ficou healthy e o backend iniciou conectado ao banco. Cadastro retornou HTTP 201 e login retornou HTTP 200. O login continuou funcionando após recriar os containers sem apagar o volume. Depois de baixar e iniciar jlucasgoat/servicoja-backend:1.0, o login também retornou HTTP 200. Isso valida a inicialização, autenticação e persistência; os demais fluxos não foram verificados manualmente nesta etapa.

## Componentes

O navegador acessa a API pela porta 8080. O backend se conecta ao endereço mysql:3306 na rede interna do Compose. O serviço de banco precisa passar na verificação SELECT 1 antes da inicialização do backend. As credenciais são fornecidas por variáveis de ambiente. O volume mysql_data armazena os dados.

Esta etapa usa Hibernate ddl-auto=update para desenvolvimento. Frontend, script SQL de entrega e documentação completa da arquitetura continuam pendentes. Quando houver frontend, será necessário incluí-lo no Compose e publicar sua imagem.
