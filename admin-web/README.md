# Painel administrativo

O painel está incluído na imagem do frontend e pode ser aberto em http://localhost:3000/admin/. No link temporário do Cloudflare, acrescente /admin/ ao endereço do site.

Ele permite listar, criar, editar e excluir categorias e serviços. Exclusões que violam vínculos são rejeitadas pela API. Só contas ADMIN têm autorização para as rotas /admin da API; esconder os botões no navegador não é a regra de segurança.

Para criar a primeira conta, preencha no .env:

```dotenv
ADMIN_ENABLED=true
ADMIN_EMAIL=admin@example.com
ADMIN_SENHA=substitua-por-uma-senha-forte
ADMIN_CPF=11144477735
```

Use dados de teste não utilizados por outro usuário. O inicializador não promove uma conta de cliente, não duplica o administrador e não atualiza a senha de uma conta já existente. Após a primeira criação, pode definir ADMIN_ENABLED=false e recriar o backend; o administrador salvo continua podendo entrar.

O painel usa a URL /api da mesma origem do site, sem exigir que a pessoa configure endereço interno ou CORS. As credenciais não ficam no código JavaScript. O token fica em sessionStorage, separado da sessão do cliente.

O teste `node --test admin-web/app.test.cjs`, executado da raiz, verifica login pela origem pública, rejeição de perfil cliente e logout. Os testes também são executados no build da imagem web.
