// app.js
let allAlumni = [];
let currentAlumniId = null;

// Load alumni on page load
document.addEventListener('DOMContentLoaded', () => {
    loadAlumni();
});

// Load all alumni
async function loadAlumni() {
    try {
        const response = await fetch('/api/alumni');
        allAlumni = await response.json();
        displayAlumni(allAlumni);
        updateStatistics(allAlumni);
        populateFilters(allAlumni);
    } catch (error) {
        console.error('Error loading alumni:', error);
        showAlert('Error loading alumni data', 'danger');
    }
}

// Display alumni cards
function displayAlumni(alumni) {
    const container = document.getElementById('alumniContainer');
    
    if (alumni.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="bi bi-inbox" style="font-size: 4rem; color: #ccc;"></i>
                <p class="text-muted mt-3">No alumni found</p>
            </div>
        `;
        return;
    }

    container.innerHTML = alumni.map(person => `
        <div class="col-md-4 mb-4">
            <div class="card alumni-card">
                <img src="${person.photo}" class="card-img-top" alt="${person.name}" 
                     style="height: 200px; object-fit: cover;">
                <div class="card-body">
                    <h5 class="card-title">${person.name}</h5>
                    <p class="card-text">
                        <small class="text-muted">
                            <i class="bi bi-calendar"></i> Batch ${person.batch} | 
                            <i class="bi bi-book"></i> ${person.course}
                        </small>
                    </p>
                    <p class="card-text">
                        <strong><i class="bi bi-building"></i> ${person.company}</strong><br>
                        <small>${person.position}</small>
                    </p>
                    <div class="d-flex justify-content-between align-items-center">
                        <small class="text-muted">
                            <i class="bi bi-geo-alt"></i> ${person.location}
                        </small>
                        <button class="btn btn-sm btn-primary" onclick="viewAlumni(${person.id})">
                            View Details
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Update statistics
function updateStatistics(alumni) {
    document.getElementById('totalAlumni').textContent = alumni.length;
    
    const uniqueBatches = new Set(alumni.map(a => a.batch));
    document.getElementById('totalBatches').textContent = uniqueBatches.size;
    
    const uniqueCompanies = new Set(alumni.map(a => a.company));
    document.getElementById('totalCompanies').textContent = uniqueCompanies.size;
}

// Populate filter dropdowns
function populateFilters(alumni) {
    const batches = [...new Set(alumni.map(a => a.batch))].sort().reverse();
    const courses = [...new Set(alumni.map(a => a.course))].sort();

    const batchFilter = document.getElementById('batchFilter');
    batchFilter.innerHTML = '<option value="">All Batches</option>' + 
        batches.map(b => `<option value="${b}">${b}</option>`).join('');

    const courseFilter = document.getElementById('courseFilter');
    courseFilter.innerHTML = '<option value="">All Courses</option>' + 
        courses.map(c => `<option value="${c}">${c}</option>`).join('');
}

// Search alumni
function searchAlumni() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    const filtered = allAlumni.filter(person => 
        person.name.toLowerCase().includes(searchTerm) ||
        person.batch.toLowerCase().includes(searchTerm) ||
        person.course.toLowerCase().includes(searchTerm) ||
        person.company.toLowerCase().includes(searchTerm)
    );
    
    displayAlumni(filtered);
}

// Filter alumni
function filterAlumni() {
    const batchFilter = document.getElementById('batchFilter').value;
    const courseFilter = document.getElementById('courseFilter').value;
    
    let filtered = allAlumni;
    
    if (batchFilter) {
        filtered = filtered.filter(a => a.batch === batchFilter);
    }
    
    if (courseFilter) {
        filtered = filtered.filter(a => a.course === courseFilter);
    }
    
    displayAlumni(filtered);
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('batchFilter').value = '';
    document.getElementById('courseFilter').value = '';
    displayAlumni(allAlumni);
}

// Add alumni
async function addAlumni() {
    const form = document.getElementById('alumniForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const newAlumni = {
        name: document.getElementById('name').value,
        batch: document.getElementById('batch').value,
        course: document.getElementById('course').value,
        company: document.getElementById('company').value,
        position: document.getElementById('position').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        location: document.getElementById('location').value,
        photo: document.getElementById('photo').value
    };

    try {
        const response = await fetch('/api/alumni', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newAlumni)
        });

        if (response.ok) {
            showAlert('Alumni added successfully!', 'success');
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('addAlumniModal')).hide();
            loadAlumni();
        } else {
            showAlert('Error adding alumni', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error adding alumni', 'danger');
    }
}

// View alumni details
function viewAlumni(id) {
    currentAlumniId = id;
    const person = allAlumni.find(a => a.id === id);
    
    if (!person) return;

    document.getElementById('alumniDetails').innerHTML = `
        <div class="text-center mb-3">
            <img src="${person.photo}" class="rounded-circle" alt="${person.name}" 
                 style="width: 150px; height: 150px; object-fit: cover;">
        </div>
        <table class="table">
            <tr><th>Name:</th><td>${person.name}</td></tr>
            <tr><th>Batch:</th><td>${person.batch}</td></tr>
            <tr><th>Course:</th><td>${person.course}</td></tr>
            <tr><th>Company:</th><td>${person.company}</td></tr>
            <tr><th>Position:</th><td>${person.position}</td></tr>
            <tr><th>Email:</th><td><a href="mailto:${person.email}">${person.email}</a></td></tr>
            <tr><th>Phone:</th><td><a href="tel:${person.phone}">${person.phone}</a></td></tr>
            <tr><th>Location:</th><td>${person.location}</td></tr>
        </table>
    `;

    new bootstrap.Modal(document.getElementById('viewAlumniModal')).show();
}

// Delete alumni
async function deleteAlumni() {
    if (!currentAlumniId) return;

    if (!confirm('Are you sure you want to delete this alumni record?')) return;

    try {
        const response = await fetch(`/api/alumni/${currentAlumniId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showAlert('Alumni deleted successfully!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('viewAlumniModal')).hide();
            loadAlumni();
            currentAlumniId = null;
        } else {
            showAlert('Error deleting alumni', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error deleting alumni', 'danger');
    }
}

// Show alert message
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    document.body.appendChild(alertDiv);

    setTimeout(() => alertDiv.remove(), 3000);
}

// Add event listener for Enter key in search
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchAlumni();
    });
});