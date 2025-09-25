//Requisições 
const express = require('express'); //Framework HTTP (Servidor)
const sqlite3 = require('sqlite3').verbose(); //Banco de Dados
const helmet = require('helmet'); //Configura headers HTTP seguros (proteção basica contra XSS)
const rateLimit = require('express-rate-limit');//Limitações de requisições
const bcrypt = require('bcryptjs');//Hashing de senhas
const prompt = require('prompt-sync')();

const app = express(); //Crio uma variavel que armazena as funções do express
app.use(express.json());//Possibilita a leitura de arquivos tanto pelo computador quanto pelos humanos
app.use(helmet()); //Trago headers basico para dentro do servidor

let acesso = 0; //Contador de acessos a pagina

//Limitador de requisições para DDoS simples
const limiter = rateLimit({
    windowsMS: 1 * 60000,
    max: 100,
    message: "Voce está fazendo muitas requisições!"
});
app.use(limiter);

//Conectar ao SQlite
const db = new sqlite3.Database('db.sqlite', (err) => {
    if (err){
        console.log(err.message);
    }else{
        console.log("Conectado ao banco SQlite");
    }
});

//Criando tabela de usuário (Login)
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT 
)`);

async function adicionarUsuario(db) {
    try{
        let user = prompt("Digite o nome do usuario: ").toLowerCase();
        let password = prompt("Digite a senha do usuario: ");
        
        const hash = await bcrypt.hash(password, 10);

        await new Promise((resolve, reject) => {
            db.run("INSERT INTO users(username, password) VALUES (?,?)", [user, hash], function(err){
                if(err) reject(err);
                else resolve();
            });
        });
        console.log("Usuario adicionado com sucesso")
    }catch (err){
        console.log(`Erro ao adicionar usuario`, err.message);
    }
}

async function listarUsuario(db) {
    try{
        let senha = prompt("Digite a senha: ");

        if (senha === '12345'){ //Utilizar Criptogragia Assimetrica ou Simetrica
            const usuarios = await db.all("SELECT username FROM users", [], (err, usuarios) => {
                if(err){
                    console.log("erro");
                    return;
                }
                console.log("\n Lista de Usuarios");
                usuarios.forEach(r => {
                    console.log(r.username)
                })
        });
            
        }else{
            console.log("Erro ao acessar essa função")
        }
    }catch (err){
        console.log("Erro ao ler a lista", err.message)
    }
}


async function deletar(db) {
    try{
        let usuario = prompt("Digite o usuario").toLowerCase();
        await db.run("DELETE FROM users WHERE username = ?", [usuario]);
        console.log("Usuario removido com sucesso!");
    }catch (err){
        console.log("Erro ao deletar usuario", err.message)
    }
}

async function menu(db) {
    while(true){
        console.log("\n====Sistema de LOgin===")
        console.log("1 - Adicionar usuario");
        console.log("2 - Listar usuarios");
        console.log("3 - Deletar usuarios");
        console.log("5 - Sair");
        let opcao = prompt("Escolha uma opção: ");
        switch (opcao){
            case "1": await adicionarUsuario(db); break;
            case "2": await listarUsuario(db); break;
            case "3": await deletar(db); break;
            case "5": await console.log("Saindo..."); process.exit();
            default: console.log("Opção Invalida")
        }
    }setTimeout(() => menu(db), 500)
}
(async () =>{
    await menu(db);
})();