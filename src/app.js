const express = require('express');
const { connectDB } = require('./config/database');
const { User } = require('./model/user');

const app = express();
app.use(express.json());

// CRUD Operations

// Add User - POST request
app.post('/addUser', async (req, res) => {
    const data = req.body;
    try {
        const user = new User(data);
        await user.save();

        res.status(201).send({
            message: 'User added successfully!',
            data: user
        });
    } catch (error) {
        res.status(400).send({
            message: 'Error adding user',
            error: error.message
        });
    }
});

// Get all users - GET request
app.get('/users', async (req, res) => {
    try {
        const users = await User.find({});
        res.send({
            message: 'Users retrieved successfully!',
            data: users
        });
    } catch (error) {
        res.status(400).send({
            message: 'Error retrieving users',
            error: error.message
        });
    }
});

// Get user by ID - GET request
app.get('/user/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).send({
                message: 'User not found'
            });
        }
        res.send({
            message: 'User retrieved successfully!',
            data: user
        });
    } catch (error) {
        res.status(400).send({
            message: 'Error retrieving user',
            error: error.message
        });
    }
});

// Edit User - PUT request (Fixed validation issue)
app.put('/editUser/:id', async (req, res) => {
    const data = req.body;
    const { id } = req.params;
    try {
        // Using findByIdAndUpdate with runValidators: true to ensure validation
        const user = await User.findByIdAndUpdate(
            id, 
            data, 
            { 
                new: true,           // Return updated document
                runValidators: true, // Run schema validators
                context: 'query'     // Set validation context
            }
        );
        
        if (!user) {
            return res.status(404).send({
                message: 'User not found'
            });
        }

        res.send({
            message: 'User updated successfully!',
            data: user
        });
    } catch (error) {
        res.status(400).send({
            message: 'Error updating user',
            error: error.message
        });
    }
});

// Delete User - DELETE request
app.delete('/deleteUser/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).send({
                message: 'User not found'
            });
        }
        res.send({
            message: 'User deleted successfully!',
            data: user
        });
    } catch (error) {
        res.status(400).send({
            message: 'Error deleting user',
            error: error.message
        });
    }
});

// Connect to database and start server
connectDB().then(() => {
    console.log('✅ Database connected successfully');
    
    app.listen(3000, () => {
        console.log('🚀 Server is running on port 3000');
        console.log('📊 MongoDB Compass URI: mongodb+srv://ijan80348:shinryuken80348@cluster0.jtbtbsl.mongodb.net/validateuser');
        console.log('🔗 Available endpoints:');
        console.log('   POST /addUser - Add new user');
        console.log('   GET /users - Get all users');
        console.log('   GET /user/:id - Get user by ID');
        console.log('   PUT /editUser/:id - Edit user by ID');
        console.log('   DELETE /deleteUser/:id - Delete user by ID');
    });

}).catch((error) => {
    console.error('❌ Database connection error:', error);
    process.exit(1);
});