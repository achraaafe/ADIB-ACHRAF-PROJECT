/**
 * Policy Management Routes
 * Enterprise policy management with templates
 */

import { Router } from 'express';
const router = Router();

// In-memory storage for development (in production, use database)
let policies: any[] = [
  {
    id: 1,
    name: 'Default Policy',
    description: 'Default internet access policy',
    mode: 'whitelist',
    whitelist: 'google.com\nyoutube.com\ngithub.com',
    blacklist: '',
    categories: 'education\nresearch'
  }
];
let policyIdCounter = 2;

// Get all policies
router.get('/', (req, res) => {
  try {
    res.status(200).json(policies);
  } catch (error) {
    console.error('Error fetching policies:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create policy
router.post('/', (req, res) => {
  try {
    const { name, description, mode, whitelist, blacklist, categories } = req.body;

    if (!name || !mode) {
      return res.status(400).json({ message: 'Name and mode are required' });
    }

    const newPolicy = {
      id: policyIdCounter++,
      name,
      description: description || '',
      mode,
      whitelist: whitelist || '',
      blacklist: blacklist || '',
      categories: categories || ''
    };

    policies.push(newPolicy);
    res.status(201).json(newPolicy);
  } catch (error) {
    console.error('Error creating policy:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get policy by ID
router.get('/:id', (req, res) => {
  try {
    const policy = policies.find(p => p.id === parseInt(req.params.id));
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }
    res.status(200).json(policy);
  } catch (error) {
    console.error('Error fetching policy:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update policy
router.put('/:id', (req, res) => {
  try {
    const policy = policies.find(p => p.id === parseInt(req.params.id));
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    const { name, description, mode, whitelist, blacklist, categories } = req.body;
    if (name) policy.name = name;
    if (description !== undefined) policy.description = description;
    if (mode) policy.mode = mode;
    if (whitelist !== undefined) policy.whitelist = whitelist;
    if (blacklist !== undefined) policy.blacklist = blacklist;
    if (categories !== undefined) policy.categories = categories;

    res.status(200).json(policy);
  } catch (error) {
    console.error('Error updating policy:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete policy
router.delete('/:id', (req, res) => {
  try {
    const index = policies.findIndex(p => p.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    policies.splice(index, 1);
    res.status(200).json({ message: 'Policy deleted' });
  } catch (error) {
    console.error('Error deleting policy:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Duplicate policy
router.post('/:id/duplicate', (req, res) => {
  try {
    const policy = policies.find(p => p.id === parseInt(req.params.id));
    if (!policy) {
      return res.status(404).json({ message: 'Policy not found' });
    }

    const duplicatedPolicy = {
      ...policy,
      id: policyIdCounter++,
      name: `${policy.name} (Copy)`
    };

    policies.push(duplicatedPolicy);
    res.status(201).json(duplicatedPolicy);
  } catch (error) {
    console.error('Error duplicating policy:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get policy templates
router.get('/templates', (req, res) => {
  try {
    const templates = [
      {
        name: 'Exam Mode',
        description: 'Strict policy for exams',
        mode: 'whitelist',
        whitelist: '',
        blacklist: 'facebook.com\ntwitter.com\ninstagram.com\nyoutube.com',
        categories: ''
      },
      {
        name: 'Research Mode',
        description: 'Allow research websites',
        mode: 'whitelist',
        whitelist: 'google.com\nscholar.google.com\nwikipedia.org\ngithub.com',
        blacklist: '',
        categories: 'education\nresearch'
      },
      {
        name: 'General Access',
        description: 'General internet access with restrictions',
        mode: 'blacklist',
        whitelist: '',
        blacklist: 'adult-content.com\ngambling.com',
        categories: ''
      }
    ];

    res.status(200).json(templates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
