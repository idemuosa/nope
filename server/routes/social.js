const express = require('express');
const router = express.Router();
const db = require('../services/db');

// --- Comments ---
router.post('/comments', (req, res) => {
    const { postId, text, userId } = req.body;
    const comment = db.add('comments', {
        id: Date.now(),
        postId,
        userId,
        text,
        createdAt: new Date()
    });
    res.json(comment);
});

router.delete('/comments/:id', (req, res) => {
    db.delete('comments', parseInt(req.params.id));
    res.sendStatus(204);
});

// --- Reactions ---
router.post('/reactions', (req, res) => {
    const { targetId, targetType, emoji, userId } = req.body; // targetType: 'post' or 'msg'
    
    // Toggle logic
    const existing = db.get('reactions').find(r => r.targetId === targetId && r.userId === userId);
    if (existing) {
        if (existing.emoji === emoji) {
            db.delete('reactions', existing.id);
            return res.json({ status: 'removed' });
        } else {
            db.update('reactions', existing.id, { emoji });
            return res.json({ status: 'updated', emoji });
        }
    }
    
    const reaction = db.add('reactions', {
        id: Date.now(),
        targetId,
        targetType,
        emoji,
        userId
    });
    res.json(reaction);
});

module.exports = router;
