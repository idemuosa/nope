const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');

// Configure Multer for uploads
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, 'post-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// In-memory post storage (for demo, sync with Django for production)
const posts = [
    { id: 1, user: 'Admin', caption: 'Welcome to the new platform!', image: 'https://via.placeholder.com/600x400', likes: 5, comments: [] }
];

router.get('/', (req, res) => {
    res.json(posts);
});

router.post('/', upload.single('image'), (req, res) => {
    const { caption, userId } = req.body;
    const newPost = {
        id: Date.now(),
        user: userId || 'Anonymous',
        caption,
        image: req.file ? `http://localhost:4000/uploads/${req.file.filename}` : null,
        likes: 0,
        comments: [],
        createdAt: new Date()
    };
    posts.unshift(newPost);
    res.status(201).json(newPost);
});

module.exports = router;
