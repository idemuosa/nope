// Simple In-memory DB with persistence simulation
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data.json');

let db = {
    users: [],
    messages: [],
    posts: [],
    comments: [],
    reactions: []
};

// Initialize or Load
if (fs.existsSync(DB_PATH)) {
    try {
        db = JSON.parse(fs.readFileSync(DB_PATH));
    } catch (e) {
        console.error("DB Corrupt, resetting");
    }
}

const save = () => {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
};

module.exports = {
    get: (key) => db[key],
    add: (key, item) => {
        db[key].push(item);
        save();
        return item;
    },
    update: (key, id, updates) => {
        const idx = db[key].findIndex(i => i.id === id);
        if (idx !== -1) {
            db[key][idx] = { ...db[key][idx], ...updates };
            save();
        }
    },
    delete: (key, id) => {
        db[key] = db[key].filter(i => i.id !== id);
        save();
    }
};
