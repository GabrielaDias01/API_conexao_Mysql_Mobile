const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

function extrairImagemBase64(linha) {
  const candidatos = [
    linha.imagem_base64,
    linha.imagem,
    linha.imagem_blob,
    linha.foto,
    linha.banner,
  ];

  for (const valor of candidatos) {
    if (!valor) continue;

    if (Buffer.isBuffer(valor)) {
      if (valor.length > 0) return valor.toString('base64');
    } else if (typeof valor === 'object' && valor.type === 'Buffer' && Array.isArray(valor.data)) {
      const buf = Buffer.from(valor.data);
      if (buf.length > 0) return buf.toString('base64');
    } else if (typeof valor === 'string' && valor.trim().length > 0) {
      const texto = valor.trim();
      if (!texto.startsWith('http://') && !texto.startsWith('https://')) {
        const idx = texto.indexOf(',');
        return texto.startsWith('data:image') && idx !== -1
          ? texto.slice(idx + 1)
          : texto;
      }
    }
  }

  return '';
}

function formatarEmpresa(linha) {
  const imagemBase64 = extrairImagemBase64(linha);
  const {
    imagem,
    imagem_blob,
    foto,
    banner,
    ...resto
  } = linha;

  return {
    ...resto,
    imagem_base64: imagemBase64,
  };
}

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

    res.json(linhas.map(formatarEmpresa));
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar empresas', detalhes: erro.message });
  }
});

app.put('/api/empresas/:id/banner', async (req, res) => {
  try {
    const { id } = req.params;
    const { imagem_url, imagem_base64 } = req.body;

    if (typeof imagem_base64 === 'string' && imagem_base64.trim().length > 0) {
      const limpa = imagem_base64.trim().startsWith('data:image')
        ? imagem_base64.trim().slice(imagem_base64.trim().indexOf(',') + 1)
        : imagem_base64.trim();
      const bufferImagem = Buffer.from(limpa, 'base64');

      await db.query(
        'UPDATE tbl_empresas SET imagem = ? WHERE id = ?',
        [bufferImagem, id]
      );

      return res.json({ ok: true, id, salvo: 'mediumblob' });
    }

    if (!imagem_url || typeof imagem_url !== 'string') {
      return res.status(400).json({ erro: 'Informe imagem_url ou imagem_base64' });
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