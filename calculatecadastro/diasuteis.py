from datetime import datetime, timedelta
import requests

state = "PE"
token = "18306|UxPTicMEPJMb3XbcqYgyj9bP2f2kOEvm"
current_year = datetime.now().year


def calcular_data_final(data_inicio: datetime, horas_totais, horas_por_dia, estado="PE"):

    # Converter a data de início para um objeto datetime.date
    data_atual = datetime.strptime(data_inicio, "%Y-%m-%d").date()

    # Obter lista de feriados nacionais e estaduais
    url = f"https://api.invertexto.com/v1/holidays/{current_year}?token={token}&state={state}"
    response = requests.get(url)

    if response.status_code == 200:
        feriados_json = response.json()
        feriados = {datetime.strptime(item['date'], "%Y-%m-%d").date() for item in feriados_json}
    else:
        print(f"Erro: {response.status_code}, {response.text}")
        feriados = set()

    # Dias úteis necessários para completar as 240 horas
    dias_necessarios = horas_totais // horas_por_dia
    dias_contados = 0

    # Percorre os dias até atingir os dias úteis necessários
    while dias_contados < dias_necessarios:
        # Se não for sábado (5) nem domingo (6) e não for feriado
        if data_atual.weekday() < 5 and data_atual not in feriados:
            dias_contados += 1  # Conta um dia útil
        data_atual += timedelta(days=1)  # Avança para o próximo dia

    # Retorna a data final formatada
    return data_atual
