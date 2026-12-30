const mongoose = require('mongoose')
const userSchema= mongoose.Schema({
    
    userName:{
        type:String,
        required:[true,"please enter the userName"],
    },
    email:{
        type:String,
        required:[true,"please enter the email"],
        unique:[true,"email address already taken"],
    },
    password:{
        type:String,
        required:[true,"please enter the password"],
    },
},
{
timestamps:true,
})
module.exports=mongoose.model("User",userSchema);