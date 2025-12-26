const express = require("express");
const router = express.Router();
const Admission = require("d:/SSBA/Backend/models/Admission");

router.post("/", async (req, res) => {
  try {
    const admission = new Admission(req.body);
    await admission.save();
    res.status(201).json({ message: "Admission saved ✅" });
  } catch (err) {
    res.status(500).json({ message: "Error ❌" });
  }
});

module.exports = router;
