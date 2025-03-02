import streamlit as st

st.set_page_config(page_title='Controle de Estágio')


def main():

    st.header('Controle de Estágio')

    menu_option = st.sidebar.selectbox(
        'Selecione uma opção'
        ['Calcular Data(cadastro)',
         'Adicionar Feriados']
    )

    if menu_option == 'Calcular Data(cadastro)':
        st.write('Calcular Data(cadastro)')

    if menu_option == 'Adicionar Feriados':
        st.write('Adicionar Feriados')
