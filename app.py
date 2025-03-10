import streamlit as st
from calculatecadastro.page import interface_cadastro

st.set_page_config(page_title='Controle de Estágio')


def main():

    st.header('Controle de Estágio')

    menu_option = st.sidebar.selectbox(
        'Selecione uma opção',
        options=['Calcular Data(cadastro)',
                 'Adicionar Feriados'],
    )

    if menu_option == 'Calcular Data(cadastro)':
        st.write('Calcular Data(cadastro)')
        interface_cadastro()

    if menu_option == 'Adicionar Feriados':
        st.write('Adicionar Feriados')


if __name__ == '__main__':
    main()
