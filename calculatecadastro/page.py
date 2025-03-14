import streamlit as st
import pandas as pd
from calculatecadastro.diasuteis import calcular_data_final

columns = ['Nome do Aluno', 'Data Inicial', 'Horas Totais', 'Horas por Dia', 'Data Final']

def interface_cadastro():
    if 'df' not in st.session_state:
        st.session_state.df = pd.DataFrame(columns=columns)

    st.title('Cadastrar Novo Aluno')

    name = st.text_input('Nome do Aluno')
    data_inicio = st.date_input('Data Inicial', value=None, format="YYYY-MM-DD")
    horas_totais = st.number_input('Horas Totais', step=1)
    horas_por_dia = st.number_input('Horas por Dia', step=1)

    if st.button('Cadastrar', key="cadastrar"):
        if name == "" or data_inicio is None or horas_totais == 0 or horas_por_dia == 0:
            st.error('Preencha todos os campos!')
        else:
            data_final = calcular_data_final(str(data_inicio), horas_totais, horas_por_dia)
            new_row = pd.DataFrame([[name, str(data_inicio), horas_totais, horas_por_dia, str(data_final)]], columns=columns)
            st.session_state.df = pd.concat([st.session_state.df, new_row], ignore_index=True)

    st.markdown("---")
    st.subheader("Alunos Cadastrados")

    col1, col2, col3, col4, col5, col6 = st.columns([2, 2, 1, 1, 2, 1])
    col1.write("**Nome do Aluno**")
    col2.write("**Data Inicial**")
    col3.write("**Horas Totais**")
    col4.write("**Horas por Dia**")
    col5.write("**Data Final**")
    col6.write("**Remoção**")

    if not st.session_state.df.empty:
        for index, row in st.session_state.df.iterrows():
            col1, col2, col3, col4, col5, col6 = st.columns([2, 2, 1, 1, 2, 1])
            col1.write(row['Nome do Aluno'])
            col2.write(row['Data Inicial'])
            col3.write(row['Horas Totais'])
            col4.write(row['Horas por Dia'])
            col5.write(row['Data Final'])

            # Estilizando o ícone "❌" como botão
            if col6.button("❌", key=f"remover_{index}"):
                st.session_state.df.drop(index, inplace=True)
                st.session_state.df.reset_index(drop=True, inplace=True)
                st.rerun()
