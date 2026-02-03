const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const tareasPath = path.join(__dirname, 'tareas.json');
const usuariosPath = path.join(__dirname, 'usuarios.json');
const SECRET = "secreto_ultra_seguro";

async function leerJSON(ruta) {
    try {
        const data = await fs.readFile(ruta, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function guardarJSON(ruta, data) {
    await fs.writeFile(ruta, JSON.stringify(data, null, 2));
}

function verificarToken(req, res, next) {
    const header = req.headers['authorization'];
    const token = header && header.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token requerido' });

    try {
        req.usuario = jwt.verify(token, SECRET);
        next();
    } catch {
        res.status(403).json({ error: 'Token inválido' });
    }
}

// REGISTRO
app.post('/register', async (req, res) => {
    const { email, password } = req.body;
    const usuarios = await leerJSON(usuariosPath);

    if (usuarios.find(u => u.email === email))
        return res.status(400).json({ error: 'Usuario ya existe' });

    const hash = await bcrypt.hash(password, 10);
    usuarios.push({ id: Date.now(), email, password: hash });

    await guardarJSON(usuariosPath, usuarios);
    res.json({ mensaje: 'Usuario registrado' });
});

// LOGIN
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const usuarios = await leerJSON(usuariosPath);
    const usuario = usuarios.find(u => u.email === email);

    if (!usuario || !(await bcrypt.compare(password, usuario.password)))
        return res.status(400).json({ error: 'Credenciales incorrectas' });

    const token = jwt.sign({ id: usuario.id }, SECRET, { expiresIn: '1h' });
    res.json({ token });
});

// OBTENER TAREAS
app.get('/tareas', verificarToken, async (req, res) => {
    const tareas = await leerJSON(tareasPath);
    res.json(tareas);
});

// CREAR TAREA
app.post('/tareas', verificarToken, async (req, res) => {
    const { titulo } = req.body;
    if (!titulo) return res.status(400).json({ error: 'Título obligatorio' });

    const tareas = await leerJSON(tareasPath);
    const nueva = { id: Date.now(), titulo, completada: false };
    tareas.push(nueva);

    await guardarJSON(tareasPath, tareas);
    res.json(nueva);
});

// EDITAR
app.put('/tareas/:id', verificarToken, async (req, res) => {
    const tareas = await leerJSON(tareasPath);
    const tarea = tareas.find(t => t.id == req.params.id);
    if (!tarea) return res.status(404).json({ error: 'No encontrada' });

    if (req.body.titulo !== undefined) tarea.titulo = req.body.titulo;
    if (req.body.completada !== undefined) tarea.completada = req.body.completada;

    await guardarJSON(tareasPath, tareas);
    res.json(tarea);
});

// ELIMINAR
app.delete('/tareas/:id', verificarToken, async (req, res) => {
    let tareas = await leerJSON(tareasPath);
    tareas = tareas.filter(t => t.id != req.params.id);

    await guardarJSON(tareasPath, tareas);
    res.json({ mensaje: 'Eliminada' });
});

app.listen(3000, () => console.log(" Servidor conectado en puerto 3000"));
