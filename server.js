const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Rota simples para verificar se a API está online
app.get('/', (req, res) => {
  res.json({ status: 'ok', servico: 'API do GVendix' });
});

app.get('/api/empresas', async (req, res) => {
  try {
    const [linhas] = await db.query('SELECT * FROM tbl_empresas WHERE ativo = true');
    res.json(linhas);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar empresas', detalhes: erro.message });
  }
});

app.get('/api/empresas/:empresaId/produtos', async (req, res) => {
  try {
    const { empresaId } = req.params;
    const [linhas] = await db.query(
      'SELECT * FROM tbl_produtos WHERE empresa_id = ? AND ativo = true',
      [empresaId]
    );
    res.json(linhas);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produtos', detalhes: erro.message });
  }
});

app.get('/api/categorias', async (req, res) => {
  try {
    const [linhas] = await db.query('SELECT * FROM tbl_categorias WHERE ativo = true');
    res.json(linhas);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar categorias', detalhes: erro.message });
  }
});

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, '0.0.0.0', () => {
  console.log(`API do GVendix rodando na porta ${PORTA}`);
});