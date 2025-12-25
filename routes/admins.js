const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');   

const bcrypy = require('bcrypt');

const filePath = path.join(__dirname, '..', 'data', 'admins.json');

router.get('/', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        if (!data) {
            return res.json([]);
        }
        else {
            const admins = JSON.parse(data);
            res.status(200).json(admins);
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Error reading admins data' });
    }
});

router.get('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];
        const admin = admins.find(admin => admin.id === req.params.id);
        if (!admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        res.status(200).json(admin);
    }
    catch (error) {
        res.status(500).json({ error: 'Error reading admins data' });
    }
});

router.post('/', async (req, res,) => {
    const newAdmin = req.body;
    if (!newAdmin || !newAdmin.id?.trim() || !newAdmin.name?.trim() || !newAdmin.username?.trim() || !newAdmin.password?.trim()) {
        return res.status(400).json({ error: 'Missing required admin fields' });
    }
    if (newAdmin.password.length < 6){
        return res.status(400).json({ error: 'Password must be a string with at least 6 characters' });
    }
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];

        if (admins.find(admin => admin.id === newAdmin.id)) {
            return res.status(409).json({ error: 'Admin with this ID already exists' });
        }
        if (admins.find(admin => admin.username === newAdmin.username)) {
            return res.status(409).json({ error: 'Admin with this username already exists' });
        }

        const hashedPassword = await bcrypy.hash(newAdmin.password, 10);
        newAdmin.password = hashedPassword;

        admins.push(newAdmin);

        fs.writeFileSync(filePath, JSON.stringify(admins));
        res.status(201).json(newAdmin);
    } 
    catch (error) {
        res.status(500).json({ error: 'failed saving admin data' });
    }
});

router.put('/:id', async (req, res) => {
    const updatedAdmin = req.body;
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];
        const adminIndex = admins.findIndex(admin => admin.id === req.params.id);
        if (adminIndex === -1) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        if (updatedAdmin.password) {
            if (updatedAdmin.password.length < 6){
                return res.status(400).json({ error: 'Password must be a string with at least 6 characters' });
            }
            updatedAdmin.password = await bcrypy.hash(updatedAdmin.password, 10);
        }

        admins[adminIndex] = { ...admins[adminIndex], ...updatedAdmin };

        fs.writeFileSync(filePath, JSON.stringify(admins));
        res.status(200).json(admins[adminIndex]);
    } 
    catch (error) {
        res.status(500).json({ error: 'failed updating admin data' });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const admins = data ? JSON.parse(data) : [];
        const adminIndex = admins.findIndex(admin => admin.id === req.params.id);

        if (adminIndex === -1) {
            return res.status(404).json({ error: 'Admin not found' });
        }
        const deletedAdmin = admins.splice(adminIndex, 1)[0];

        fs.writeFileSync(filePath, JSON.stringify(admins));
        res.status(200).json({ message: 'Admin deleted successfully' , adminId: deletedAdmin});
    } 
    catch (error) {
        res.status(500).json({ error: 'failed deleting admin data' });
    }
});

module.exports = router;