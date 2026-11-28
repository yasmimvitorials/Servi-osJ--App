# ServiçosJá

Sistema de contratação de serviços com backend Java 17, Spring Boot e MySQL.

## Executar com Docker

Requer Docker com suporte a containers Linux e Docker Compose. Na raiz do projeto:

1. Copie `.env.example` para `.env` e substitua as senhas e a chave JWT (mínimo de 32 caracteres).
2. Execute `docker compose pull`.
3. Execute `docker compose up -d --no-build`.
4. Confira `docker compose ps` e `docker compose logs --tail=80 backend`.
5. Acesse http://localhost:8080/swagger-ui.html.

Imagem do backend: [jlucasgoat/servicoja-backend:1.0](https://hub.docker.com/r/jlucasgoat/servicoja-backend/tags). Banco: imagem oficial `mysql:8.4`.

Para parar, execute `docker compose down`. Os dados permanecem no volume. A opção `-v` apaga o volume do banco.

Veja as [instruções completas, arquitetura dos containers e validações](docker/EXECUTAR.md).

## Testes

Na pasta `backend`, execute `./mvnw test` (Linux/macOS) ou `.\mvnw.cmd test` (PowerShell), com Java 17 e acesso à internet na primeira execução. A execução local verificada registrou 162 testes sem falhas ou erros.

## Escopo atual

Esta configuração executa backend e MySQL. A aplicação web, seu container, o script SQL de entrega e a documentação completa da arquitetura ainda precisam ser concluídos.
