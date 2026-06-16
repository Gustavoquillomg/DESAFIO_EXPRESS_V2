const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = 3000;

const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.log('Erro ao conectar ao banco.');
    } else {
        console.log('Banco conectado.');
    }
});

db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        preco REAL NOT NULL
    )
`);
app.get('/', (req, res) => {

    db.all('SELECT * FROM produtos', [], (err, rows) => {

        if (err) {
            return res.send('Erro ao carregar os dados.');
        }

        let tabela = '';

        if (rows.length === 0) {
            tabela = '<p>Nenhum produto cadastrado.</p>';
        } else {

            tabela = `
                <table>
                    <tr>
                        <th>ID</th>
                        <th>Produto</th>
                        <th>Preço</th>
                    </tr>

                    ${rows.map(produto => `
                        <tr>
                            <td>${produto.id}</td>
                            <td>${produto.nome}</td>
                            <td>R$ ${produto.preco.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </table>
            `;
        }

        res.send(`
        <!DOCTYPE html>
        <html lang="pt-br">
        <head>
            <meta charset="UTF-8">
            <title>Sistema de Produtos</title>

            <style>
                body{
                    font-family: Arial, sans-serif;
                    margin: 20px;
                }

                h1{
                    text-align: center;
                }

                p{
                    text-align: center;
                }

                .info{
                    text-align: center;
                    margin: 20px;
                }

                .botoes{
                    text-align: center;
                    margin-bottom: 20px;
                }

                button{
                    padding: 10px 15px;
                    border: none;
                    color: white;
                    cursor: pointer;
                    margin: 5px;
                }

                .poucos{
                    background-color: green;
                }

                .muitos{
                    background-color: blue;
                }

                .limpar{
                    background-color: red;
                }

                table{
                    width: 100%;
                    border-collapse: collapse;
                }

                th, td{
                    border: 1px solid black;
                    padding: 8px;
                    text-align: center;
                }

                th{
                    background-color: lightgray;
                }
            </style>
        </head>

        <body>

            <h1>Sistema de Produtos</h1>

            <p>Projeto utilizando Express e SQLite3</p>

            <div class="info">
                Produtos cadastrados: <b>${rows.length}</b>
            </div>

            <div class="botoes">

                <a href="/popular-poucos">
                    <button class="poucos">Popular Poucos</button>
                </a>

                <a href="/popular-muitos">
                    <button class="muitos">Popular Muitos</button>
                </a>

                <a href="/limpar-banco">
                    <button class="limpar">Limpar Banco</button>
                </a>

            </div>

            ${tabela}

        </body>
        </html>
        `);

    });

});

app.get('/popular-poucos', (req, res) => {

    const stmt = db.prepare(
        'INSERT INTO produtos (nome, preco) VALUES (?, ?)'
    );

    stmt.run('Caderno', 20.00);
    stmt.run('Caneta', 3.50);

    stmt.finalize();

    res.send(`
        <h1>Popular Poucos</h1>
        <p>2 produtos foram adicionados.</p>
        <a href="/">Voltar</a>
    `);
});

app.get('/popular-muitos', (req, res) => {

    const stmt = db.prepare(
        'INSERT INTO produtos (nome, preco) VALUES (?, ?)'
    );

    for (let i = 1; i <= 15; i++) {
        stmt.run('Produto ' + i, i * 10);
    }

    stmt.finalize();

    res.send(`
        <h1>Popular Muitos</h1>
        <p>15 produtos foram adicionados.</p>
        <a href="/">Voltar</a>
    `);
});

app.get('/limpar-banco', (req, res) => {

    db.run('DELETE FROM produtos', (err) => {

        if (err) {
            return res.send('Erro ao limpar o banco.');
        }

        res.send(`
            <h1>Banco Limpo</h1>
            <p>Todos os registros foram removidos.</p>
            <a href="/">Voltar</a>
        `);

    });

});

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});