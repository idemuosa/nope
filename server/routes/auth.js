const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Placeholder for Database (In production, use PostgreSQL/MongoDB)
const users = []; 

router.post('/register', async (req, res) => {
    const { username, password, companyId } = req.body;
    
    // Check if user exists in the specific company context
    if (users.find(u => u.username === username && u.companyId === companyId)) {
        return res.status(400).json({ error: "User already exists in this company" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: Date.now().toString(),
        username,
        password: hashedPassword,
        companyId: companyId || req.companyId
    };

    users.push(newUser);
    res.status(201).json({ message: "User registered successfully", companyId: newUser.companyId });
});

router.post('/login', async (req, res) => {
    const { username, password, companyId } = req.body;
    const user = users.find(u => u.username === username && u.companyId === companyId);

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ 
        id: user.id, 
        username: user.username, 
        companyId: user.companyId 
    }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '24h' });

    res.json({ token, user: { id: user.id, username: user.username, companyId: user.companyId } });
});

module.exports = router;
