import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required for creating a user"],
        unique: [true, "Email already exists"],
        trim: true,
        lowercase: true
    },
    name: {
        type: String,
        required: [true, "Name is required for creating a user"]
    },
    password: {
        type: String,
        required: [true, "Password is required for creating a user"],
        minlength: [6, "Password must be at least 6 characters long"],
        select: false
    },
    systemUser:{
        type: Boolean,
        default: false,
        immutable: true, // This field cannot be changed after the user is created
        select:false
    }
}, { timestamps: true })


//pre hook to hash the password before saving the user to the database
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash; 
})
    
//  
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}

export const userModel = mongoose.model("User", userSchema);