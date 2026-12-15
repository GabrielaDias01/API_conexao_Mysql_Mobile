const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', servico: 'API do GVendix' });
});

app.get('/api/empresas', async (req, res) => {
  try {
    const [linhas] = await db.query(`
      SELECT
        e.*,
        COALESCE(e.nome_fantasia, e.razao_social) AS nome,
        end.endereco AS logradouro,
        end.bairro,
        end.cidade,
        end.estado
      FROM tbl_empresas e
      LEFT JOIN tbl_endereco end ON end.cep = e.cep
      WHERE e.ativo = true
    `);
    res.json(linhas);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar empresas', detalhes: erro.message });
  }
});

app.put('/api/empresas/:id/banner', async (req, res) => {
  try {
    const { id } = req.params;
    const { imagem_url } = req.body;

    if (!imagem_url || typeof imagem_url !== 'string') {
      return res.status(400).json({ erro: 'Informe imagem_url' });
    }

    await db.query(
      'UPDATE tbl_empresas SET imagem_url = ? WHERE id = ?',
      [imagem_url.trim(), id]
    );

    res.json({ ok: true, id, imagem_url: imagem_url.trim() });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar banner', detalhes: erro.message });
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