const express = require('express');
const { check, validationResult } = require('express-validator');
const Contact = require('../models/Contact'); // ensure models/Contact.js exists

const router = express.Router();

router.post(
  '/',
  [
    check('name', 'Name required').notEmpty(),
    check('email', 'Valid email required').isEmail(),
    check('message', 'Message required').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, message } = req.body;
    try {
      const contact = new Contact({ name, email, message });
      await contact.save();
      return res.json({ msg: 'Message received successfully' });
    } catch (err) {
      console.error('Contact route error:', err);
      return res.status(500).json({ msg: 'Server error' });
    }
  }
);

module.exports = router;
