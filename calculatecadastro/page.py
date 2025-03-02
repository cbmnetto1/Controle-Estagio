import streamlit as st
from st_aggrid import AgGrid
import pandas as pd
import diasuteis

alunos = [
    {
        'Nome',
        'Data Inicial',
    }
]


def interface_cadastro():
    st.title('Cadastrar Novo Aluno')
    name = st.text_input('Nome do Aluno')
    data_inicio = st.time_input('Data Inicial', value=str)
    if st.button('Cadastrar'):
        AgGrid(
            pd.DataFrame(alunos[name, data_inicio])
        )
