import mongoose from 'mongoose';


const tokenBlackListSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required to blacklist"],
        unique: [true, "Token is already blacklisted"]
    },
},
    {
        timestamps: true
    })

tokenBlackListSchema.index({ createAt: 1 },
    { expireAfterSeconds: 60 * 60 * 24 * 3 } // 30 days 
);

export const tokenBlackListModel = mongoose.model("tokenBlackList", tokenBlackListSchema);
