const asyncHandler = require("express-async-handler");
const bcrypt = require("bcrypt")
const jwt = require('jsonwebtoken')
const Users = require('../models/userModel.js')
//@desc REGISTER USER
//@routes POST /api/user/register
//@access public
const registerUser=asyncHandler(async(req,res)=>{
    const {userName,email,password} = req.body;
    if(!userName||!email||!password){
        res.status(400);
        throw new Error("All fields are mandatory")};
    const userAvailable = await Users.findOne({email});
    if(userAvailable){
        res.status(400);
        throw new Error("User already exists!!!!")
    }
    const hashedPassword = await bcrypt.hash(password,10);
    
    
    const user = await Users.create({
        userName,
        email,
        password: hashedPassword
    
    });   
    console.log(`user create successfully ${user}`)
    if(user){
        res.status(201).json({_id:user.id,email:user.email})
    }
    else{
        res.status(400)
        throw new Error("user data is not valid")
    }
});

//@desc LOGIN USER
//@routes POST /api/user/login
//@access public
const loginUser=asyncHandler(async(req,res)=>{
    const { email, password } = req.body ;
    if(!email||!password){
        res.status(400);
        throw new Error("All fields are mandatory")
    }
    const user = await Users.findOne({email});

    //compare password and hashedPassword
    if(user && await bcrypt.compare(password,user.password)){
        const accessToken = jwt.sign(
            {
                user:{
                    username:user.userName,
                    email:user.email,
                    id:user.id,
                },
            },
            process.env.ACCESS_TOKEN_SECRET,
            {expiresIn:"1d"}
        )
        res.status(200).json({accessToken})
    }else{
        res.status(401)
        throw new Error("email or password is not valid")
    }
    
});

//@desc DISPLAY CURRENT user INFO
//@routes GET /api/user/current
//@access private
const currUserInfo=asyncHandler(async(req,res)=>{
    res.json(req.user)
});

module.exports={registerUser,loginUser,currUserInfo}
