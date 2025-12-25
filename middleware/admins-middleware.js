const path = require('path');
const fs = require('fs');   
const bcrypy = require('bcrypt');

async function adminsMiddleware(req, res, next) {
    const { username, password } = req.query;

    if (!username || !password) {
        return res.status(401).json({ error: 'Username and password are required' });
    }

    try {
        const adminsFilePath = path.join(__dirname, '..', 'data', 'admins.json');
        const data = fs.readFileSync(adminsFilePath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];

        const admin = admins.find(admin => admin.username === username);
        if (!admin) {
            return res.status(403).json({ error: 'Invalid username or password' });
        }
        
        const isPasswordValid = await bcrypy.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.status(403).json({ error: 'Invalid username or password' });
        }

        next();
    } 
    catch (error) {
        res.status(500).json({ error: 'Error reading admins data' });
    }
}

module.exports = { adminsMiddleware };