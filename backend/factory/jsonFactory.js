import fs from 'fs';

export const createJsonFileHandler = (filePath) => {
    const read = () => {
        try {
            const data = fs.readFileSync(filePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') {
                console.log(`Arquivo ${filePath} não encontrado. Criando novo...`);
                write([]);
                return [];
            }
            console.error('Erro ao ler arquivo JSON:', error);
            return [];
        }
    };

    const write = (data) => {
        try {
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            console.error('Erro ao salvar arquivo JSON:', error);
            return false;
        }
    };

    return { read, write };
};