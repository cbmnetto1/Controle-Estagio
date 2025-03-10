import streamlit as st
from st_aggrid import AgGrid
import datetime
import pandas as pd
from calculatecadastro.diasuteis import calcular_data_final

data = ['Nome do Aluno', 'Data Inicial',
        'Horas Totais', 'Horas por Dia', 'Data Final']


def interface_cadastro():
    st.title('Cadastrar Novo Aluno')
    name = st.text_input('Nome do Aluno')
    data_inicio = st.date_input(
        'Data Inicial', value=None)
    horas_totais = st.number_input('Horas Totais')
    horas_por_dia = st.number_input('Horas por Dia')
    if st.button('Cadastrar'):
        if name == None or data_inicio == None or horas_totais == None or horas_por_dia == None:
            st.error('Preencha todos os campos!!')
        elif horas_totais.isnumeric():
            st.error('Preencha horas totais com um número!')
        elif horas_por_dia.isnumeric():
            st.error('Preencha horas por dia com um número!')
        else:
            df = pd.DataFrame(columns=data)
            data_final = calcular_data_final(
                data_inicio, horas_totais, horas_por_dia)
            df.loc[len()] = [name, data_inicio, horas_totais,
                             horas_por_dia, data_final]
            AgGrid(df)
