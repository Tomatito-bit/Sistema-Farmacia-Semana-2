const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 LOG GENERAL
app.use((req, res, next) => {
    console.log(`📡 ${req.method} ${req.url}`);
    next();
});

// 🔥 CONEXIÓN
const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "farmacia_florencia",
    password: "1234",
    port: 5433
});

// =====================
// TEST
// =====================
app.get("/", async (req, res) => {
    try {
        await pool.query("SELECT NOW()");
        res.send("Conectado a PostgreSQL 🚀");
    } catch (error) {
        res.send("Error conexión ❌");
    }
});

// =====================
// LOGIN
// =====================
app.post("/login", async (req, res) => {

    const { usuario, password } = req.body;

    console.log("🔐 Intento de login:", usuario);

    try {
        const result = await pool.query(
            "SELECT * FROM usuarios WHERE usuario=$1 AND password=$2",
            [usuario, password]
        );

        if(result.rows.length > 0){
            console.log("✅ LOGIN CORRECTO");

            res.json({
                success:true,
                rol: result.rows[0].rol
            });

        }else{
            console.log("❌ LOGIN FALLIDO");
            res.json({ success:false });
        }

    } catch (error) {
        console.log("💥 ERROR LOGIN:", error);
        res.status(500).send("Error servidor");
    }
});

// =====================
// REGISTRAR USUARIO
// =====================
app.post("/usuarios", async (req, res) => {

    const { usuario, password, nombre } = req.body;

    try {

        console.log("👤 Registro:", usuario);

        if(!/^[0-9]{8}$/.test(password)){
            return res.json({
                success:false,
                mensaje:"Contraseña debe ser 8 números"
            });
        }

        const existe = await pool.query(
            "SELECT * FROM usuarios WHERE usuario=$1",
            [usuario]
        );

        if(existe.rows.length > 0){
            return res.json({
                success:false,
                mensaje:"Usuario ya existe"
            });
        }

        await pool.query(
            "INSERT INTO usuarios(usuario,password,nombre,rol) VALUES($1,$2,$3,'empleado')",
            [usuario,password,nombre]
        );

        res.json({ success:true });

    } catch (error) {
        console.log("💥 ERROR REGISTRO:", error);
        res.status(500).send("Error servidor");
    }
});

// =====================
// OBTENER USUARIOS
// =====================
app.get("/usuarios", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, usuario, nombre, rol FROM usuarios ORDER BY id"
        );
        res.json(result.rows);
    } catch (error) {
        console.log("💥 ERROR USUARIOS:", error);
        res.status(500).send("Error servidor");
    }
});

// =====================
// ELIMINAR USUARIO
// =====================
app.delete("/usuarios/:id", async (req, res) => {

    const { id } = req.params;

    try {
        await pool.query(
            "DELETE FROM usuarios WHERE id=$1",
            [id]
        );

        res.json({ success:true });
    } catch (error) {
        console.log("💥 ERROR ELIMINAR:", error);
        res.status(500).send("Error servidor");
    }
});

// =====================
// EDITAR USUARIO
// =====================
app.put("/usuarios/:id", async (req, res) => {

    const { id } = req.params;
    const { usuario, nombre, rol } = req.body;

    try {
        await pool.query(
            "UPDATE usuarios SET usuario=$1, nombre=$2, rol=$3 WHERE id=$4",
            [usuario, nombre, rol, id]
        );

        res.json({ success:true });

    } catch (error) {
        console.log("💥 ERROR EDITAR:", error);
        res.status(500).send("Error servidor");
    }
});

// =====================
// INVENTARIO
// =====================

// 🔹 OBTENER
app.get("/inventario", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM inventario ORDER BY nombre ASC"
        );
        res.json(result.rows);
    } catch (error) {
        console.log("💥 ERROR INVENTARIO:", error);
        res.status(500).send("Error servidor");
    }
});

// 🔹 REGISTRAR
app.post("/inventario", async (req, res) => {

    const { codigo, nombre, precio, lote, caducidad, cantidad } = req.body;

    try {

        if(!codigo || !nombre || !precio){
            return res.json({
                success:false,
                mensaje:"Campos incompletos"
            });
        }

        const existe = await pool.query(
            "SELECT * FROM inventario WHERE codigo=$1",
            [codigo]
        );

        if(existe.rows.length > 0){
            return res.json({
                success:false,
                mensaje:"Código ya existe"
            });
        }

        await pool.query(
            `INSERT INTO inventario 
            (codigo,nombre,precio,lote,caducidad,cantidad)
            VALUES ($1,$2,$3,$4,$5,$6)`,
            [codigo,nombre,precio,lote,caducidad,cantidad]
        );

        res.json({ success:true });

    } catch (error) {
        console.log("💥 ERROR INSERT:", error);
        res.status(500).send("Error servidor");
    }
});

// 🔹 ELIMINAR
app.delete("/inventario/:codigo", async (req, res) => {

    const { codigo } = req.params;

    try {
        await pool.query(
            "DELETE FROM inventario WHERE codigo=$1",
            [codigo]
        );

        res.json({ success:true });

    } catch (error) {
        console.log("💥 ERROR DELETE:", error);
        res.status(500).send("Error servidor");
    }
});

// 🔹 ACTUALIZAR
app.put("/inventario/:codigo", async (req, res) => {

    const { codigo } = req.params;
    const { nombre, precio, lote, caducidad, cantidad } = req.body;

    try {

        const actual = await pool.query(
            "SELECT * FROM inventario WHERE codigo=$1",
            [codigo]
        );

        if(actual.rows.length === 0){
            return res.json({ success:false });
        }

        const viejo = actual.rows[0];

        await pool.query(
            `UPDATE inventario 
             SET nombre=$1, precio=$2, lote=$3, caducidad=$4, cantidad=$5 
             WHERE codigo=$6`,
            [
                nombre || viejo.nombre,
                precio || viejo.precio,
                lote || viejo.lote,
                caducidad || viejo.caducidad,
                cantidad || viejo.cantidad,
                codigo
            ]
        );

        res.json({ success:true });

    } catch (error) {
        console.log("💥 ERROR UPDATE:", error);
        res.status(500).send("Error servidor");
    }
});

// =====================
// VENTAS
// =====================

// 🔹 REGISTRAR VENTA
app.post("/ventas", async (req, res) => {

    const { producto, precio } = req.body;

    try {

        await pool.query(
            "INSERT INTO ventas (producto, precio) VALUES ($1,$2)",
            [producto, precio]
        );

        res.json({ success: true });

    } catch (error) {
        console.error(error);
        res.status(500).send("Error servidor");
    }

});

// 🔹 OBTENER VENTAS
app.get("/ventas", async (req, res) => {

    try {

        const result = await pool.query(
            "SELECT * FROM ventas ORDER BY id DESC"
        );

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).send("Error servidor");
    }

});

// =====================
// SERVIDOR
// =====================
app.listen(3000, ()=>{
    console.log("🚀 Servidor corriendo en http://localhost:3000");
});