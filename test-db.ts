import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testDatabase() {
    try {
        console.log('Testando conexão com o Banco de Dados...');

        // Tentar buscar usuários para ver se a tabela existe
        const users = await prisma.user.findMany({ take: 2 });

        console.log(`Conexão bem sucedida! Encontrados ${users.length} usuários.`);

        if (users.length > 0) {
            console.log('Exemplo dos dados salvos no seu painel:');
            console.log(`- ${users[0].name} (${users[0].email}) - Role: ${users[0].role}`);
        } else {
            console.log('O banco de dados está vazio. Criando um usuário de teste...');

            const testUser = await prisma.user.create({
                data: {
                    name: 'Usuário Teste DB',
                    email: 'teste.db@bicocerto.com',
                    password: 'hashed_password_mock',
                    phone: '(11) 90000-0000',
                    role: 'CONTRATANTE',
                    status: 'ACTIVE'
                }
            });
            console.log('✓ Usuário inserido com sucesso:');
            console.log(testUser);
        }
    } catch (error) {
        console.error('Erro na conexão com o banco de dados:', error);
    } finally {
        await prisma.$disconnect();
    }
}

testDatabase();
