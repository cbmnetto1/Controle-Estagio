import express from 'express';

export default function createStudentRoutes(studentHandler) {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json(studentHandler.read());
  });

  router.post('/', (req, res) => {
    const { name, hours, initialDate, finalDate } = req.body;

    if (!name || !hours || !initialDate || !finalDate) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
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
