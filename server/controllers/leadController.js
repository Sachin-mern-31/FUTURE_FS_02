const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const { validationResult } = require('express-validator');
const Lead = require('../models/Lead');

const statuses = ['New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Lost'];

const getDashboardStats = async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const newLeads = await Lead.countDocuments({ status: 'New' });
    const contactedLeads = await Lead.countDocuments({ status: 'Contacted' });
    const convertedLeads = await Lead.countDocuments({ status: 'Converted' });
    const recentLeads = await Lead.find().sort({ createdAt: -1 }).limit(5);

    res.json({ totalLeads, newLeads, contactedLeads, convertedLeads, recentLeads });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getLeads = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search, sort } = req.query;
    const query = {};

    if (status && statuses.includes(status)) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    res.json({ leads, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createLead = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { fullName, email, phone, company, source, status, notes } = req.body;

  try {
    const existing = await Lead.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'Lead with this email already exists' });
    }

    const lead = new Lead({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      company: company ? company.trim() : '',
      source: source ? source.trim() : 'Website',
      status: statuses.includes(status) ? status : 'New',
      notes: notes ? notes.trim() : '',
    });

    await lead.save();
    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateLead = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const { fullName, email, phone, company, source, status, notes } = req.body;

    if (email && email.toLowerCase().trim() !== lead.email) {
      const existing = await Lead.findOne({ email: email.toLowerCase().trim() });
      if (existing) {
        return res.status(409).json({ message: 'Lead with this email already exists' });
      }
    }

    lead.fullName = fullName ? fullName.trim() : lead.fullName;
    lead.email = email ? email.toLowerCase().trim() : lead.email;
    lead.phone = phone ? phone.trim() : lead.phone;
    lead.company = company !== undefined ? company.trim() : lead.company;
    lead.source = source !== undefined ? source.trim() : lead.source;
    lead.status = statuses.includes(status) ? status : lead.status;
    lead.notes = notes !== undefined ? notes.trim() : lead.notes;

    await lead.save();
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    await Lead.deleteOne({ _id: req.params.id });
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const path = require('path');

const exportLeads = async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    const csvPath = path.join(__dirname, '..', '..', 'public', 'exports', 'leads.csv');
    const csvWriter = createCsvWriter({
      path: csvPath,
      header: [
        { id: 'fullName', title: 'Full Name' },
        { id: 'email', title: 'Email' },
        { id: 'phone', title: 'Phone' },
        { id: 'company', title: 'Company' },
        { id: 'source', title: 'Source' },
        { id: 'status', title: 'Status' },
        { id: 'notes', title: 'Notes' },
        { id: 'createdAt', title: 'Date Created' },
      ],
    });

    await csvWriter.writeRecords(leads.map(lead => ({
      ...lead.toObject(),
      createdAt: lead.createdAt.toISOString(),
    })));

    res.download(csvPath);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDashboardStats,
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  exportLeads,
};
