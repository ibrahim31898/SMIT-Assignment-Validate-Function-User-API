const mongoose = require('mongoose');

const { Schema } = mongoose;

const userSchema = new Schema({
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        minLength: [3, 'First name must be at least 3 characters long'],
        maxLength: [30, 'First name cannot exceed 30 characters'],
        trim: true,
        lowercase: true
    },

    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        minLength: [3, 'Last name must be at least 3 characters long'],
        maxLength: [30, 'Last name cannot exceed 30 characters'],
        trim: true,
        lowercase: true
    },

    age: {
        type: Number,
        required: [true, 'Age is required'],
        min: [10, 'Age must be at least 10'],
        max: [40, 'Age cannot exceed 40']
    },

    email: {
        type: String,
        index: true,
        unique: true,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true,
        validate: {
            validator: function(email) {
                // Email validation regex
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            },
            message: 'Please provide a valid email address'
        }
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
        minLength: [6, 'Password must be at least 6 characters long']
    },

    gender: {
        type: String,
        required: [true, 'Gender is required'],
        lowercase: true,
        validate: {
            validator: function(value) {
                return ["male", "female", "other"].includes(value.toLowerCase());
            },
            message: 'Gender must be either male, female, or other'
        }
    },

    about: {
        type: String,
        default: 'This is default about section',
        maxLength: [500, 'About section cannot exceed 500 characters']
    },

    skills: {
        type: [String],
        validate: {
            validator: function(skillsArray) {
                // Ensure each skill is a non-empty string
                return skillsArray.every(skill => 
                    typeof skill === 'string' && skill.trim().length > 0
                );
            },
            message: 'All skills must be non-empty strings'
        }
    },

    photoURL: {
        type: String,
        default: "https://thumbs.dreamstime.com/b/default-profile-picture-avatar-photo-placeholder-vector-illustration-default-profile-picture-avatar-photo-placeholder-vector-189495158.jpg",
        validate: {
            validator: function(url) {
                // Basic URL validation
                try {
                    new URL(url);
                    return true;
                } catch (error) {
                    return false;
                }
            },
            message: 'Please provide a valid URL for photo'
        }
    }
}, {
    collection: 'users',
    timestamps: true,
    // Enable validation on update operations
    runValidators: true
});

// Pre-save middleware for additional validation
userSchema.pre('save', function(next) {
    // Ensure gender is lowercase
    if (this.gender) {
        this.gender = this.gender.toLowerCase();
    }
    
    // Clean up skills array
    if (this.skills && this.skills.length > 0) {
        this.skills = this.skills.map(skill => skill.trim()).filter(skill => skill.length > 0);
    }
    
    next();
});

// Pre-update middleware for findByIdAndUpdate operations
userSchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    
    // Ensure gender is lowercase in updates
    if (update.gender) {
        update.gender = update.gender.toLowerCase();
    }
    
    // Clean up skills array in updates
    if (update.skills && Array.isArray(update.skills)) {
        update.skills = update.skills.map(skill => skill.trim()).filter(skill => skill.length > 0);
    }
    
    next();
});

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = {
    User
};