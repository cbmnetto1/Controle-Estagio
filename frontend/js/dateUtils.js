export function calcularDiasUteis(inicioStr, fimStr, feriadosList) {
  const inicio = new Date(inicioStr + "T00:00:00Z");
  const fim = new Date(fimStr + "T00:00:00Z");
  let diasUteis = 0;

  if (isNaN(inicio.getTime()) || isNaN(fim.getTime()) || inicio > fim) {
    throw new Error("Datas inválidas ou data inicial posterior à data final");
  }

  const datasFeriados = new Set(feriadosList.map((f) => f.date));

  for (
    let data = new Date(inicio);
    data <= fim;
    data.setUTCDate(data.getUTCDate() + 1)
  ) {
    const diaSemana = data.getUTCDay();
    const dataISO = data.toISOString().split("T")[0];

    if (diaSemana !== 0 && diaSemana !== 6 && !datasFeriados.has(dataISO)) {
      diasUteis++;
    }
  }
  return diasUteis;
}

export function calcularDataFinal(dataInicial, horasDia, totalHoras, feriados) {
  let data = new Date(dataInicial + "T00:00:00Z");
  const feriadosSet = new Set(feriados.map((f) => f.date));
  let acumulado = 0;

  while (acumulado < totalHoras) {
    const dia = data.getUTCDay();
    const dataStr = data.toISOString().split("T")[0];

    if (dia !== 0 && dia !== 6 && !feriadosSet.has(dataStr)) {
      acumulado += horasDia;
    }

    if (acumulado < totalHoras) {
      data.setUTCDate(data.getUTCDate() + 1);
    }
  }
  return data.toISOString().split("T")[0];
}