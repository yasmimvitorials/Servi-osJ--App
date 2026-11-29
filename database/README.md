# Banco de dados — ServiçoJá (MySQL 8)

## Conteúdo

| Arquivo / pasta | Para que serve |
|---|---|
| `01_estrutura.sql` | Cria o banco `servicoja` e as 12 tabelas, com chaves e restrições |
| `02_dados_iniciais.sql` | Categorias e serviços do catálogo (pode rodar mais de uma vez, não duplica) |
| `diagrama/` | DER exportado do Workbench |
| `modelo/` | Modelo do Workbench (`.mwb`), para abrir e editar o diagrama |

## Como criar o banco em outro computador

**Jeito 1: deixar a API criar as tabelas**
1. Suba o MySQL e configure as variáveis de ambiente `DB_USER` e `DB_PASSWORD`.
2. Rode a API uma vez. O Spring cria o banco e as tabelas a partir das classes do pacote `model`.
3. No Workbench, abra e execute o `02_dados_iniciais.sql`.

**Jeito 2: rodar os scripts primeiro**
1. No Workbench, execute `01_estrutura.sql` e depois `02_dados_iniciais.sql`.
2. Suba a API com a variável `SPRING_JPA_HIBERNATE_DDL_AUTO=none`, para o Spring não tentar recriar índices.

O **usuário administrador** não está nos scripts: a API o cria sozinha ao subir (a senha precisa estar em BCrypt).

## Tabelas

| Tabela | O que guarda |
|---|---|
| `usuarios` | Clientes, prestadores e administradores, **na mesma tabela** (coluna `tipo`) |
| `enderecos` | Endereço com latitude e longitude (do usuário e do local de cada pedido) |
| `categorias` / `servicos` | Catálogo (mantido pelo administrador) |
| `prestador_servicos` | Quais serviços cada prestador oferece, com preço base |
| `disponibilidades` | Agenda semanal do prestador |
| `pedidos` | Pedidos de serviço e seu status |
| `fotos_pedido` | Fotos (URLs) anexadas ao pedido |
| `convites_pedido` | A quais prestadores cada pedido foi enviado e a resposta de cada um |
| `pagamentos` | Pagamento (simulado) do pedido, com a comissão da plataforma |
| `avaliacoes` | Avaliações entre cliente e prestador, por pedido |
| `mensagens` | Chat de cada pedido |

### Pontos para a apresentação
- `usuarios` é uma **tabela única**: as colunas `raio_atuacao_km` e `nota_media` ficam vazias para quem não é prestador. A coluna `tipo` é de uso interno do JPA; `perfil` guarda a mesma informação e é a que o código de segurança usa.
- `pedidos.prestador_id` fica vazio até um prestador aceitar. O endereço do pedido é uma **cópia** do endereço informado: se o cliente mudar de casa depois, os pedidos antigos não mudam.
- `pagamentos.pedido_id` e `avaliacoes (pedido_id, avaliador_id)` são **únicos**: um pedido tem no máximo um pagamento, e cada parte avalia uma vez.
