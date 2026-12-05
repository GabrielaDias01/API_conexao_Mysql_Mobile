# GVendix API 🛒

API REST desenvolvida em Node.js e Express para integração entre o banco de dados MySQL (`gvendix_pdv`) e o aplicativo mobile comparador de preços **GVendix** (Flutter).

## Tecnologias Utilizadas
* **Node.js** & **Express** (Servidor e rotas)
* **MySQL2** (Conexão com o banco de dados relacional)
* **Dotenv** (Gerenciamento de variáveis de ambiente)
* **CORS** (Liberação de acesso para o aplicativo mobile)

## Rotas Disponíveis
* `GET /api/empresas` — Lista todos os comércios/empresas ativas.
* `GET /api/empresas/:empresaId/produtos` — Lista os produtos ativos de um comércio específico.
* `GET /api/categorias` — Lista todas as categorias de produtos cadastradas.

## Como rodar o projeto localmente

1. Instale as dependências:
   ```bash
   npm install