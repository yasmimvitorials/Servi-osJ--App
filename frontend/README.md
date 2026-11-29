# Frontend ServiçoJá

Interface adaptada de jlucasgoat/auraservicoja (Lovable), commit 39e0ff7d3e85704850c6eeb4d22594644d190e0c. Preserva imagens, cores, cartões e layout móvel. A cópia integrada usa React/TypeScript/Vite como aplicação cliente, servida por Nginx. O projeto original no Lovable não foi alterado. Alterações feitas nele futuramente não são copiadas automaticamente para esta pasta.

## Integração com a API

As telas chamam /api. No Docker, Nginx remove esse prefixo e encaminha para backend:8080. Durante o desenvolvimento, o proxy Vite encaminha para localhost:8080. Esse fluxo não requer liberação de CORS.

Cadastro inclui CPF e senha exigidos pela API. Login valida e-mail e senha no backend. O token fica em sessionStorage e acompanha as requisições no cabeçalho Bearer. Sair limpa a sessão. Perfil, endereço, pedidos e mensagens são persistidos pelo backend.

Telas conectadas: cadastro/login; perfil/endereço; catálogo; criar, listar, consultar e cancelar pedidos; configurar serviços/preços/horários/raio; convites; iniciar/concluir serviço; mensagens; avaliações; pagamento simulado, sem cobrança real. O chat atualiza a cada 10 segundos. Pedidos e convites atualizam pelo botão de atualizar e após as operações.

O upload de fotos não foi implementado: a API recebe URLs, mas não armazena arquivos. Não foi incluído mapa. A localização preenche coordenadas com autorização do navegador ou por preenchimento manual.

## Desenvolvimento

Com Node 22 atualizado e npm, na pasta frontend:

```powershell
npm ci
npm test
npm run build
npm run dev
```

O backend deve estar rodando em localhost:8080. Para executar o sistema com Docker, consulte ../docker/EXECUTAR.md.

## Verificação desta integração

16 testes do cliente HTTP passaram. A sintaxe TypeScript/TSX foi conferida e houve verificação de tipos com declarações locais de React e interfaces auxiliares; ela não substitui o build com as dependências exatas.

O usuário confirmou o build Docker e os fluxos principais na versão anterior. Esta revisão acrescenta o painel no mesmo container e atualiza o proxy; ela precisa de novo build e conferência visual. As novas tags estão documentadas abaixo.

## Revisão final

O painel administrativo agora é servido pelo mesmo Nginx em /admin/. O build Docker deve usar a raiz do repositório como contexto: `docker build -f frontend/Dockerfile -t jlucasgoat/servicoja-frontend:1.1 .`, ou simplesmente `docker compose build frontend`. O Dockerfile usa package-lock.json e também executa os testes do painel.

As imagens backend:1.1 e frontend:1.0 da versão anterior já foram publicadas. As tags desta revisão, backend:1.2 e frontend:1.1, ainda precisam ser construídas, testadas e publicadas. O cliente web mantém 16 testes HTTP; a validação completa está em ../docs/VALIDACAO.md.

A aba Início mantém os atalhos e os três pedidos recentes. A aba Pedidos tem busca, filtros por situação, endereço, participantes, datas e valores. A avaliação consulta o registro salvo e permite uma avaliação por pessoa em cada pedido. O pagamento também consulta o banco antes de oferecer nova simulação. A proteção contra duplicação continua no backend.
