import express from "express";

const app = express();
const PORT = 3000;

app.get("/",(req,res)=>{
    res.json({message:"Hi there, Welcome to home page"});
})

app.get("/about",(req,res)=>{
    res.json({message:"Hi there, Welcome to about page"});
})

app.get("/contact",(req,res)=>{
    res.json({message:"Hi there, Welcome to contact page"});
})

app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`)
})