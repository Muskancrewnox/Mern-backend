require("dotenv").config();
const express = require("express");
const ConnectToDatabase = require("./database");
const Blog = require("./model/blogmodel");
const app = express();
const fs = require('fs')
const cors = require('cors')
app.use(cors(
    {
        origin: [
            "http://localhost:5173",
            "http://localhost:5174",
            "https://mern-blog-sand-nu.vercel.app",
            "https://mern-blog-sand-nu.vercel.app/"
        ]
    }
))
app.use(express.json())
const { storage, multer } = require('./middleware/multerConfig')
const upload = multer({ storage: storage })
ConnectToDatabase();

app.get("/", (req, res) => {
    res.json({ message: "Hello World!" });
});
app.get("/health", (req, res) => {
    res.status(200).json({ message: "Server is healthy" });
});
app.get("/student", (req, res) => {
    res.json({ message: "Student data" });
});
app.post("/blog", upload.single("image"), async (req, res) => {
    console.log("Incoming body:", req.body);
    console.log("Incoming file:", req.file);

    const { title, subTitle, description } = req.body;
    const filename = req.file ? req.file.filename : undefined;

    if (!title || !subTitle || !description || !filename) {
        console.log("Validation failed! Values received:", { title, subTitle, description, filename });
        console.log("Received body keys:", Object.keys(req.body));
        return res.status(400).json({
            message: "All fields are required",
            missing: {
                title: !title ? "Missing or empty" : "OK",
                subTitle: !subTitle ? "Missing or empty" : "OK",
                description: !description ? "Missing or empty" : "OK",
                filename: !filename ? "Missing or empty" : "OK"
            },
            receivedBodyKeys: Object.keys(req.body)
        });
    }
    console.log(title);
    console.log(title, subTitle, description, filename);
    await Blog.create({
        title: title,
        subTitle: subTitle,
        description: description,
        image: filename,
    });
    res.status(200).json({ message: "blog data created successfully" });
});
app.get('/blog', async (req, res) => {
    const blogs = await Blog.find();
    res.status(200).json({
        message:
            "Blogs fetched successsfully        ",
        data: blogs

    });

})
app.get('/blog/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const blog = await Blog.findById(id);

        if (!blog) {
            return res.status(404).json({
                message: "blog not found"
            });
        }

        return res.status(200).json({
            message: "Blog found",
            data: blog
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(404).json({
                message: "blog not found"
            });
        }
        return res.status(500).json({
            message: "Internal server error",
            error: error.message
        });
    }
});
app.delete('/blog/:id', async (req, res) => {
    const id = req.params.id
    const blog = await Blog.findById(id)
    const imageName = blog.image
    fs.unlink(`storage/${imageName}`, (err) => {
        if (err) {
            console.log(err)
        }
        else {
            console.log("File deleted successfully")
        }
    })
    const blogs = await Blog.findByIdAndDelete(id)
    return res.status(200).json({
        message: "deleted successfully"
    })

})
app.patch('/blog/:id', upload.single('image'), async (req, res) => {
    const id = req.params.id;
    let imageName;

    const { title, subTitle, description } = req.body
    if (req.file) {
        imageName = req.file.filename
        const blog = await Blog.findById(id)
        const oldimageName = blog.image
        fs.unlink(`storage/${oldimageName}`, (err) => {
            if (err) {
                console.log(err)
            }
            else {
                console.log("File deleted successfully")
            }
        })
    }
    await Blog.findByIdAndUpdate(id, {

        title: title,
        subTitle: subTitle,
        description: description,
        image: imageName
    })
    return res.status(200).json({
        message: "updates successfully"
    })
})

app.use("/storage", express.static("./storage"));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
});

// mongodb+srv://muskanagrawal614:<db_password>@cluster0.2inxx.mongodb.net/?appName=Cluster0