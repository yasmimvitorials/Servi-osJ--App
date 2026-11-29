# ServiçosJá

Sistema de contratação de serviços com frontend React/TypeScript, backend Java 17/Spring Boot e MySQL. A interface foi adaptada do projeto Lovable auraservicoja e conectada à API Java.

## Executar

Requer Docker com containers Linux e Docker Compose. Mantenha o .env existente; em uma nova cópia, copie .env.example para .env e substitua as senhas e a chave JWT (mínimo de 32 caracteres).

```powershell
docker compose config --quiet
docker compose pull mysql
docker compose build backend frontend
docker compose up -d --no-build --pull never
```

Abra http://localhost:3000 depois de o backend iniciar. Swagger: http://localhost:8080/swagger-ui.html.

Veja as [instruções completas e roteiro de teste](docker/EXECUTAR.md) e a [documentação do frontend](frontend/README.md).

## Estrutura e arquitetura

| Pasta | Papel |
| --- | --- |
| frontend | Interface React/Vite e proxy Nginx |
| backend | API Spring Boot, serviços e repositórios JPA |
| database | Espaço para o script SQL da entrega |
| docker | Instruções de execução |
| android e admin-web | Estruturas anteriores, fora do fluxo web integrado |

O navegador acessa localhost:3000. Nginx encaminha /api ao backend, que consulta o MySQL na rede interna. A API mantém as camadas controller, service, repository, model, DTO e security. O volume mysql_data preserva o banco.

## Funcionalidades conectadas

Cadastro/login, perfil/endereço, catálogo, pedidos, configurações do prestador, convites, início/conclusão do serviço, mensagens, avaliações e pagamento simulado. Não há cobrança real. A carga inicial de catálogo pode ser desativada com CATALOGO_DEMO_ENABLED no Compose.

## Imagens

- [Backend no Docker Hub](https://hub.docker.com/r/jlucasgoat/servicoja-backend): 1.0 foi publicada e testada anteriormente. A nova 1.1 precisa ser construída, validada e publicada.
- Frontend: jlucasgoat/servicoja-frontend:1.0, pendente de build completo e publicação.
- Banco: imagem oficial mysql:8.4.

## Testes e pendências

Na pasta backend, execute `.\mvnw.cmd test` (PowerShell) ou `./mvnw test` (Linux/macOS), com Java 17. No frontend, com Node 22 atualizado, execute `npm install`, `npm test` e `npm run build`. Os Dockerfiles também executam testes.

Nesta integração, 166 testes JUnit e 16 testes HTTP passaram. O usuário confirmou o build anterior e o fluxo principal pelo navegador. A última correção visual de pagamento precisa ser reconstruída e conferida; as imagens novas ainda precisam ser publicadas. Consulte os limites em docker/EXECUTAR.md. O script SQL acadêmico e um diagrama formal de arquitetura continuam pendentes.
