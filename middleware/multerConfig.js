const multer = require("multer");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './storage')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "Muskan" + file.originalname);
    }
})
module.exports =
    { multer, storage }