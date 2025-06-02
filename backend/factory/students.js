import express from "express";

export default function createStudentRoutes(studentHandler) {
  const router = express.Router();

  router.get("/", (req, res) => {
    try {
      const students = studentHandler.read();
      res.json(students);
    } catch {
      res.status(500).json({ error: "Erro ao ler lista de alunos" });
    }
  });

  router.post("/", (req, res) => {
    const { name, ra, hours, initialDate, finalDate } = req.body;

    if (!name || !ra || !hours || !initialDate || !finalDate) {
      return res
        .status(400)
        .json({ error: "Preencha todos os campos obrigatórios." });
    }

    const students = studentHandler.read();
    const exists = students.some((s) => s.ra === ra);

    if (exists) {
      return res.status(409).json({ message: "Aluno já registrado" });
    }

    const novo = {
      name,
      ra,
      hours: parseFloat(hours),
      initialDate,
      finalDate,
    };

    students.push(novo);
    students.sort((a, b) => a.name.localeCompare(b.name));

    if (studentHandler.write(students)) {
      res.status(201).json({ message: "Aluno salvo com sucesso", data: novo });
    } else {
      res.status(500).json({ error: "Erro ao salvar aluno" });
    }
  });

  router.delete("/:ra", (req, res) => {
    const { ra } = req.params;

    if (!ra) {
      return res.status(400).json({ error: "RA do aluno é obrigatório." });
    }

    try {
      const students = studentHandler.read();
      const index = students.findIndex((s) => s.ra === ra);

      if (index === -1) {
        return res.status(404).json({ error: "Aluno não encontrado" });
      }

      const removed = students.splice(index, 1)[0];

      if (studentHandler.write(students)) {
        res.json({ message: "Aluno removido com sucesso", removed });
      } else {
        res.status(500).json({ error: "Erro ao salvar alterações" });
      }
    } catch (err) {
      res
        .status(500)
        .json({ error: "Erro ao remover aluno", detalhes: err.message });
    }
  });

  return router;
}
