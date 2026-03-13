const { useState, useEffect } = React;

// Lucide Icons
const { Search, Filter, Droplet, User, Phone, MapPin, Hash, Plus, X, HeartPulse, Building, ExternalLink } = lucide;

const App = () => {
  const [donors, setDonors] = useState([]);
  const [searchBlood, setSearchBlood] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    name: "",
    roll: "",
    department: "",
    blood_group: "A+",
    phone_number: ""
  });

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  const departments = [
    // Engineering and Technology
    "Computer Science and Engineering (CSE)", "Electrical and Electronic Engineering (EEE)", 
    "Industrial and Production Engineering (IPE)", "Petroleum and Mining Engineering (PME)", 
    "Chemical Engineering (ChE)", "Biomedical Engineering (BME)", "Textile Engineering (TE)",
    // Biological Science and Technology
    "Microbiology", "Fisheries and Marine Bioscience (FMB)", 
    "Genetic Engineering and Biotechnology (GEBT)", "Pharmacy", "Biochemistry and Molecular Biology (BMB)",
    // Applied Science and Technology
    "Environmental Science and Technology (EST)", "Nutrition and Food Technology (NFT)", 
    "Food Engineering", "Climate and Disaster Management (CDM)",
    // Science
    "Physics", "Chemistry", "Mathematics & Statistics",
    // Arts & Social Sciences
    "English",
    // Business Studies
    "Accounting and Information Systems (AIS)", "Management (MGT)", 
    "Finance and Banking (FB)", "Marketing (MKT)",
    // Health Sciences & Medicine
    "Physiotherapy & Rehabilitation", "Nursing and Health", "Physical Education and Sports Science (PESS)",
    // Veterinary Medicine
    "Medicine, Surgery and Theriogenology", "Microbiology and Hygiene", "Anatomy and Histology", 
    "Pharmacology", "Physiology and Biochemistry", "Animal Breeding and Genetics", 
    "Dairy and Poultry Science", "Pathology and Parasitology", "Animal Science and Nutrition", 
    "Agricultural Economics"
  ];
  const fetchDonors = async () => {
    try {
      setLoading(true);
      let url = "/api/donors/?";
      if (searchBlood) url += `blood_group=${encodeURIComponent(searchBlood)}&`;
      if (filterDept) url += `department=${encodeURIComponent(filterDept)}`;
      
      const res = await fetch(url);
      const data = await res.json();
      setDonors(data);
    } catch (err) {
      console.error("Failed to fetch donors", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Re-initialize lucide icons when component mounts or updates
    if (window.lucide) {
      lucide.createIcons();
    }
    
    // Add debounce for fetching
    const timer = setTimeout(() => {
      fetchDonors();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchBlood, filterDept]);

  useEffect(() => {
    if (window.lucide) {
      lucide.createIcons();
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/donors/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setFormData({ name: "", roll: "", department: "", blood_group: "A+", phone_number: "" });
        fetchDonors();
      }
    } catch (err) {
      console.error("Failed to add donor", err);
    }
  };

  return (
    <div>
      {/* Header */}
      <header className="header">
        <div className="logo-container">
          <div className="logo-icon">
            <i data-lucide="heart-pulse"></i>
          </div>
          <div className="logo-text">JUST Blood Bank</div>
        </div>
        <nav className="nav-links">
          <a href="#" className="active">Find Donor</a>
          <a href="#" onClick={() => setIsModalOpen(true)}>Become a Donor</a>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-container">
        <section className="hero">
          <h1>Find Blood, Save a Life</h1>
          <p>The official comprehensive blood donor directory for Jashore University of Science & Technology.</p>
        </section>

        {/* Filters */}
        <section className="filters-section">
          <div className="search-boxes" style={{ flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {/* Filter by Department */}
              <div className="select-wrapper" style={{ flex: 1, minWidth: '250px' }}>
                <i data-lucide="building" className="input-icon" style={{color: 'var(--accent)'}}></i>
                <select 
                  className="styled-select"
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <i data-lucide="chevron-down" className="select-icon"></i>
              </div>
            </div>

            {/* Blood Group Quick Filters */}
            <div className="blood-group-filters">
              <button 
                className={`blood-filter-btn ${searchBlood === "" ? "active" : ""}`}
                onClick={() => setSearchBlood("")}
              >
                All Types
              </button>
              {bloodGroups.map(bg => (
                <button 
                  key={bg}
                  className={`blood-filter-btn ${searchBlood === bg ? "active" : ""}`}
                  onClick={() => setSearchBlood(bg)}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>
          <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
            <i data-lucide="plus" className="icon-sm"></i> Add Donor
          </button>
        </section>

        {/* Grid */}
        <div className="donors-grid">
          {loading ? (
            <div className="empty-state">
              <i data-lucide="loader" className="empty-icon animate-spin" style={{width: '40px', height: '40px'}}></i>
              <p>Searching donors...</p>
            </div>
          ) : donors.length > 0 ? (
            donors.map(donor => (
              <div key={donor.id} className="donor-card">
                <div className="card-header">
                  <div>
                    <h3 className="donor-name">{donor.name}</h3>
                    <p className="donor-dept">{donor.department}</p>
                  </div>
                  <div className="blood-badge">
                    <i data-lucide="droplet" style={{width: '20px', height: '20px'}}></i>
                    {donor.blood_group}
                  </div>
                </div>
                <div className="card-body">
                  <div className="info-row">
                    <i data-lucide="hash" style={{width: '18px', height: '18px', color: 'var(--text-secondary)'}}></i>
                    <span>Roll: {donor.roll}</span>
                  </div>
                  <div className="info-row">
                    <i data-lucide="phone" style={{width: '18px', height: '18px', color: 'var(--text-secondary)'}}></i>
                    <span>{donor.phone_number}</span>
                  </div>
                  <a href={`tel:${donor.phone_number}`} className="call-btn">
                    <i data-lucide="phone-call" style={{width: '18px', height: '18px'}}></i>
                    Call Donor
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <i data-lucide="users" className="empty-icon" style={{width: '48px', height: '48px', margin: '0 auto 1rem auto', display: 'block'}}></i>
              <h3>No donors found</h3>
              <p>Try adjusting your search criteria or register as a donor.</p>
            </div>
          )}
        </div>

        {/* External Resources Banner */}
        <div className="external-banner">
            <div className="banner-content">
                <h3>Looking for Blood Banks?</h3>
                <p>If you can't find a donor here, try searching national blood banks.</p>
            </div>
            <a href="https://www.bmhbd.org/blood-banks/" target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Bangladesh Blood Banks <i data-lucide="external-link" style={{width: '18px'}}></i>
            </a>
        </div>
      </main>

      {/* Add Donor Modal */}
      <div className={`modal-overlay ${isModalOpen ? 'active' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title">Register as Donor</h2>
            <button className="close-btn" onClick={() => setIsModalOpen(false)}>
              <i data-lucide="x" style={{width: '24px', height: '24px'}}></i>
            </button>
          </div>
          <form className="form-grid" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input 
                type="text" 
                required
                className="styled-input" 
                placeholder="e.g. Rahim Uddin"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            
            <div style={{display: 'flex', gap: '1rem'}}>
                <div className="form-group" style={{flex: 1}}>
                  <label>Roll Number</label>
                  <input 
                    type="text" 
                    required
                    className="styled-input" 
                    placeholder="e.g. 210101"
                    value={formData.roll}
                    onChange={e => setFormData({...formData, roll: e.target.value})}
                  />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Blood Group</label>
                  <select 
                    className="styled-select" 
                    value={formData.blood_group}
                    onChange={e => setFormData({...formData, blood_group: e.target.value})}
                  >
                    {bloodGroups.map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
            </div>

            <div className="form-group">
              <label>Department</label>
              <select 
                required
                className="styled-select" 
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input 
                type="tel" 
                required
                className="styled-input" 
                placeholder="e.g. 01700000000"
                value={formData.phone_number}
                onChange={e => setFormData({...formData, phone_number: e.target.value})}
              />
            </div>

            <button type="submit" className="btn-primary" style={{marginTop: '1rem', width: '100%', justifyContent: 'center'}}>
              Submit Registration
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
