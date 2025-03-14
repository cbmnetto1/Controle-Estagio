import streamlit as st
from st_aggrid import AgGrid
import pandas as pd
from calculatecadastro.diasuteis import calcular_data_final

# Definição das colunas da tabela
columns = ['Nome do Aluno', 'Data Inicial', 'Horas Totais', 'Horas por Dia', 'Data Final']

def interface_cadastro():
    # Inicializa o DataFrame na session_state se ele ainda não existir
    if 'df' not in st.session_state:
        st.session_state.df = pd.DataFrame(columns=columns)

    st.title('Cadastrar Novo Aluno')

    name = st.text_input('Nome do Aluno')
    data_inicio = st.date_input('Data Inicial', value=None, format="YYYY-MM-DD")
    horas_totais = st.number_input('Horas Totais', step=1)
    horas_por_dia = st.number_input('Horas por Dia', step=1)

    if st.button('Cadastrar'):
        if name == "" or data_inicio is None or horas_totais == 0 or horas_por_dia == 0:
            st.error('Preencha todos os campos!!')
        else:
            data_final = calcular_data_final(str(data_inicio), horas_totais, horas_por_dia)

            # Criando uma nova linha com os dados do aluno
            new_row = pd.DataFrame([[name, str(data_inicio), horas_totais, horas_por_dia, str(data_final)]],
                                   columns=columns)

            # Adiciona a nova linha ao DataFrame existente
            st.session_state.df = pd.concat([st.session_state.df, new_row], ignore_index=True)

    st.markdown("---")

    # Exibe a tabela de alunos cadastrados com todas as colunas
    st.subheader("Alunos Cadastrados")

    if not st.session_state.df.empty:
        # Exibe os dados na tabela usando o AgGrid
        AgGrid(st.session_state.df)

        # Adiciona botões de remoção ao lado de cada aluno
        for i in range(len(st.session_state.df)):
            col1, col2 = st.columns([4, 1])  # Layout: Nome do aluno | Botão de remover
            col1.write(f"**{st.session_state.df.iloc[i]['Nome do Aluno']}** - {st.session_state.df.iloc[i]['Data Inicial']}")
            if col2.button("Remover", key=f"remover_{i}"):
                st.session_state.df.drop(index=i, inplace=True)
                st.session_state.df.reset_index(drop=True, inplace=True)
                st.rerun()  # Atualiza a interface para refletir a remoção
