const mongoose = require("mongoose");


const Schema = mongoose.Schema

const blogSchema = new Schema({
    title: {
        type: String,

        unique: true,
    },
    subTitle: String,
    description: String,
    image: String,
})
const Blog = mongoose.model('Blog', blogSchema);

module.exports = Blog