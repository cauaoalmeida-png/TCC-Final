const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // No XAMPP a senha padrão é vazia
    database: 'factorytrack_db' // O nome do banco que criamos no phpMyAdmin
});

db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados local (XAMPP):', err);
        return;
    }
    console.log('✅ Conectado ao banco de dados XAMPP (Local) com sucesso!');
});

// Rota para cadastrar SETOR (Com Rastreadores)
app.post('/cadastrar-setor', (req, res) => {
    // 1. O rastreador avisa que o site chamou a rota
    console.log('🚨 ALERTA: O Front-end chamou o Back-end!');
    
    // 2. O rastreador mostra exatamente o que chegou do site
    console.log('📦 Dados recebidos do site:', req.body);

    const { nome_setor, responsavel } = req.body;
    const sql = 'INSERT INTO setores (nome_setor, responsavel) VALUES (?, ?)';
    
    db.query(sql, [nome_setor, responsavel], (err, result) => {
        if (err) {
            console.log('❌ Erro na hora de salvar no MySQL:', err);
            return res.status(500).send('Erro ao cadastrar setor');
        }
        console.log('✅ Setor salvo no banco de dados com sucesso!');
        res.status(201).send('Setor cadastrado!');
    });
});

// Rota para cadastrar MÁQUINA
app.post('/cadastrar-maquina', (req, res) => {
    const { nome_maquina, setor_associado, numero_serie } = req.body;
    const sql = 'INSERT INTO maquinas (nome_maquina, setor_associado, numero_serie) VALUES (?, ?, ?)';
    db.query(sql, [nome_maquina, setor_associado, numero_serie], (err, result) => {
        if (err) return res.status(500).send('Erro ao cadastrar máquina');
        res.status(201).send('Máquina cadastrada!');
    });
});

// Rota para BUSCAR todos os setores cadastrados
app.get('/setores', (req, res) => {
    const sql = 'SELECT * FROM setores';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send('Erro ao buscar setores');
        res.status(200).json(results); // Envia a lista em formato JSON para o site
    });
});

// Rota para BUSCAR todas as máquinas cadastradas
app.get('/maquinas', (req, res) => {
    const sql = 'SELECT * FROM maquinas';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send('Erro ao buscar máquinas');
        res.status(200).json(results); // Envia a lista em formato JSON para o site
    });
});

// ==========================================
// ROTAS DO ESTOQUE
// ==========================================

// 1. BUSCAR todas as peças
app.get('/pecas', (req, res) => {
    const sql = 'SELECT * FROM pecas';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send('Erro ao buscar estoque');
        res.status(200).json(results);
    });
});

// 2. CADASTRAR nova ocorrência (Atualizada para suportar Checklists)
app.post('/cadastrar-ocorrencia', (req, res) => {
    const { data, setor, maquina, tipo, operador, turno, descricao, status, resolucao, itensChecklist } = req.body;
    
    // Transforma a lista de itens do checklist em texto para salvar no MySQL
    const itensString = itensChecklist ? JSON.stringify(itensChecklist) : null;

    const sql = 'INSERT INTO ocorrencias (data, setor, maquina, tipo, operador, turno, descricao, status, resolucao, itensChecklist) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [data, setor, maquina, tipo, operador, turno, descricao, status, resolucao, itensString], (err, result) => {
        if (err) return res.status(500).send('Erro ao registrar ocorrência/checklist');
        res.status(201).send('Registrado com sucesso!');
    });
});

// 3. ATUALIZAR a quantidade (Usar ou Repor)
app.put('/atualizar-peca/:id', (req, res) => {
    const { id } = req.params;
    const { qtd } = req.body;
    const sql = 'UPDATE pecas SET qtd = ? WHERE id = ?';
    db.query(sql, [qtd, id], (err, result) => {
        if (err) return res.status(500).send('Erro ao atualizar quantidade');
        res.status(200).send('Estoque atualizado!');
    });
});

// 4. DELETAR uma peça
app.delete('/deletar-peca/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM pecas WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).send('Erro ao deletar peça');
        res.status(200).send('Peça deletada!');
    });
});


// 1. Deletar Setor
app.delete('/deletar-setor/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM setores WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).send('Erro ao deletar setor');
        res.status(200).send('Setor deletado com sucesso!');
    });
});

// 2. Deletar Máquina
app.delete('/deletar-maquina/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM maquinas WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).send('Erro ao deletar máquina');
        res.status(200).send('Máquina deletada com sucesso!');
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});