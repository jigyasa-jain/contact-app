const express = require ('express');
const errorHandler = require('./middlewares/middleWare.js')
const connectDb = require('./config/dbConnection.js')
const dotenv = require ('dotenv').config();
connectDb();
const app = express();
const port=process.env.PORT

app.use(express.json())
app.use(express.static("public"));
app.use("/api/contacts",require('./routes/contactRoutes'))
app.use("/api/user",require('./routes/userRoutes'))
app.use(errorHandler)
app.listen(port || 5000,()=>{
    console.log(`The server is running on port ${port}`)
})