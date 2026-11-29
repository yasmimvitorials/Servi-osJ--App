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
npm install
npm test
npm run build
npm run dev
```

O backend deve estar rodando em localhost:8080. Para executar o sistema com Docker, consulte ../docker/EXECUTAR.md.

## Verificação desta integração

16 testes do cliente HTTP passaram. A sintaxe TypeScript/TSX foi conferida e houve verificação de tipos com declarações locais de React e interfaces auxiliares; ela não substitui o build com as dependências exatas.

O usuário confirmou o build Docker e os fluxos de login, perfil, pedidos, mensagens, conclusão, avaliação e pagamento simulado na versão anterior desta revisão. A última correção de consulta persistente do pagamento precisa de novo build e conferência visual. As imagens novas ainda não foram publicadas.

## Revisão final

A aba Início mantém os atalhos e os três pedidos recentes. A aba Pedidos tem busca, filtros por situação, endereço, participantes, datas e valores. A avaliação consulta o registro salvo e permite uma avaliação por pessoa em cada pedido. O pagamento também consulta o banco antes de oferecer nova simulação. A proteção contra duplicação continua no backend.
