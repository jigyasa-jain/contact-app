const asyncHandler = require("express-async-handler");
const Contacts = require('../models/contactModel.js')
//@desc Get all Contacts
//@routes GET /api/contacts
//@access private
const getContacts=asyncHandler(async(req,res)=>{
    const contacts =  await Contacts.find({user_id:req.user.id}).sort({ isFavorite: -1, name: 1 });
    res.status(200).json({contacts});
});

//@desc Get individual Contact
//@routes GET /api/contact/:id
//@access  private
const getContact=asyncHandler(async(req,res)=>{
    const contact = await Contacts.findById(req.params.id)
    if(!contact){
        res.status(404)
        throw new Error("contact not found")
    }

    if (contact.user_id.toString() !== req.user.id) {
        res.status(403);
        throw new Error("user does not have permission to view other user contacts");
    }
    res.status(200).json(contact);
    
});

//@desc POST create Contact
//@routes POST/api/contact/:id
//@access  private
const createContact=asyncHandler(async(req,res)=>{
    console.log(req.body)
    const {name,email,phone, isFavorite} = req.body
    if(!name||!email||!phone){
        res.status(400)
        throw new Error("All fields are mandatory!!");
    }
    const existingContact = await Contacts.findOne({ user_id: req.user.id, phone }); 
    if (existingContact) {  
        res.status(409);  
        throw new Error("Contact with this phone number already exists");
       }    
    const contact = await Contacts.create({
        name,
        email,
        phone,
        isFavorite: isFavorite || false,
        user_id:req.user.id
    })
    res.status(201).json({contact});
});

//@desc Update Contact
//@routes PUT/api/contact/:id
//@access private
const updateContact=asyncHandler(async(req,res)=>{
    const contact = await Contacts.findById(req.params.id)
    if(!contact){
        res.status(404)
        throw new Error("contact not found")
    }

    if(contact.user_id.toString()!== req.user.id){
        res.status(403);
        throw new Error("user does not have permisiion to update other user contacts")
    }
    const { name, email, phone, isFavorite } = req.body;
    const updatedContact = await Contacts.findByIdAndUpdate(
        req.params.id,
        { name, email, phone, isFavorite },
        { new: true, runValidators: true } 
    )
    res.status(200).json({updatedContact});
});

//@desc Delete Contact
//@routes DELETE/api/contact/:id
//@access  private
const deleteContact=asyncHandler(async(req,res)=>{
    const contact = await Contacts.findById(req.params.id)
    if(!contact){
        res.status(404)
        throw new Error("contact not found")
    }
    if(contact.user_id.toString()!== req.user.id){
        res.status(403);
        throw new Error("user does not have permisiion to update other user contacts")
    }
    await Contacts.deleteOne({_id:req.params.id})
    res.status(200).json({contact});
});

module.exports={getContacts,getContact,createContact,updateContact,deleteContact};

//mongoDB returns a promise so async should be used but in order to handle errors instead of using try catch blocks we use asyncHnadfler which automatically handles errors sort of 

























