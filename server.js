const express = require("express");
const multer = require("multer");
const xml2js = require("xml2js");
const fs = require("fs");
const cors = require("cors");

const app = express();

// Permite conexión desde otros dominios (Vercel)
app.use(cors());
app.use(express.static("public"));

// Configuración para subir archivos
const upload = multer({ dest: "uploads/" });

// Ruta principal de prueba
app.get("/", (req, res) => {
    res.send("PlaniAPP Backend activo");
});

// Ruta para recibir XML
app.post("/upload", upload.single("file"), (req, res) => {

    if (!req.file) {
        return res.status(400).json({ error: "No se subió archivo" });
    }

    const xmlFile = fs.readFileSync(req.file.path, "utf8");

    xml2js.parseString(xmlFile, (err, result) => {

        if (err) {
            return res.status(500).json({ error: "Error procesando XML" });
        }

        try {

            const project = result.Project;

            const responseData = {
                nombreProyecto: project.Name?.[0] || "No definido",
                fechaInicio: project.StartDate?.[0] || "No definida",
                fechaFin: project.FinishDate?.[0] || "No definida"
            };

            res.json(responseData);

        } catch (error) {
            res.status(500).json({ error: "Estructura XML inesperada" });
        }

    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});