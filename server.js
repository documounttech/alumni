// server.js
const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'alumni.json');

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Initialize data file if it doesn't exist
async function initializeDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initialData = {
      alumni: [
        {
          id: 1,
          name: "John Smith",
          batch: "2015",
          course: "Computer Science",
          company: "Google",
          position: "Software Engineer",
          email: "john.smith@email.com",
          phone: "+1234567890",
          location: "San Francisco, CA",
          photo: "https://via.placeholder.com/150"
        },
        {
          id: 2,
          name: "Sarah Johnson",
          batch: "2016",
          course: "Information Technology",
          company: "Microsoft",
          position: "Product Manager",
          email: "sarah.j@email.com",
          phone: "+1234567891",
          location: "Seattle, WA",
          photo: "https://via.placeholder.com/150"
        },
        {
          id: 3,
          name: "Michael Brown",
          batch: "2014",
          course: "Electronics Engineering",
          company: "Tesla",
          position: "Hardware Engineer",
          email: "m.brown@email.com",
          phone: "+1234567892",
          location: "Austin, TX",
          photo: "https://via.placeholder.com/150"
        }
      ]
    };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Read alumni data
async function readAlumniData() {
  const data = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

// Write alumni data
async function writeAlumniData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Get all alumni
app.get('/api/alumni', async (req, res) => {
  try {
    const data = await readAlumniData();
    res.json(data.alumni);
  } catch (err) {
    res.status(500).json({ error: 'Error reading alumni data' });
  }
});

// Get single alumni by ID
app.get('/api/alumni/:id', async (req, res) => {
  try {
    const data = await readAlumniData();
    const alumni = data.alumni.find(a => a.id === parseInt(req.params.id));
    if (alumni) {
      res.json(alumni);
    } else {
      res.status(404).json({ error: 'Alumni not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Error reading alumni data' });
  }
});

// Add new alumni
app.post('/api/alumni', async (req, res) => {
  try {
    const data = await readAlumniData();
    const newAlumni = {
      id: data.alumni.length > 0 ? Math.max(...data.alumni.map(a => a.id)) + 1 : 1,
      ...req.body,
      photo: req.body.photo || "https://via.placeholder.com/150"
    };
    data.alumni.push(newAlumni);
    await writeAlumniData(data);
    res.status(201).json(newAlumni);
  } catch (err) {
    res.status(500).json({ error: 'Error adding alumni' });
  }
});

// Update alumni
app.put('/api/alumni/:id', async (req, res) => {
  try {
    const data = await readAlumniData();
    const index = data.alumni.findIndex(a => a.id === parseInt(req.params.id));
    if (index !== -1) {
      data.alumni[index] = { ...data.alumni[index], ...req.body, id: parseInt(req.params.id) };
      await writeAlumniData(data);
      res.json(data.alumni[index]);
    } else {
      res.status(404).json({ error: 'Alumni not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Error updating alumni' });
  }
});

// Delete alumni
app.delete('/api/alumni/:id', async (req, res) => {
  try {
    const data = await readAlumniData();
    const index = data.alumni.findIndex(a => a.id === parseInt(req.params.id));
    if (index !== -1) {
      data.alumni.splice(index, 1);
      await writeAlumniData(data);
      res.json({ message: 'Alumni deleted successfully' });
    } else {
      res.status(404).json({ error: 'Alumni not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Error deleting alumni' });
  }
});

// Search alumni
app.get('/api/alumni/search/:query', async (req, res) => {
  try {
    const data = await readAlumniData();
    const query = req.params.query.toLowerCase();
    const results = data.alumni.filter(a => 
      a.name.toLowerCase().includes(query) ||
      a.batch.toLowerCase().includes(query) ||
      a.course.toLowerCase().includes(query) ||
      a.company.toLowerCase().includes(query)
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Error searching alumni' });
  }
});

// Start server
initializeDataFile().then(() => {
  app.listen(PORT, () => {
    console.log(`Alumni website running on http://localhost:${PORT}`);
  });
});