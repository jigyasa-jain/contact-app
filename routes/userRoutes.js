const express = require('express');
const validateToken = require("../middlewares/validateTokenHandler.js");
const { registerUser, loginUser, currUserInfo } = require('../controllers/userController');
const router = express.Router();

router.post("/register",registerUser)
router.post("/login",loginUser)
router.get("/current",validateToken,currUserInfo)
module.exports=router;