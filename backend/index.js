import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fs from 'fs';

// importa outras classes
import { createJsonFileHandler } from './factory/jsonFactory.js';
import createHolidayRoutes from './factory/holidays.js';
import createStudentRoutes from './factory/students.js';
import { fetchHolidaysAPI as makeFetchHolidaysAPI } from './factory/holidays.js';

// configuracao inicial
dotenv.config();
const app = express();
const port = process.env.PORT || 3000;

// caminhos
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, '..', 'frontend');
const baseDeDadosPath = path.join(__dirname, '..', 'base_de_dados');

if(!fs.existsSync(baseDeDadosPath)) {
    fs.mkdirSync(baseDeDadosPath)
}

const holidaysFilePath = path.join(baseDeDadosPath, 'holidays.json');
const studentsFilePath = path.join(baseDeDadosPath, 'alunos.json');


// handlers
const holidaysHandler = createJsonFileHandler(holidaysFilePath);
const studentsHandler = createJsonFileHandler(studentsFilePath);
const fetchHolidaysAPI = makeFetchHolidaysAPI(holidaysFilePath, holidaysHandler);


// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath)); // Serve arquivos estáticos

// Função de cálculo de dias úteis no backend (para referência ou uso futuro se necessário)
// A lógica principal de cálculo da data final será no frontend para feedback imediato.
const calcularDiasUteis = (inicioStr, fimStr, feriadosList) => {
    const inicio = new Date(inicioStr + 'T00:00:00Z');
    const fim = new Date(fimStr + 'T00:00:00Z');
    let diasUteis = 0;

    if (isNaN(inicio.getTime()) || isNaN(fim.getTime()) || inicio > fim) {
        throw new Error('Datas inválidas ou data inicial posterior à data final');
    }

    const datasFeriados = new Set(feriadosList.map(f => f.date));

    for (let data = new Date(inicio); data <= fim; data.setUTCDate(data.getUTCDate() + 1)) {
        const diaSemana = data.getUTCDay();
        const dataISO = data.toISOString().split('T')[0];

        if (diaSemana !== 0 && diaSemana !== 6 && !datasFeriados.has(dataISO)) {
            diasUteis++;
        }
    }
    return diasUteis;
};

// rotas
app.use('/backend/feriados', createHolidayRoutes(holidaysHandler, calcularDiasUteis));
app.use('/backend/alunos', createStudentRoutes(studentsHandler));

// paginas
app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'telaInicial.html')));
app.get('/telaAPI', (req, res) => res.sendFile(path.join(frontendPath, 'telaAPI.html')));
app.get('/cadastroAluno', (req, res) => res.sendFile(path.join(frontendPath, 'cadastroAluno.html')));

// inicia servidor
app.listen(port, () => {
  console.log(`Servidor rodando: http://localhost:${port}`);
  fetchHolidaysAPI();
});

