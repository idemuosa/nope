const express = require('express');
const router = express.Router();

router.get('/stats', (req, res) => {
    // In production, fetch these from DB using req.companyId
    res.json({
        totalMessages: 12450,
        activeUsers: 84,
        avgResponseTime: "2.4m",
        engagementRate: "88%",
        msgStats: [
            { date: '2026-03-20', count: 450 },
            { date: '2026-03-21', count: 680 },
            { date: '2026-03-22', count: 520 },
            { date: '2026-03-23', count: 940 },
            { date: '2026-03-24', count: 1200 }
        ],
        topUsers: [
            { username: 'Alice', num_messages: 120 },
            { username: 'Bob', num_messages: 95 },
            { username: 'Charlie', num_messages: 88 }
        ],
        systemHealth: {
            dbLoad: 12,
            storage: 45
        }
    });
});

module.exports = router;
