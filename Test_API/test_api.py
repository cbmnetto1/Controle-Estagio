import requests

def get_holidays(year, state):
    url = f"https://api.invertexto.com/v1/holidays/{year}?token={token}&state={state}"  

    response = requests.get(url)

    if response.status_code == 200:
        return response.json()
    else:
        print(f"Erro: {response.status_code}, {response.text}")
        return None

year = 2025
state = "PE"
token = "18306|UxPTicMEPJMb3XbcqYgyj9bP2f2kOEvm"
holidays = get_holidays(year, state)

if holidays:
    print(holidays)