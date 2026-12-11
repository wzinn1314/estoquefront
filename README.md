# Estoque.simples — frontend

Interface React e Vite para o sistema de estoque de lojas.

## Executar localmente

```bash
npm install
npm run dev
```

O frontend encaminha as chamadas `/api` para `http://127.0.0.1:3004` durante o desenvolvimento. É necessário executar a API separadamente para usar login e Firebase; as credenciais e a chave de serviço não fazem parte deste repositório. Para publicar a aplicação, configure também uma API acessível e o encaminhamento de `/api` no ambiente de hospedagem.

Para verificar a compilação, execute `npm run build`.
