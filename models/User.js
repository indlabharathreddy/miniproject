
const mongoose = require("mongoose");
const userSchema= new mongoose.Schema({
    name:String,
    email:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        require:true,
    },

    phone:{
        type:Number,
        require:true,
        unique:true,
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user"
    },
    status:{
        type:String,
        enum:["active","inactive"],
        default:"inactive"
    },
    },
    {
        timestamps:true
    }
);

module.exports=mongoose.model("User",userSchema);