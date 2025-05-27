import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Configuração inicial
dotenv.config();
const app = express();
const port = 3000;

// Configura caminhos
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, '../frontend');
const holidaysFilePath = path.join(__dirname, 'holidays.json');

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath)); // Serve arquivos estáticos

// Funções auxiliares
const readHolidaysFile = () => {
  try {
    const data = fs.readFileSync(holidaysFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Erro ao ler feriados:', error);
    if (error.code === 'ENOENT') {
        console.log('Arquivo holidays.json não encontrado, criando um vazio.');
        writeHolidaysFile([]);
        return [];
    }
    return [];
  }
};

const writeHolidaysFile = (data) => {
  try {
    fs.writeFileSync(holidaysFilePath, JSON.stringify(data, null, 2));
    console.log('Arquivo salvo com sucesso:', holidaysFilePath);
    return true;
  } catch (error) {
    console.error('Erro grave ao salvar feriados:', error);
    return false;
  }
};

// Função de cálculo de dias úteis no backend (para referência ou uso futuro se necessário)
// A lógica principal de cálculo da data final será no frontend para feedback imediato.
const calcularDiasUteisBackend = (inicioStr, fimStr, feriadosList) => {
    const inicio = new Date(inicioStr + 'T00:00:00Z');
    const fim = new Date(fimStr + 'T00:00:00Z');
    let diasUteis = 0;

    if (isNaN(inicio.getTime()) || isNaN(fim.getTime()) || inicio > fim) { // .getTime() for robust NaN check
        throw new Error('Datas inválidas ou data inicial posterior à data final');
    }

    const datasFeriados = new Set(feriadosList.map(f => f.date));

    for (let data = new Date(inicio); data <= fim; data.setUTCDate(data.getUTCDate() + 1)) { // Use UTC methods
        const diaSemana = data.getUTCDay();
        const dataISO = data.toISOString().split('T')[0];

        if (diaSemana !== 0 && diaSemana !== 6 && !datasFeriados.has(dataISO)) {
            diasUteis++;
        }
    }
    return diasUteis;
};


app.post('/api/calcular-dias-uteis', (req, res) => {
  const { dataInicial, dataFinal } = req.body;

  if (!dataInicial || !dataFinal) {
    return res.status(400).json({ erro: 'Datas inicial e final são obrigatórias' });
  }

  try {
    const feriados = readHolidaysFile();
    const totalDiasUteis = calcularDiasUteisBackend(dataInicial, dataFinal, feriados);

    res.json({
      dataInicial,
      dataFinal,
      totalDiasUteis,
      feriadosConsiderados: feriados.length
    });

  } catch (error) {
    res.status(500).json({ erro: 'Falha no cálculo', detalhes: error.message });
  }
});

// Rotas para páginas HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.get('/telaAPI', (req, res) => {
  res.sendFile(path.join(frontendPath, 'telaAPI.html')); // Corrected path from previous response
});

app.get('/cadastroAluno', (req, res) => {
  res.sendFile(path.join(frontendPath, 'cadastroAluno.html')); // Corrected path from previous response
});

app.get('/api/feriados', (req, res) => {
    try {
        const feriados = readHolidaysFile();
        res.json(feriados);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao ler feriados' });
    }
});

app.post('/api/feriados', (req, res) => {
  const { name, date } = req.body;

  if (!name || !date) {
    return res.status(400).json({ error: 'Nome e data são obrigatórios' });
  }

  const feriados = readHolidaysFile();
  const exists = feriados.some(h =>
    h.date === date || h.name.toLowerCase() === name.toLowerCase()
  );

  if (exists) {
    // Modificado da anterior para corresponder ao arquivo original
    return res.status(409).json({ message: 'Feriado já existe' });
  }

  const newHoliday = { name, date, type: 'custom' };
  feriados.push(newHoliday);

  if (writeHolidaysFile(feriados)) {
    res.status(201).json({
      message: 'Feriado salvo com sucesso',
      data: newHoliday
    });
  } else {
    res.status(500).json({
      error: 'Falha ao salvar feriado no arquivo'
    });
  }
});

// API de Alunos (armazenamento em memória - temporário, como no original)
let alunos = [];

app.get('/api/alunos', (req, res) => {
  res.json(alunos);
});

app.post('/api/alunos', (req, res) => {
  const { nome, horas, dataInicial, dataFinal } = req.body;

  if (!nome || !horas || !dataInicial || !dataFinal) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }

  const novoAluno = {
    id: Date.now().toString(),
    nome,
    horas: parseFloat(horas), // Assegurar que horas é float
    dataInicial,
    dataFinal
  };

  alunos.push(novoAluno);
  res.status(201).json({ message: 'Aluno cadastrado com sucesso', data: novoAluno });
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`\nServidor rodando em http://localhost:${port}`);
  console.log(`Página de login: http://localhost:${port}/`); // Assuming index.html is login
  console.log(`Página de feriados: http://localhost:${port}/telaAPI.html`);
  console.log(`Cadastro de alunos: http://localhost:${port}/cadastroAluno.html\n`);
});