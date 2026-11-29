# Executar ServiçosJá completo

Abra o Docker Desktop e aguarde o motor iniciar. No PowerShell, entre na raiz do projeto (pasta do compose.yaml).

## Configuração

Mantenha o .env existente. Somente em uma nova cópia, execute:

```powershell
Copy-Item .env.example .env
```

Substitua as três configurações. JWT_SECRET deve ter ao menos 32 caracteres. Não envie .env ao GitHub. Não altere as senhas de um volume já inicializado: mudar .env não troca a senha gravada no MySQL.

## Construir e executar esta integração

```powershell
docker compose config --quiet
docker compose pull mysql
docker compose build backend frontend
docker compose up -d --no-build --pull never
docker compose ps
docker compose logs --tail=80 backend frontend
```

O backend executa os testes Maven durante o build. O frontend executa os testes HTTP, a verificação TypeScript e a compilação Vite. A primeira execução baixa dependências. Se algum build falhar, pare e confira a mensagem.

Depois que o backend iniciar, abra:

- Aplicação: http://localhost:3000
- Swagger: http://localhost:8080/swagger-ui.html

As tags desta versão são jlucasgoat/servicoja-backend:1.1 e jlucasgoat/servicoja-frontend:1.0. Elas ainda precisam ser construídas, validadas e publicadas. A imagem backend:1.0 já publicada não tem a nova rota do catálogo.

## Roteiro de teste

1. Entre com o cliente criado anteriormente ou crie uma conta de teste.
2. No perfil, cadastre endereço e coordenadas do local de teste.
3. Em outro navegador ou janela privada, crie um prestador e configure endereço próximo, serviço, preço mínimo, raio e horários.
4. Como cliente, crie um pedido desse mesmo serviço. O valor deve cobrir o preço mínimo do prestador e o custo de deslocamento.
5. Como prestador, atualize os convites, aceite e abra o pedido.
6. Envie mensagens dos dois lados; inicie e conclua o serviço pelo prestador.
7. Como cliente, confira o status, avalie e, se desejar, registre o pagamento simulado, sem cobrança real.
8. Recrie os containers sem apagar o volume e confirme a persistência.

Configure o prestador ANTES de criar o pedido: não há convites retroativos. A sessão é separada por aba. O catálogo inicial opcional não cria usuários e não apaga registros; ele é ativado por CATALOGO_DEMO_ENABLED=true no Compose. Pode ser desativado com "false". Não substitui o script SQL da entrega.

## Publicar depois de validar

```powershell
docker login
docker push jlucasgoat/servicoja-backend:1.1
docker push jlucasgoat/servicoja-frontend:1.0
```

Depois de publicar as duas imagens, outra pessoa pode executar:

```powershell
docker compose pull
docker compose up -d --no-build
```

## Componentes

| Serviço | Acesso | Responsabilidade |
| --- | --- | --- |
| frontend | localhost:3000 | Nginx entrega a interface e encaminha /api para backend:8080 |
| backend | localhost:8080 | API Java, autenticação e regras de negócio |
| mysql | mysql:3306, apenas na rede interna | Banco no volume mysql_data |

O banco passa em SELECT 1 antes de o backend iniciar. O frontend pode iniciar antes de a API ficar pronta; aguarde Started ServicoJaApplication e atualize a página. As senhas e a chave JWT ficam no ambiente do backend, não no código entregue ao navegador. A configuração é de desenvolvimento local, com Hibernate ddl-auto=update.

Para parar preservando os dados:

```powershell
docker compose down
```

Não use down -v a menos que queira apagar o banco. Não é necessário apagar o volume para instalar a integração.

## Evidências e limites

Na etapa anterior, backend 1.0 e MySQL foram executados e cadastro (201), login (200) e persistência foram confirmados pelo usuário.

Nesta integração, 166 testes JUnit passaram com dependências em cache e um lançador local, pois o Maven não resolveu o cache neste ambiente. Os 16 testes HTTP passaram, assim como a validação Compose e a conferência de sintaxe e tipos com declarações locais.

O usuário confirmou o build Vite/Tailwind e a execução dos três containers, além de testar o fluxo principal pelo navegador. Depois das últimas alterações, reconstrua o frontend e confira a consulta do pagamento já registrado. O motor Docker e o download npm estão bloqueados para o ambiente de edição. As novas imagens não foram publicadas. A cópia integrada não sincroniza automaticamente com futuras mudanças do Lovable.
