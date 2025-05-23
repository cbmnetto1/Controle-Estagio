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
    return [];
  }
};

const writeHolidaysFile = (data) => {
  try {
    fs.writeFileSync(holidaysFilePath, JSON.stringify(data, null, 2));
    console.log('Arquivo salvo com sucesso:', holidaysFilePath); // Debug
    return true; 
  } catch (error) {
    console.error('Erro grave ao salvar feriados:', error);
    return false; 
  }
};

app.post('/api/calcular-dias-uteis', (req, res) => {
  const { dataInicial, dataFinal } = req.body;
  
  if (!dataInicial || !dataFinal) {
    return res.status(400).json({ erro: 'Datas inicial e final são obrigatórias' });
  }

  try {
    const feriados = readHolidaysFile(); // Carrega feriados do arquivo
    const totalDiasUteis = calcularDiasUteis(dataInicial, dataFinal, feriados);
    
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
  res.sendFile(path.join(frontendPath, 'telaAPI.html'));
});

app.get('/cadastroAluno', (req, res) => {
  res.sendFile(path.join(frontendPath, 'cadastroAluno.html'));
});

app.get('/api/feriados', (req, res) => {
    try {
        const feriados = readHolidaysFile();
        res.json(feriados);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao ler feriados' });
    }
});

// API de Feriados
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
    return res.status(409).json({ message: 'Feriado já existe' });
  }

  const newHoliday = { name, date, type: 'custom' };
  feriados.push(newHoliday);
  
  // Verifica se a escrita foi bem sucedida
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

// API de Alunos (armazenamento em memória - temporário)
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
    horas,
    dataInicial,
    dataFinal
  };

  alunos.push(novoAluno);
  res.status(201).json({ message: 'Aluno cadastrado com sucesso', data: novoAluno });
});

// Iniciar servidor
// Iniciar servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
  });

  const calcularDiasUteis = (inicioStr, fimStr, feriados) => {
    const inicio = new Date(inicioStr);
    const fim = new Date(fimStr);
    let totalDias = 0;
    let finsDeSemana = 0;

    const feriadosSet = new Set(
      feriados
            .filter(h => h.type == 'national' || h.type == 'optional' || h.type === 'custom' )
            .map(h => h.date)
    

             
    );
    const feriadosUteis = new Set();

    for (
      let data = new Date(inicio);
      data <= fim;
      data.setDate(data.getDate() + 1)
    ) {
      const dataISO = data.toISOString('T')[0];

      totalDias++;

      const diaSemana = data.getDay();
      if (diaSemana === 0 || diaSemana === 6) {
        finsDeSemana++;
      } else if (feriadosSet.has(dataISO)) {
        feriadosUteis.add(dataISO);
      }
    }
    const diasUteis = totalDias - finsDeSemana - feriadosUteis.size;
    return diasUteis;
  };
app.listen(port, () => {
  console.log(`\nServidor rodando em http://localhost:${port}`);
  console.log(`Página de feriados: http://localhost:${port}/telaAPI`);
  console.log(`Cadastro de alunos: http://localhost:${port}/cadastroAluno\n`);
});
