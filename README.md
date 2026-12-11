# Estoque.simples — frontend

Interface React e Vite para o sistema de estoque de lojas.

## Executar localmente

```bash
npm install
npm run dev
```

O frontend encaminha as chamadas `/api` para `http://127.0.0.1:3004` durante o desenvolvimento. Na Vercel, `vercel.json` encaminha essas chamadas ao backend `estoquebackend.vercel.app`, preservando o mesmo domínio para o login. As credenciais e a chave de serviço não fazem parte deste repositório e devem ser configuradas no projeto do backend.

Para verificar a compilação, execute `npm run build`.
