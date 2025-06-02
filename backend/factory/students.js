import express from 'express';

export default function createStudentRoutes(studentHandler) {
  const router = express.Router();

  router.get('/', (req, res) => {
    try {
      const students = studentHandler.read();
      res.json(students);
    } catch {
      res.status(500).json({ error: 'Erro ao ler lista de alunos' });
    }
  });

  router.post('/', (req, res) => {
    const { name, ra, hours, initialDate } = req.body;

    if (!name || !ra || !hours || !initialDate) {
      return res.status(400).json({ error: 'Preencha os campos necessários' });
    }

    const students = studentHandler.read();
    const novo = {
      id: Date.now().toString(),
      name,
      hours: parseFloat(hours),
      initialDate,
      finalDate
    };

    students.push(novo);
    studentHandler.write(students);

    res.status(201).json({ message: 'Aluno cadastrado com sucesso', data: novo });
  });

  return router;
}
