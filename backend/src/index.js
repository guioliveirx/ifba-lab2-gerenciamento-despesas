require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'segredo';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

const usuarios = [];
const lancamentos = [];
let proximoUsuarioId = 1;
let proximoLancamentoId = 1;

const TIPOS = ['despesa', 'provento'];

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function dataValida(data) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const d = new Date(data + 'T00:00:00');
  return !isNaN(d.getTime()) && d.toISOString().startsWith(data);
}

function textoPreenchido(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function validarLancamento({ descricao, tipo, valor, categoria, data }) {
  if (!textoPreenchido(descricao)) return 'Descrição é obrigatória';
  if (!TIPOS.includes(tipo)) return 'Tipo deve ser "despesa" ou "provento"';
  if (typeof valor !== 'number' || isNaN(valor) || valor <= 0) return 'Valor deve ser um número positivo';
  if (!textoPreenchido(categoria)) return 'Categoria é obrigatória';
  if (!dataValida(data)) return 'Data inválida (use o formato AAAA-MM-DD)';
  return null;
}

function autenticar(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token não informado' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.usuarioId = payload.id;
    next();
  } catch {
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

function buscarLancamentoDoUsuario(req, res) {
  const id = Number(req.params.id);
  const lancamento = lancamentos.find((l) => l.id === id && l.usuarioId === req.usuarioId);

  if (!lancamento) {
    res.status(404).json({ erro: 'Lançamento não encontrado' });
    return null;
  }

  return lancamento;
}

app.post('/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!textoPreenchido(nome)) {
    return res.status(400).json({ erro: 'Nome é obrigatório' });
  }
  if (!textoPreenchido(email) || !emailValido(email)) {
    return res.status(400).json({ erro: 'E-mail inválido' });
  }
  if (typeof senha !== 'string' || senha.length < 6) {
    return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
  }

  const emailNormalizado = email.trim().toLowerCase();

  if (usuarios.some((u) => u.email === emailNormalizado)) {
    return res.status(409).json({ erro: 'E-mail já cadastrado' });
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const usuario = {
    id: proximoUsuarioId++,
    nome: nome.trim(),
    email: emailNormalizado,
    senha: senhaHash,
  };
  usuarios.push(usuario);

  res.status(201).json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
});

app.post('/login', async (req, res) => {
  const { email, senha } = req.body;

  if (!textoPreenchido(email) || typeof senha !== 'string' || senha === '') {
    return res.status(400).json({ erro: 'Informe e-mail e senha' });
  }

  const usuario = usuarios.find((u) => u.email === email.trim().toLowerCase());
  const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senha));

  if (!senhaCorreta) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  }

  const token = jwt.sign({ id: usuario.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

  res.json({
    token,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
  });
});

app.get('/lancamentos', autenticar, (req, res) => {
  const { mes, tipo, categoria } = req.query;

  let resultado = lancamentos.filter((l) => l.usuarioId === req.usuarioId);

  if (mes) resultado = resultado.filter((l) => l.data.startsWith(mes));
  if (tipo) resultado = resultado.filter((l) => l.tipo === tipo);
  if (categoria) {
    resultado = resultado.filter((l) => l.categoria.toLowerCase() === categoria.toLowerCase());
  }

  resultado.sort((a, b) => b.data.localeCompare(a.data));

  res.json(resultado);
});

app.get('/lancamentos/:id', autenticar, (req, res) => {
  const lancamento = buscarLancamentoDoUsuario(req, res);
  if (lancamento) res.json(lancamento);
});

app.post('/lancamentos', autenticar, (req, res) => {
  const erro = validarLancamento(req.body);
  if (erro) return res.status(400).json({ erro });

  const { descricao, tipo, valor, categoria, data } = req.body;

  const lancamento = {
    id: proximoLancamentoId++,
    descricao: descricao.trim(),
    tipo,
    valor,
    categoria: categoria.trim(),
    data,
    usuarioId: req.usuarioId,
  };
  lancamentos.push(lancamento);

  res.status(201).json(lancamento);
});

app.put('/lancamentos/:id', autenticar, (req, res) => {
  const lancamento = buscarLancamentoDoUsuario(req, res);
  if (!lancamento) return;

  const erro = validarLancamento(req.body);
  if (erro) return res.status(400).json({ erro });

  const { descricao, tipo, valor, categoria, data } = req.body;

  lancamento.descricao = descricao.trim();
  lancamento.tipo = tipo;
  lancamento.valor = valor;
  lancamento.categoria = categoria.trim();
  lancamento.data = data;

  res.json(lancamento);
});

app.delete('/lancamentos/:id', autenticar, (req, res) => {
  const lancamento = buscarLancamentoDoUsuario(req, res);
  if (!lancamento) return;

  lancamentos.splice(lancamentos.indexOf(lancamento), 1);

  res.status(204).send();
});

app.get('/resumo', autenticar, (req, res) => {
  const { mes } = req.query;

  if (!mes || !/^\d{4}-\d{2}$/.test(mes)) {
    return res.status(400).json({ erro: 'Informe o mês no formato AAAA-MM' });
  }

  const doMes = lancamentos.filter((l) => l.usuarioId === req.usuarioId && l.data.startsWith(mes));

  const proventos = doMes.filter((l) => l.tipo === 'provento').reduce((soma, l) => soma + l.valor, 0);
  const despesas = doMes.filter((l) => l.tipo === 'despesa').reduce((soma, l) => soma + l.valor, 0);

  res.json({ mes, proventos, despesas, saldo: proventos - despesas });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
