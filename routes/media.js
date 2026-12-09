const express = require("express");
const upload = require("../middlewares/multer");
const uploadMedia = require("../controllers/mediaController");

const mediaUploadRouter = express.Router();

mediaUploadRouter.post("/upload", upload.single("media"), uploadMedia);

module.exports = mediaUploadRouter;
