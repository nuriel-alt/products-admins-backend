const path = require('path');
const fs = require('fs');  

function checkFilesMiddleware(req, res, next) {
    const productsFilePath = path.join(__dirname, '..', 'data', 'products.json');
    const adminsFilePath = path.join(__dirname, '..', 'data', 'admins.json');

    if (!fs.existsSync(productsFilePath)) {
        fs.writeFileSync(productsFilePath, '[]', 'utf-8');
    }

    if (!fs.existsSync(adminsFilePath)) {
        fs.writeFileSync(adminsFilePath, '[]', 'utf-8');
    }

    next();
}  

module.exports = { checkFilesMiddleware };