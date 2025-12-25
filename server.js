const express = require('express');
const app = express();
require('dotenv').config();
const { checkFilesMiddleware } = require('./middleware/check-files-middleware');
const { adminsMiddleware } = require('./middleware/admins-middleware');

const port = process.env.PORT || 3000;

app.use(express.json());
app.use(checkFilesMiddleware);

app.get('/api/status', (req, res) => {
  res.status(200).json({status: 'server is running' , message: 'OK'});
  console.log('req.body');
});

const productsRouter = require('./routes/products');

app.use('/api/products', (req, res, next) => { 
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
    return adminsMiddleware(req, res, next);
  }
  next();
});

app.use('/api/products', productsRouter);

const adminsRouter = require('./routes/admins');
app.use('/api/admins', adminsRouter);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

