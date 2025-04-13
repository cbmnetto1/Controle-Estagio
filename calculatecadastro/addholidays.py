import requests
from datetime import datetime
import json

state = "PE"
token = "18306|UxPTicMEPJMb3XbcqYgyj9bP2f2kOEvm"
current_year = datetime.now().year

def AddHolidays(nameHoliday, dateHoliday: datetime):
    response = requests.get(f"https://api.invertexto.com/v1/holidays/{current_year}?token={token}&state={state}")
    data = response.json()

    new_holiday = {
        "date": dateHoliday.isoformat(),
        "name": nameHoliday,
        "custom": "yes"
    }
    

    #Append e salva o arquivo localmente por enquanto
    #usar firebase para salvar na nuvem eventualmente
    data.append(new_holiday)
    with open("holidays.json", "w") as f:
        json.dump(data, f, indent=4)

    print("Json salvado localmente.")



