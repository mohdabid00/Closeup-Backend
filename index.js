require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// const connectDB = require('./config/db');
const connection = require("./db");

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// connectDB();
connection();

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', require('./src/routes/authRoutes'));
app.use('/devices', require('./src/routes/deviceRoutes'));
app.use('/proximity', require('./src/routes/proximityRoutes'));

// 404 fallback
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));