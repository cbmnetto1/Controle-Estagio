import express from 'express';
import cors from 'cors';
import fs from 'fs';
import axios from 'axios';
import path from 'path';
import { error } from 'console';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();
const app = express();
const port = 3000;


//cria um caminho pro arquivo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const holidaysFilePath = path.join(__dirname, 'holidays.json');

// trata requisições em JSON
app.use(cors());
app.use(express.json());

// le o json
const readHolidaysFile = () => {
  try {
    const data = fs.readFileSync(holidaysFilePath, 'utf-8');
    const holidays = JSON.parse(data);
    holidays.sort((a,b) => new Date(a.date || 0) - new Date(b.date || 0));
    return holidays;
  } catch (error) {
    console.error('Erro ao ler o arquivo:', error);
    return[]; //se recupera do erro
  }
};

//salva no json
const writeHolidaysFile = (holidays) => {
  try {
    fs.writeFileSync(holidaysFilePath, JSON.stringify(holidays, null, 2));
  } catch (error) {
    console.error('Erro ao salvar o arquivo:', error);
  }
}

//cria o json localmente pra nao precisar chamar a api direto
const fetchHolidaysAPI = async () => {
  const current_year = new Date().getFullYear();
  const token = process.env.API_TOKEN;
  const state = 'PE';

  try {
    //checa existencia do arquivo
    if (!fs.existsSync(holidaysFilePath)) {
      const response = await axios.get(`https://api.invertexto.com/v1/holidays/${current_year}?token=${token}&state=${state}`);
      
      const holidays = response.data;
      writeHolidaysFile(holidays);
      console.log('Feriados salvos localmente');
    } else {
      console.log('Feriados já salvos.')
    }
  } catch (error) {
    console.error('Erro ao buscar feriados:', error);
  }
}

app.post('/api/feriados', (req, res) => {
  const {name, date} = req.body;
  const newHoliday= {
    name,
    date,
    type: 'custom'
  };

  const holidays = readHolidaysFile();

  //checa se feriado ja existe
  const exists = holidays.some(h => h.date === date);

  if(exists) {
    return res.status(409).json({message: 'Feriado já existe'});
  }

  //se feriado não existe adiciona na lista
  holidays.push(newHoliday);
  writeHolidaysFile(holidays);
  res.status(200).json({message: 'Feriado salvo com sucesso.'});
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
    fetchHolidaysAPI();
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