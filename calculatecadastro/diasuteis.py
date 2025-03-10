from datetime import datetime, timedelta
import holidays


def calcular_data_final(data_inicio, horas_totais, horas_por_dia, estado="PE"):

    # Converter a data de início para um objeto datetime.date
    data_atual = datetime.strptime(data_inicio, "%Y/%m/%d").date()

    # Obter lista de feriados nacionais e estaduais
    feriados = holidays.country_holidays("BR", subdiv=estado)

    # Dias úteis necessários para completar as 240 horas
    dias_necessarios = horas_totais // horas_por_dia
    dias_contados = 0

    # Percorre os dias até atingir os dias úteis necessários
    while dias_contados < dias_necessarios:
        # Se não for sábado (5) nem domingo (6) e não for feriado
        if data_atual.weekday() < 5 and data_atual not in feriados:
            dias_contados += 1  # Conta um dia útil
        data_atual += timedelta(days=1)  # Avança para o próximo dia

    return data_atual.strftime("%Y/%m/%d")  # Retorna a data final formatada
