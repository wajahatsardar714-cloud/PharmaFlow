require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const { startExpiryJob } = require('./utils/expiryJob');

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log('Connected to MongoDB');
    startExpiryJob();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch(err => {
    console.error('Failed to connect to MongoDB', err);
});
