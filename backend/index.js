import express from "express"
import cors from 'cors';
const app = express();
const port = 3000;

// Middleware para tratar corpo das requisições em JSON
app.use(cors());
app.use(express.json());

// Rota para salvar feriados
app.post('/api/feriados', (req, res) => {
    const { nome, data } = req.body;
    console.log(`Recebido novo feriado: ${nome} em ${data}`);
    res.status(200).json({ message: 'Feriado salvo com sucesso!' });
  });

// Iniciar servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
  });










