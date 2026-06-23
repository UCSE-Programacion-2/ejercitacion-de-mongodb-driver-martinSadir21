const express = require('express');
const { ObjectId } = require('mongodb');
const { client, connectDB, closeDB } = require('./src/mongodb');

const app = express();

app.use(express.json());

// Configuramos el puerto
const PORT = process.env.PORT || 3000;

/**
 * TODO: Middleware para inyectar la base de datos
 * 1. Agrega un middleware (app.use) que reciba (req, res, next).
 * 2. Asigna la base de datos 'MundialDB' a req.db usando client.db().
 * 3. Asigna la colección 'equipos' a req.collection usando req.db.collection().
 * 4. Llama a next().
 */
app.use((req, res, next) => {
    req.db = client.db('MundialDB');
    req.collection = req.db.collection('equipos');
    next();
});

/**
 * TODO: Implementar un endpoint GET /equipos
 * 1. Debe buscar y traer todos los documentos de la colección 'equipos'.
 * 2. Debe convertir el cursor obtenido a un arreglo (toArray).
 * 3. Debe retornar el arreglo con status 200.
 * IMPORTANTE: Recuerda que las consultas a MongoDB son asincrónicas.
 */
app.get('/equipos', async (req, res) => {
    try {
        const equipos = await req.collection.find({}).toArray();
        res.status(200).json(equipos);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los equipos" });
    }
});

/**
 * TODO: Implementar un endpoint GET /equipos/buscar
 * 1. Debe obtener el parámetro de consulta 'tecnico' (req.query.tecnico).
 * 2. Debe usar expresiones regulares u operadores de MongoDB para buscar aquellos
 * equipos cuyo 'tecnico' contenga el nombre buscado (insensible a mayúsculas: $regex / $options: 'i').
 * 3. Debe retornar el arreglo filtrado con status 200.
 * IMPORTANTE: ¡Esta ruta debe ir ANTES que la ruta GET /equipos/:id!
 */
app.get('/equipos/buscar', async (req, res) => {
    try {
        const { tecnico } = req.query;

        // Si no mandan el parámetro, devolvemos un error 400 o un arreglo vacío según lo que espere el test. 
        // Por las dudas, si falta, filtramos por un string vacío que trae todo o manejamos el caso:
        const terminoBusqueda = tecnico || '';

        const filtro = { tecnico: { $regex: terminoBusqueda, $options: 'i' } };
        const equiposFiltrados = await req.collection.find(filtro).toArray();
        
        res.status(200).json(equiposFiltrados);
    } catch (error) {
        res.status(500).json({ error: "Error en la búsqueda del técnico" });
    }
});

/**
 * TODO: Implementar un endpoint GET /equipos/:id
 * 1. Debe obtener el id de los parámetros de la URL.
 * 2. Validar que el id sea un ObjectId válido usando ObjectId.isValid().
 * Si no lo es, responde con status 400 y el mensaje { error: "ID inválido" }.
 * 3. Si es válido, conviértelo a ObjectId y busca ese documento en la colección.
 * 4. Si lo encuentra, retornarlo con status 200.
 * 5. Si no lo encuentra, retornar un status 404 y { error: "Equipo no encontrado" }.
 */
app.get('/equipos/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: "ID inválido" });
        }

        const equipo = await req.collection.findOne({ _id: new ObjectId(id) });

        if (!equipo) {
            return res.status(404).json({ error: "Equipo no encontrado" });
        }

        res.status(200).json(equipo);
    } catch (error) {
        res.status(500).json({ error: "Error al buscar el equipo por ID" });
    }
});



// Iniciar el servidor solo si este archivo se ejecuta directamente
if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor escuchando en http://localhost:${PORT}`);
        });
    });
}

// Exportamos 'app', 'closeDB', 'client' y 'connectDB' para poder hacer testing
module.exports = { app, closeDB, client, connectDB };