# Banco de dados — ServiçosJá

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| 01_estrutura.sql | Cria servicoja e as 12 tabelas, com chaves e restrições |
| 02_dados_iniciais.sql | Insere categorias e serviços sem repetir os já cadastrados |
| diagrama/servicoja.png | Diagrama exportado do Workbench |
| modelo/servicoja.mwb | Modelo editável do Workbench |

Não há usuários, senhas ou contas administrativas nos scripts. O administrador é criado pela API somente quando ADMIN_ENABLED=true e suas credenciais estão configuradas.

## Docker

O Compose monta os dois scripts em /docker-entrypoint-initdb.d. A imagem oficial do MySQL executa os arquivos em ordem somente quando o volume está vazio. Na primeira instalação, basta iniciar o sistema pelo Compose.

Se o volume já tem dados, os scripts não são executados de novo. Isso preserva contas, pedidos e mensagens. Para acrescentar o catálogo sem apagar dados, abra o cliente dentro do container:

```powershell
docker compose exec mysql sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u "$MYSQL_USER" "$MYSQL_DATABASE"'
```

No prompt mysql, execute:

```sql
SOURCE /docker-entrypoint-initdb.d/02_dados_iniciais.sql;
EXIT;
```

## MySQL fora do Docker

No Workbench, conecte-se ao seu servidor e execute primeiro 01_estrutura.sql e depois 02_dados_iniciais.sql. O primeiro script cria e seleciona servicoja. Ele usa CREATE TABLE IF NOT EXISTS e não contém DROP TABLE, DELETE ou INSERT de usuários.

IF NOT EXISTS não altera uma tabela que já existe: o script é uma estrutura inicial, não um mecanismo de migração. Para conferir um banco criado integralmente pelo SQL, pode-se iniciar a API com SPRING_JPA_HIBERNATE_DDL_AUTO=validate. O padrão de desenvolvimento do projeto é update.

## Modelo lógico

| Tabela | Responsabilidade |
| --- | --- |
| usuarios | Cliente, prestador e administrador na mesma tabela |
| enderecos | Rua, cidade e coordenadas |
| categorias | Categorias do catálogo |
| servicos | Serviços ligados a categorias |
| prestador_servicos | Relação entre prestador, serviço e preço base |
| disponibilidades | Dias e horários do prestador |
| pedidos | Contratação e situação do atendimento |
| fotos_pedido | URLs de fotos vinculadas ao pedido |
| convites_pedido | Prestadores convidados e suas respostas |
| mensagens | Conversa vinculada ao pedido |
| pagamentos | Pagamento simulado e comissão |
| avaliacoes | Nota e comentário entre participantes |

A herança SINGLE_TABLE coloca todos os perfis em usuarios. O pedido só recebe prestador_id após o aceite e mantém seu próprio endereço. pagamentos.pedido_id é único. A combinação pedido_id + avaliador_id em avaliacoes garante uma avaliação por pessoa em cada pedido.

O diagrama PNG e o modelo .mwb existentes foram preservados; esta revisão não mudou as tabelas ou seus relacionamentos.
