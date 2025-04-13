import streamlit as st
from calculatecadastro.page import interface_cadastro
from calculatecadastro.page import interface_addholidays

st.set_page_config(page_title='Controle de Estágio')


def main():

    st.header('Controle de Estágio')

    menu_option = st.sidebar.selectbox(
        'Selecione uma opção',
        options=['Calcular Data(cadastro)',
                 'Adicionar Feriados'],
    )

    if menu_option == 'Calcular Data(cadastro)':
        interface_cadastro()

    if menu_option == 'Adicionar Feriados':
        interface_addholidays()


if __name__ == '__main__':
    main()