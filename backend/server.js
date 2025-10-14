const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');

app.use(cors());

const createUploadDirectory = (dir) => {
    if(!fs.existsSync(dir)) {
        fs.mkdirSync(dir, {recursive: true});
        console.log(`Diretório ${dir} criado automaticamente`);
    }
}

const fileFilter = (req, file, cd) => {
    if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
        cd(null, true);
    } else {
        cd(new Error('Tipo é inválido. Só pode ser enviado arquivos jpeg e png'), false);
    }
}

const max_file_size = 5 * 1024 * 1024;

app.get('/', (req, res) => {
    res.send(("Servirdor de upload rodando"))
});

app.listen(port, () => {
    console.log(`Servidor está rodando na porta: ${port}`)
});

const storage = multer.diskStorage({
    destination: function(req, file, cd){
        const uploadDiretory = 'upload/';
        createUploadDirectory(uploadDiretory);
        cd(null, uploadDiretory);
    },
    filename: function(req, file, cd) {
        cd(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: max_file_size,
        files: 10
    }
})

app.post('/upload', (req, res) => {
    upload.array('meusArquivos', 10)(req, res, function(err) {
        if(err instanceof multer.MulterError) {
            return res.status(400).send({
                message: `Erro do multer: ${err.code}.`,
                detail: "Verifique o tamanho do arquivo"
            });
        }

        if(err) {
            return res.status(400).send({
                message: err.message
            });
        }

        if(!req.files || req.files.length === 0) {
            return res.status(400).send("Nenhum arquivo foi enviado!");
        }

        res.json({
            message: "Upload realizado com sucesso!",
            fileCount: req.files.length,
            files: req.files.map(file => file.filename)
        });
    });
})