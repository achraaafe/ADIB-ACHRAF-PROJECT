const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken, isAdmin } = require('../middleware/rbac');

// Create a new policy (ADMIN only)
router.post('/', authenticateToken, isAdmin, (req, res) => {
  const { name, description, mode, whitelist, blacklist, categories } = req.body;

  if (!name || !mode) {
    return res.status(400).json({ message: 'Name and mode are required' });
  }

  const validModes = ['whitelist', 'blacklist', 'restricted', 'full'];
  if (!validModes.includes(mode)) {
    return res.status(400).json({ message: 'Invalid mode. Must be: whitelist, blacklist, restricted, or full' });
  }

  try {
    const policy = db.policies.insert({
      name,
      description: description || '',
      mode,
      whitelist: whitelist || [],
      blacklist: blacklist || [],
      categories: categories || [],
      created_at: new Date().toISOString()
    });

    res.status(201).json(policy);
  } catch (err) {
    return res.status(500).json({ message: 'Error creating policy' });
  }
});

// Get all policies
router.get('/', authenticateToken, (req, res) => {
  try {
    const policies = db.policies.getAll();
    res.json(policies);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching policies' });
  }
});

// Get a specific policy
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const policy = db.policies.find(p => p.id === parseInt(req.params.id));
    
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    res.json(policy);
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching policy' });
  }
});

// Update a policy (ADMIN only)
router.put('/:id', authenticateToken, isAdmin, (req, res) => {
  const { name, description, mode, whitelist, blacklist, categories } = req.body;

  try {
    const policy = db.policies.find(p => p.id === parseInt(req.params.id));
    
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (mode !== undefined) {
      const validModes = ['whitelist', 'blacklist', 'restricted', 'full'];
      if (!validModes.includes(mode)) {
        return res.status(400).json({ message: 'Invalid mode' });
      }
      updates.mode = mode;
    }
    if (whitelist !== undefined) updates.whitelist = whitelist;
    if (blacklist !== undefined) updates.blacklist = blacklist;
    if (categories !== undefined) updates.categories = categories;

    const updatedPolicy = db.policies.update(parseInt(req.params.id), updates);
    res.json(updatedPolicy);
  } catch (err) {
    return res.status(500).json({ message: 'Error updating policy' });
  }
});

// Delete a policy (ADMIN only)
router.delete('/:id', authenticateToken, isAdmin, (req, res) => {
  try {
    const deleted = db.policies.delete(parseInt(req.params.id));
    
    if (!deleted) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    // Remove policy from classes that use it
    const classes = db.classes.getAll();
    classes.forEach(c => {
      if (c.policy_id === parseInt(req.params.id)) {
        db.classes.update(c.id, { policy_id: null });
      }
    });

    res.json({ message: 'Policy deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Error deleting policy' });
  }
});

module.exports = router;
