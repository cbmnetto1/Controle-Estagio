import requests
from datetime import datetime

def get_holidays(year, state):
    url = f"https://api.invertexto.com/v1/holidays/{current_year}?token={token}&state={state}"  

    response = requests.get(url)

    if response.status_code == 200:
        return response.json()
    else:
        print(f"Erro: {response.status_code}, {response.text}")
        return None

current_year = datetime.now().year
state = "PE"
token = "18306|UxPTicMEPJMb3XbcqYgyj9bP2f2kOEvm"
holidays = get_holidays(current_year, state)

if holidays:
    print(holidays)