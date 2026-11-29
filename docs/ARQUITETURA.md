# Arquitetura do ServiçosJá

O sistema usa arquitetura cliente-servidor. O backend é uma aplicação única organizada em camadas, com API REST. Frontend, backend e MySQL executam em três containers. O painel administrativo está na imagem do frontend, pois é uma interface estática que usa a mesma API.

## Componentes e implantação

```mermaid
flowchart TB
    Pessoa["Cliente, prestador ou administrador"]
    subgraph Web["Container frontend — porta 3000"]
        React["Aplicação React — /"]
        Painel["Painel administrativo — /admin/"]
        Proxy["Nginx — proxy /api/"]
        React --> Proxy
        Painel --> Proxy
    end
    subgraph Servidor["Container backend — porta 8080"]
        API["API REST e autenticação JWT"]
        Regras["Serviços de negócio"]
        Dados["Repositórios JPA"]
        API --> Regras
        Regras --> Dados
    end
    Banco[("Container MySQL — porta interna 3306")]
    Volume[("Volume persistente mysql_data")]
    Pessoa --> React
    Pessoa --> Painel
    Proxy --> API
    Dados --> Banco
    Banco --- Volume
```

O navegador nunca acessa diretamente o MySQL. O Nginx entrega os arquivos e encaminha /api/ para backend:8080, removendo o prefixo. O painel usa a mesma origem do site e funciona tanto em localhost quanto no link temporário do Cloudflare. Os cabeçalhos encaminhados preservam host, porta e protocolo originais.

## Organização do backend

| Camada | Responsabilidade | Exemplo |
| --- | --- | --- |
| controller | Recebe HTTP e devolve respostas | PedidoController |
| service | Valida regras e coordena transações | PedidoService, MatchingService |
| repository | Consulta e grava no banco com JPA | PedidoRepository |
| model | Mapeia entidades e relacionamentos | Usuario, Pedido, Avaliacao |
| dto | Define dados de entrada e saída | PedidoRequest, PedidoResponse |
| security | Valida tokens e permissões | JwtFilter, SecurityConfig |
| config | Configura API, proxy, CORS e administrador inicial | AdminInicializador |
| integration | Isola integrações substituíveis | PagamentoGatewaySimulado |

Essa separação permite alterar a interface sem reescrever as regras e testar serviços sem iniciar a interface. Não se trata de microserviços: as classes Java fazem parte de uma única API.

## Autenticação e perfis

O cadastro público aceita CLIENTE e PRESTADOR. As senhas são armazenadas como hash BCrypt. O login devolve um JWT e as chamadas protegidas enviam Authorization: Bearer. ADMIN gerencia o catálogo; PRESTADOR configura seu atendimento e responde a convites; CLIENTE cria pedidos. As regras de participação também são verificadas nos serviços.

A criação do primeiro administrador é opcional e depende de ADMIN_ENABLED=true e de credenciais no ambiente. O processo não transforma clientes em administradores e não troca a senha de um administrador já existente. A interface administrativa mantém a sessão separada da interface do cliente.

## Fluxo principal

O cliente cria um pedido com serviço, descrição, valor e endereço. O matching seleciona prestadores que oferecem o serviço e considera proximidade, custo de deslocamento e avaliação. Os selecionados recebem convites. Um prestador aceita, inicia e conclui o atendimento. A aceitação usa bloqueio no banco para evitar dois aceites simultâneos.

Cliente e prestador trocam mensagens após o aceite. Cada participante avalia uma única vez por pedido concluído; a restrição também existe no banco. O pedido tem no máximo um registro de pagamento. A cobrança é simulada e não movimenta dinheiro.

## Banco relacional

O banco tem 12 tabelas, chaves primárias, estrangeiras e restrições de unicidade. Os três perfis usam a tabela usuarios, com herança SINGLE_TABLE no JPA. O pedido guarda seu endereço independentemente de alterações posteriores no perfil.

- [Estrutura SQL](../database/01_estrutura.sql)
- [Catálogo inicial](../database/02_dados_iniciais.sql)
- [Diagrama do banco](../database/diagrama/servicoja.png)
- [Modelo editável do Workbench](../database/modelo/servicoja.mwb)

## Containers e atualização

| Serviço | Imagem desta revisão | Observação |
| --- | --- | --- |
| mysql | mysql:8.4 | Scripts executados automaticamente apenas no volume vazio |
| backend | jlucasgoat/servicoja-backend:1.2 | Compilação Maven e execução Java 17 sem usuário root |
| frontend | jlucasgoat/servicoja-frontend:1.1 | Build React com lockfile e Nginx com o painel administrativo |

As novas tags identificam esta revisão e ainda precisam de build, teste nos containers e publicação. As tags anteriores publicadas não recebem alterações automaticamente.

O Compose usa o nome de projeto servicosja para continuar utilizando o volume já criado na instalação anterior. Não é necessário apagar o banco. Variáveis locais ficam no .env, ignorado pelo Git. A versão demonstrativa usa Hibernate ddl-auto=update; alterações futuras de esquema devem ser tratadas como migrações.

## Limites atuais

O upload de arquivos de foto não está implementado; a API armazena URLs. O pagamento é simulado. O acesso público por Quick Tunnel depende do computador e do túnel ligados. A versão Android não foi iniciada e não substitui a aplicação web exigida no trabalho.
