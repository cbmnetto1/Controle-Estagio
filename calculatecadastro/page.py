import streamlit as st
from st_aggrid import AgGrid, GridOptionsBuilder
import pandas as pd
from calculatecadastro.diasuteis import calcular_data_final
from calculatecadastro.addholidays import AddHolidays

columns = ['Nome do Aluno', 'Data Inicial',
           'Horas Totais', 'Horas por Dia', 'Data Final']


def interface_cadastro():
    # Inicializa o DataFrame na session_state se ele ainda não existir
    if 'df' not in st.session_state:
        st.session_state.df = pd.DataFrame(columns=columns)

    st.title('Cadastrar Novo Aluno')
    name = st.text_input('Nome do Aluno')
    data_inicio = st.date_input(
        'Data Inicial', value=None, format="YYYY-MM-DD")
    horas_totais = st.number_input('Horas Totais', step=1)
    horas_por_dia = st.number_input('Horas por Dia', step=1)
    if st.button('Cadastrar'):
        if name == "" or data_inicio == None or horas_totais == 0 or horas_por_dia == 0:
            st.error('Preencha todos os campos!!')
        else:
            data_final = calcular_data_final(
                str(data_inicio), horas_totais, horas_por_dia)

            # Create DataFrame with proper structure - a single row with values in columns
            new_row = pd.DataFrame([[name, str(data_inicio), horas_totais,
                                    horas_por_dia, str(data_final)]],
                                   columns=columns)

            # Adiciona a nova linha ao DataFrame existente
            st.session_state.df = pd.concat(
                [st.session_state.df, new_row], ignore_index=True)

            # Opcional: limpar os campos de entrada após cadastrar
            # st.experimental_rerun()  # Descomente se quiser limpar os campos após cadastrar

    # Sempre exibe o DataFrame atual, mesmo se vazio
    AgGrid(st.session_state.df)

def interface_addholidays():
     # Inicializa o DataFrame na session_state se ele ainda não existir
    if 'df' not in st.session_state:
        st.session_state.df = pd.DataFrame(columns=columns)

    st.title('Adicionar novo feriado')
    nameHoliday = st.text_input('Nome do Feriado')
    dateHoliday = st.date_input('Escolha a data', value=None)

    if st.button('Adicionar'):
        if nameHoliday == "" or dateHoliday == None:
            st.error('Preencha todos os campos!!')
        else:
            AddHolidays(nameHoliday, dateHoliday)

            # # Create DataFrame with proper structure - a single row with values in columns
            # new_row = pd.DataFrame([[name, str(data_inicio), horas_totais,
            #                         horas_por_dia, str(data_final)]],
            #                        columns=columns)

            # # Adiciona a nova linha ao DataFrame existente
            # st.session_state.df = pd.concat(
            #     [st.session_state.df, new_row], ignore_index=True)

            # Opcional: limpar os campos de entrada após cadastrar
            # st.experimental_rerun()  # Descomente se quiser limpar os campos após cadastrar
