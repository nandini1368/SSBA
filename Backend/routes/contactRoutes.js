const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");

router.post("/", async (req, res) => {
  try {
    const contact = new Contact(req.body);
    await contact.save();
    res.status(201).json({ message: "Message sent successfully ✅" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to send message ❌" });
  }
});

module.exports = router;
