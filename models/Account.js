const mongoose = require('mongoose');
const { applyTimestamps } = require('./User');

const accountSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    accountNumber:{
        type:String,
        unique:true
    },
        balance: {
        type: Number,
        default: 0
    },
    currency: {
        type: String,
        default: "INR"
    },
    status: {
        type: String,
        default: "active"
    }
},
{
    timestamps:true
});

module.exports=mongoose.model("Account",accountSchema);