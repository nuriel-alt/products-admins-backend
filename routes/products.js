const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');  
const filePath = path.join(__dirname, '..', 'data', 'products.json');

router.get('/', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        if (!data) {
            return res.json([]);
        }
        else {
            const products = JSON.parse(data);
            res.status(200).json(products);
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Error reading products data' });
    }
});

router.get('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const products = data ? JSON.parse(data) : [];
        const product = products.find(product => product.id === req.params.id);
        if (product) {
            res.status(200).json(product);
        } else {
            res.status(404).json({ error: 'Product not found' });
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Error reading products data' });
    }
});

router.post('/', (req, res) => {
    const newProduct = req.body;
    if (!newProduct || !newProduct.id?.trim() || !newProduct.name?.trim() || !newProduct.price || !newProduct.quantity || !newProduct.category?.trim()) {
        return res.status(400).json({ error: 'Missing required product fields' });
    }
    if (typeof newProduct.price !== 'number' || typeof newProduct.quantity !== 'number') {
        return res.status(400).json({ error: 'Price and quantity must be numbers' });
    }
    if (newProduct.price < 0 || newProduct.quantity < 0) {
        return res.status(400).json({ error: 'Price and quantity must be positive numbers' });
    }
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const products = data ? JSON.parse(data) : [];

        if (products.find(product => product.id === newProduct.id)) {
            return res.status(409).json({ error: 'Product with this ID already exists' });
        }

        products.push(newProduct);

        fs.writeFileSync(filePath, JSON.stringify(products));
        res.status(201).json(newProduct);
    } 
    catch (error) {
        res.status(500).json({ error: 'Error saving product data' });
    }
});

router.put('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const products = data ? JSON.parse(data) : [];

        const productIndex = products.findIndex(product => product.id === req.params.id);
        if (productIndex === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }

        products[productIndex] = { ...products[productIndex], ...req.body };

        fs.writeFileSync(filePath, JSON.stringify(products));
        res.status(200).json(products[productIndex]);
    } 
    catch (error) {
        res.status(500).json({ error: 'Error updating product data' });
    }
});

router.delete('/:id', (req, res) => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        const products = data ? JSON.parse(data) : [];

        const productIndex = products.findIndex(product => product.id === req.params.id);
        if (productIndex === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const deletedProduct = products.splice(productIndex, 1)[0];

        fs.writeFileSync(filePath, JSON.stringify(products));
        res.status(200).json({ message: 'Product deleted successfully', product: deletedProduct });
    }
    catch (error) {
        res.status(500).json({ error: 'Error deleting product data' });
    }
});

// למחיקה בשלב יותר מאוחר. כרגע נמצא בשביל בדיקה בפוסטמן
router.delete('/file', (req, res) => {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            res.status(200).json({ message: 'Products file deleted successfully' });
        } 
        else {
            res.status(404).json({ error: 'Products file not found' });
        }
    }
    catch (error) {
        res.status(500).json({ error: 'Error deleting products file' });
    }   
});

module.exports = router;