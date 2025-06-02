import express from "express";
import axios from "axios";
import fs from "fs";

export default function createHolidayRoutes(holidayHandler, calcularDiasUteis) {
  const router = express.Router();

  router.get("/", (req, res) => {
    try {
      const holidays = holidayHandler.read();
      res.json(holidays);
    } catch {
      res.status(500).json({ error: "Erro ao ler feriados" });
    }
  });

  router.post("/", (req, res) => {
    const { name, date } = req.body;

    if (!name || !date) {
      return res.status(400).json({ error: "Nome e data são obrigatórios" });
    }

    const holidays = holidayHandler.read();
    const exists = holidays.some((h) => h.date === date);

    if (exists) {
      return res.status(409).json({ message: "Feriado já existe nessa data" });
    }

    const novo = { name, date, type: "custom" };
    holidays.push(novo);
    holidays.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (holidayHandler.write(holidays)) {
      res
        .status(201)
        .json({ message: "Feriado salvo com sucesso", data: novo });
    } else {
      res.status(500).json({ error: "Erro ao salvar feriado" });
    }
  });

  router.post("/calcular-dias-uteis", (req, res) => {
    const { dataInicial, dataFinal } = req.body;

    if (!dataInicial || !dataFinal) {
      return res.status(400).json({ erro: "Datas obrigatórias" });
    }

    try {
      const holidays = holidayHandler.read();
      const total = calcularDiasUteis(dataInicial, dataFinal, holidays);
      res.json({
        dataInicial,
        dataFinal,
        totalDiasUteis: total,
        holidaysConsiderados: holidays.length,
      });
    } catch (err) {
      res.status(500).json({ erro: "Falha no cálculo", detalhes: err.message });
    }
  });

  router.delete("/:date", (req, res) => {
    const { date } = req.params;

    if (!date) {
      return res.status(400).json({ error: "Data do feriado é obrigatória" });
    }

    try {
      const holidays = holidayHandler.read();
      const index = holidays.findIndex((h) => h.date === date);

      if (index === -1) {
        return res.status(404).json({ error: "Feriado não encontrado" });
      }

      const removed = holidays.splice(index, 1)[0];

      if (holidayHandler.write(holidays)) {
        res.json({ message: "Feriado removido com sucesso", removed });
      } else {
        res.status(500).json({ error: "Erro ao salvar alterações" });
      }
    } catch (err) {
      res
        .status(500)
        .json({ error: "Erro ao remover feriado", detalhes: err.message });
    }
  });

  return router;
}

export function fetchHolidaysAPI(holidaysFilePath, holidaysHandler) {
  return async () => {
    const currentYear = new Date().getFullYear();
    const token = process.env.API_TOKEN;
    const state = "PE";

    try {
      let holidays = [];

      if (fs.existsSync(holidaysFilePath)) {
        holidays = JSON.parse(fs.readFileSync(holidaysFilePath, "utf-8"));
        const yearsInFile = new Set(
          holidays.map((f) => new Date(f.date).getFullYear())
        );

        if (!yearsInFile.has(currentYear)) {
          const response = await axios.get(
            `https://api.invertexto.com/v1/holidays/${currentYear}?token=${token}&state=${state}`
          );
          const novos = response.data;
          holidays = [...holidays, ...novos];
          holidaysHandler.write(holidays);
          console.log(`Feriados de ${currentYear} adicionados.`);
        }
      } else {
        const response = await axios.get(
          `https://api.invertexto.com/v1/holidays/${currentYear}?token=${token}&state=${state}`
        );
        holidays = response.data;
        holidaysHandler.write(holidays);
        console.log(`Feriados de ${currentYear} salvos em novo arquivo.`);
      }
    } catch (error) {
      console.error("Erro ao buscar feriados:", error);
    }
  };
}
