import holidays

start = '2025-1-1'
end = '2025-12-31'

feriados = holidays.country_holidays("BR", subdiv="PE")
feriados_entre = feriados[start:end]

for feriado in feriados:
    print(feriado)
