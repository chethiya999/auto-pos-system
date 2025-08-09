import React, { useState, useRef } from 'react';
import { 
  ShoppingCart, 
  Wrench, 
  Users, 
  Package, 
  DollarSign, 
  Search,
  Plus,
  Edit,
  Trash2,
  AlertTriangle,
  Calendar,
  CheckCircle,
  BarChart3,
  FileText,
  Phone,
  Mail,
  Car,
  User,
  CreditCard,
  Printer,
  Scan,
  Camera,
  Settings,
  Save,
  Send,
  Clock,
  XCircle
} from 'lucide-react';
import './App.css';

const AutoPOSSystem = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentBill, setCurrentBill] = useState({ items: [], total: 0, customer: null, billNumber: null });
  const [showNotifications, setShowNotifications] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [showRepairForm, setShowRepairForm] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [repairRequests, setRepairRequests] = useState([]);
  const [billHistory, setBillHistory] = useState([]);
  const [showNewJobForm, setShowNewJobForm] = useState(false);
  const [newJobData, setNewJobData] = useState({
    customerId: '',
    vehicleId: '',
    description: '',
    repairType: 'Maintenance',
    priority: 'Medium',
    assignedTech: 'Mike Johnson',
    estimatedHours: 1,
    estimatedCost: 0,
    selectedParts: [],
    notes: '',
    workStatus: 'Scheduled'
  });
  const [partsSearchTerm, setPartsSearchTerm] = useState('');
  const printRef = useRef();

  // Demo technicians
  const technicians = [
    'Mike Johnson',
    'Sarah Davis', 
    'Tom Wilson',
    'Lisa Chen',
    'Robert Garcia',
    'Amanda Miller'
  ];

  // Demo data - enhanced with barcodes
  const customers = [
    { id: 1, name: 'John Smith', phone: '+1 (555) 123-4567', email: 'john.smith@email.com', loyaltyPoints: 1250, address: '123 Main St, City, State 12345', joinDate: '2023-01-15' },
    { id: 2, name: 'Sarah Wilson', phone: '+1 (555) 987-6543', email: 'sarah.wilson@email.com', loyaltyPoints: 890, address: '456 Oak Ave, City, State 12345', joinDate: '2023-03-22' },
    { id: 3, name: 'Michael Rodriguez', phone: '+1 (555) 456-7890', email: 'mike.rodriguez@email.com', loyaltyPoints: 2100, address: '789 Pine St, City, State 12345', joinDate: '2022-11-08' },
    { id: 4, name: 'Emily Chen', phone: '+1 (555) 321-0987', email: 'emily.chen@email.com', loyaltyPoints: 670, address: '321 Elm Dr, City, State 12345', joinDate: '2023-05-10' },
    { id: 5, name: 'David Johnson', phone: '+1 (555) 654-3210', email: 'david.johnson@email.com', loyaltyPoints: 1450, address: '654 Maple Ave, City, State 12345', joinDate: '2022-09-14' }
  ];

  const vehicles = [
    { id: 1, customerId: 1, vin: '1HGBH41JXMN109186', plateNumber: 'ABC-123', make: 'Toyota', model: 'Camry', year: 2018, color: 'Silver', mileage: 65000, status: 'Active' },
    { id: 2, customerId: 2, vin: '2HGFC2F59HH123456', plateNumber: 'XYZ-789', make: 'Honda', model: 'Civic', year: 2020, color: 'Blue', mileage: 35000, status: 'In Repair' },
    { id: 3, customerId: 3, vin: '1FTFW1ET5DFC12345', plateNumber: 'DEF-456', make: 'Ford', model: 'F-150', year: 2019, color: 'Black', mileage: 78000, status: 'Active' },
    { id: 4, customerId: 4, vin: '4T1BF1FK8CU123456', plateNumber: 'GHI-012', make: 'Toyota', model: 'Corolla', year: 2021, color: 'White', mileage: 25000, status: 'Scheduled' },
    { id: 5, customerId: 5, vin: '1N4AL3AP9DC123456', plateNumber: 'JKL-345', make: 'Nissan', model: 'Altima', year: 2017, color: 'Red', mileage: 95000, status: 'Active' }
  ];

  const [inventory, setInventory] = useState([
    { id: 1, name: 'Mobil 1 Full Synthetic 5W-30', category: 'Engine Parts', barcode: '071924151222', price: 28.99, stock: 150, lowStockAlert: 25, supplier: 'AutoZone' },
    { id: 2, name: 'AC Delco Professional Brake Pads - Front', category: 'Brake System', barcode: '019239177789', price: 89.99, stock: 45, lowStockAlert: 15, supplier: 'GM Parts' },
    { id: 3, name: 'K&N Engine Air Filter', category: 'Engine Parts', barcode: '024844335515', price: 45.99, stock: 8, lowStockAlert: 15, supplier: 'K&N Engineering' },
    { id: 4, name: 'Philips Automotive H7 Halogen Bulb', category: 'Lighting', barcode: '054007885156', price: 15.99, stock: 200, lowStockAlert: 30, supplier: 'Philips' },
    { id: 5, name: 'Champion Copper Plus Spark Plugs (Set of 4)', category: 'Engine Parts', barcode: '071617002223', price: 24.99, stock: 75, lowStockAlert: 20, supplier: 'Champion' },
    { id: 6, name: 'Bosch ICON Wiper Blades 24"', category: 'Accessories', barcode: '083246241222', price: 32.99, stock: 35, lowStockAlert: 10, supplier: 'Bosch' },
    { id: 7, name: 'Castrol GTX High Mileage 10W-30', category: 'Engine Parts', barcode: '014427554455', price: 22.99, stock: 85, lowStockAlert: 20, supplier: 'Castrol' },
    { id: 8, name: 'Monroe Quick-Strut Complete Assembly', category: 'Suspension', barcode: '048598845566', price: 189.99, stock: 12, lowStockAlert: 5, supplier: 'Monroe' },
    { id: 9, name: 'Denso Oxygen Sensor', category: 'Engine Parts', barcode: '021077788899', price: 75.99, stock: 25, lowStockAlert: 8, supplier: 'Denso' },
    { id: 10, name: 'Michelin Defender T+H All-Season Tire 225/60R16', category: 'Tires', barcode: '032677556688', price: 129.99, stock: 6, lowStockAlert: 8, supplier: 'Michelin' },
    { id: 11, name: 'ACDelco Gold Battery 48AGM', category: 'Electrical', barcode: '019239887766', price: 159.99, stock: 18, lowStockAlert: 6, supplier: 'ACDelco' },
    { id: 12, name: 'Gates Serpentine Belt', category: 'Engine Parts', barcode: '049756998877', price: 19.99, stock: 42, lowStockAlert: 12, supplier: 'Gates' }
  ]);

  const [serviceJobs, setServiceJobs] = useState([
    { 
      id: 1, 
      customerId: 1, 
      vehicleId: 1, 
      jobNumber: 'SRV-001', 
      description: 'Full Service: Oil Change, Brake Inspection, Tire Rotation', 
      status: 'In Progress', 
      assignedTech: 'Mike Johnson',
      estimatedCost: 185.50,
      startDate: '2024-08-08',
      parts: [{ id: 1, quantity: 6 }],
      laborHours: 2.5,
      repairType: 'Maintenance',
      priority: 'Medium'
    },
    { 
      id: 2, 
      customerId: 2, 
      vehicleId: 2, 
      jobNumber: 'SRV-002', 
      description: 'Brake Pad Replacement & Rotor Resurfacing', 
      status: 'Completed', 
      assignedTech: 'Sarah Davis',
      estimatedCost: 245.00,
      startDate: '2024-08-07',
      parts: [{ id: 2, quantity: 1 }],
      laborHours: 3.0,
      repairType: 'Repair',
      priority: 'High'
    },
    { 
      id: 3, 
      customerId: 3, 
      vehicleId: 3, 
      jobNumber: 'SRV-003', 
      description: 'Engine Diagnostic & Spark Plug Replacement', 
      status: 'Pending Approval', 
      assignedTech: 'Tom Wilson',
      estimatedCost: 320.00,
      startDate: '2024-08-08',
      parts: [{ id: 5, quantity: 2 }, { id: 9, quantity: 1 }],
      laborHours: 4.0,
      repairType: 'Diagnostic',
      priority: 'Medium'
    },
    { 
      id: 4, 
      customerId: 4, 
      vehicleId: 4, 
      jobNumber: 'SRV-004', 
      description: 'Air Filter Replacement & Battery Check', 
      status: 'Scheduled', 
      assignedTech: 'Lisa Chen',
      estimatedCost: 85.00,
      startDate: '2024-08-09',
      parts: [{ id: 3, quantity: 1 }],
      laborHours: 1.0,
      repairType: 'Maintenance',
      priority: 'Low'
    }
  ]);

  // Demo sales data
  const salesData = {
    today: 2875.50,
    week: 18750.25,
    month: 89250.75,
    topProducts: [
      { name: 'Mobil 1 Full Synthetic 5W-30', sold: 85, revenue: 2463.15 },
      { name: 'AC Delco Professional Brake Pads', sold: 43, revenue: 3869.57 },
      { name: 'Michelin Defender T+H Tire', sold: 24, revenue: 3119.76 },
      { name: 'ACDelco Gold Battery', sold: 15, revenue: 2399.85 }
    ]
  };

  const [notifications, setNotifications] = useState([
    { id: 1, type: 'warning', message: '3 items are running low on stock', time: '5 min ago' },
    { id: 2, type: 'info', message: 'Service job SRV-002 completed by Sarah Davis', time: '15 min ago' },
    { id: 3, type: 'success', message: 'Payment of $238.75 received from Sarah Wilson', time: '1 hour ago' },
    { id: 4, type: 'warning', message: 'Vehicle repair request pending approval', time: '30 min ago' }
  ]);

  // Navigation Component
  const Navigation = () => (
    <div className="nav-header">
      <div className="nav-container">
        <div className="nav-brand">
          <Car className="nav-icon" />
          <div>
            <h1 className="nav-title">AutoService Pro</h1>
            <p className="nav-subtitle">Complete Automotive Management System</p>
          </div>
        </div>
        
        <div className="nav-content">
          <div className="nav-menu">
            <button 
              onClick={() => setCurrentView('dashboard')}
              className={`nav-btn ${currentView === 'dashboard' ? 'nav-btn-active' : ''}`}
            >
              <BarChart3 className="nav-btn-icon" />
              Dashboard
            </button>
            <button 
              onClick={() => setCurrentView('sales')}
              className={`nav-btn ${currentView === 'sales' ? 'nav-btn-active' : ''}`}
            >
              <ShoppingCart className="nav-btn-icon" />
              Sales & Billing
            </button>
            <button 
              onClick={() => setCurrentView('service')}
              className={`nav-btn ${currentView === 'service' ? 'nav-btn-active' : ''}`}
            >
              <Wrench className="nav-btn-icon" />
              Service Center
            </button>
            <button 
              onClick={() => setCurrentView('repair-center')}
              className={`nav-btn ${currentView === 'repair-center' ? 'nav-btn-active' : ''}`}
            >
              <Settings className="nav-btn-icon" />
              Repair Center
            </button>
            <button 
              onClick={() => setCurrentView('customers')}
              className={`nav-btn ${currentView === 'customers' ? 'nav-btn-active' : ''}`}
            >
              <Users className="nav-btn-icon" />
              Customers
            </button>
            <button 
              onClick={() => setCurrentView('inventory')}
              className={`nav-btn ${currentView === 'inventory' ? 'nav-btn-active' : ''}`}
            >
              <Package className="nav-btn-icon" />
              Inventory
            </button>
            <button 
              onClick={() => setCurrentView('reports')}
              className={`nav-btn ${currentView === 'reports' ? 'nav-btn-active' : ''}`}
            >
              <FileText className="nav-btn-icon" />
              Reports
            </button>
          </div>
          
          <div className="nav-notifications">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="notification-btn"
            >
              <svg className="notification-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notifications.length > 0 && (
                <span className="notification-badge">
                  {notifications.length}
                </span>
              )}
            </button>
            
            {showNotifications && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h3>Notifications</h3>
                </div>
                <div className="notification-list">
                  {notifications.map(notification => (
                    <div key={notification.id} className="notification-item">
                      <div className="notification-content">
                        <div className={`notification-dot ${notification.type}`}></div>
                        <div className="notification-text">
                          <p>{notification.message}</p>
                          <p className="notification-time">{notification.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="nav-user">
            <div className="user-avatar">
              <User className="user-icon" />
            </div>
            <span className="user-name">Admin User</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Barcode Scanner Component
  const BarcodeScanner = () => (
    <div className="barcode-scanner">
      <div className="scanner-header">
        <h3>Barcode Scanner</h3>
        <button onClick={() => setShowBarcodeScanner(false)} className="close-btn">
          <XCircle className="w-5 h-5" />
        </button>
      </div>
      <div className="scanner-content">
        <div className="scanner-input">
          <Scan className="scanner-icon" />
          <input
            type="text"
            placeholder="Scan or enter barcode..."
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleBarcodeSearch()}
            className="barcode-input"
            autoFocus
          />
          <button onClick={handleBarcodeSearch} className="search-btn">
            Search
          </button>
        </div>
        <div className="scanner-guide">
          <Camera className="w-6 h-6 mb-2" />
          <p>Point camera at barcode or type manually</p>
          <div className="sample-barcodes">
            <p>Sample barcodes to try:</p>
            <p><strong>071924151222</strong> - Mobil 1 Oil</p>
            <p><strong>019239177789</strong> - Brake Pads</p>
            <p><strong>024844335515</strong> - Air Filter</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Vehicle Repair Form Component
  const VehicleRepairForm = () => {
    const [repairData, setRepairData] = useState({
      vehicleId: selectedVehicle?.id || '',
      issue: '',
      description: '',
      priority: 'Medium',
      estimatedCost: '',
      requiredParts: [],
      repairType: 'Repair'
    });
    const [partsSearchTerm, setPartsSearchTerm] = useState('');
    const [selectedParts, setSelectedParts] = useState([]);

    const filteredParts = inventory.filter(part => 
      part.name.toLowerCase().includes(partsSearchTerm.toLowerCase()) ||
      part.category.toLowerCase().includes(partsSearchTerm.toLowerCase()) ||
      part.barcode.includes(partsSearchTerm)
    );

    const handlePartRequest = (partId) => {
      const part = inventory.find(p => p.id === partId);
      if (part && !repairData.requiredParts.find(p => p.id === partId)) {
        setRepairData(prev => ({
          ...prev,
          requiredParts: [...prev.requiredParts, { ...part, quantity: 1 }]
        }));
      }
    };

    const updatePartQuantity = (partId, newQuantity) => {
      setRepairData(prev => ({
        ...prev,
        requiredParts: prev.requiredParts.map(part => 
          part.id === partId 
            ? { ...part, quantity: Math.min(newQuantity, part.stock) }
            : part
        )
      }));
    };

    const submitRepairRequest = () => {
      const newRepairRequest = {
        id: Date.now(),
        ...repairData,
        requestDate: new Date().toISOString().split('T')[0],
        status: 'Pending',
        customer: customers.find(c => vehicles.find(v => v.id === parseInt(repairData.vehicleId))?.customerId === c.id)
      };
      
      setRepairRequests(prev => [...prev, newRepairRequest]);
      setShowRepairForm(false);
      setSelectedVehicle(null);
      setRepairData({
        vehicleId: '',
        issue: '',
        description: '',
        priority: 'Medium',
        estimatedCost: '',
        requiredParts: [],
        repairType: 'Repair'
      });
      
      // Add notification
      setNotifications(prev => [{
        id: Date.now(),
        type: 'info',
        message: 'New repair request submitted',
        time: 'Just now'
      }, ...prev]);
    };

    return (
      <div className="modal-overlay">
        <div className="modal-container repair-form-container">
          <div className="modal-header repair-form-header">
            <h2>🔧 Vehicle Repair Request</h2>
            <button onClick={() => {setShowRepairForm(false); setSelectedVehicle(null);}} className="close-btn">
              <XCircle className="w-5 h-5" />
            </button>
          </div>
          
          <div className="modal-content">
            <div className="repair-form-grid">
              {/* Vehicle & Priority Section */}
              <div className="form-section">
                <h3 className="section-title">🚗 Vehicle & Priority Information</h3>
                
                <div className="form-group">
                  <label>Vehicle *</label>
                  <select 
                    value={repairData.vehicleId} 
                    onChange={(e) => setRepairData(prev => ({ ...prev, vehicleId: e.target.value }))}
                    className="form-select"
                    required
                  >
                    <option value="">Select Vehicle</option>
                    {vehicles.map(vehicle => {
                      const customer = customers.find(c => c.id === vehicle.customerId);
                      return (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.make} {vehicle.model} - {vehicle.plateNumber} ({customer?.name})
                        </option>
                      );
                    })}
                  </select>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Priority</label>
                    <select 
                      value={repairData.priority} 
                      onChange={(e) => setRepairData(prev => ({ ...prev, priority: e.target.value }))}
                      className="form-select"
                    >
                      <option value="Low">🟢 Low</option>
                      <option value="Medium">🔵 Medium</option>
                      <option value="High">🔴 High</option>
                      <option value="Urgent">🚨 Urgent</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Repair Type</label>
                    <select 
                      value={repairData.repairType} 
                      onChange={(e) => setRepairData(prev => ({ ...prev, repairType: e.target.value }))}
                      className="form-select"
                    >
                      <option value="Repair">🔧 Repair</option>
                      <option value="Maintenance">⚙️ Maintenance</option>
                      <option value="Diagnostic">🔍 Diagnostic</option>
                      <option value="Emergency">🚨 Emergency</option>
                      <option value="Inspection">📋 Inspection</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Estimated Cost</label>
                  <div className="cost-input-wrapper">
                    <span className="currency-symbol">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={repairData.estimatedCost}
                      onChange={(e) => setRepairData(prev => ({ ...prev, estimatedCost: e.target.value }))}
                      className="form-input cost-input"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              {/* Issue Description Section */}
              <div className="form-section">
                <h3 className="section-title">📝 Issue Description</h3>
                
                <div className="form-group">
                  <label>Issue Summary *</label>
                  <input
                    type="text"
                    value={repairData.issue}
                    onChange={(e) => setRepairData(prev => ({ ...prev, issue: e.target.value }))}
                    className="form-input"
                    placeholder="Brief description of the issue"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Detailed Description *</label>
                  <textarea
                    value={repairData.description}
                    onChange={(e) => setRepairData(prev => ({ ...prev, description: e.target.value }))}
                    className="form-textarea"
                    rows="4"
                    placeholder="Detailed description of the repair needed..."
                    required
                  />
                </div>
              </div>

              {/* Required Parts Section */}
              <div className="form-section full-width">
                <h3 className="section-title">🔧 Required Parts</h3>
                
                <div className="parts-search-container">
                  <div className="parts-search-input">
                    <Search className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search parts by name, category, or barcode..."
                      value={partsSearchTerm}
                      onChange={(e) => setPartsSearchTerm(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="parts-grid-container">
                  <div className="available-parts-grid">
                    {filteredParts.map(part => (
                      <div key={part.id} className="part-card professional">
                        <div className="part-header">
                          <h5 className="part-name">{part.name}</h5>
                          <span className="part-category">{part.category}</span>
                        </div>
                        
                        <div className="part-details">
                          <div className="part-price-stock">
                            <span className="part-price">${part.price}</span>
                            <span className={`part-stock ${part.stock <= part.lowStockAlert ? 'low-stock' : ''}`}>
                              📦 Stock: {part.stock}
                            </span>
                          </div>
                          
                          <div className="part-barcode">
                            <Scan className="barcode-icon-small" />
                            <span>{part.barcode}</span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handlePartRequest(part.id)}
                          className={`btn primary part-add-btn ${part.stock === 0 ? 'disabled' : ''} ${repairData.requiredParts.find(p => p.id === part.id) ? 'added' : ''}`}
                          disabled={part.stock === 0}
                        >
                          {part.stock === 0 ? '❌ Out of Stock' : 
                            repairData.requiredParts.find(p => p.id === part.id) ? '✅ Added' : '➕ Add Part'}
                        </button>
                      </div>
                    ))}
                  </div>

                  {repairData.requiredParts.length > 0 && (
                    <div className="selected-parts-summary">
                      <h4>📋 Selected Parts Summary</h4>
                      <div className="selected-parts-list">
                        {repairData.requiredParts.map(part => (
                          <div key={part.id} className="selected-part-row">
                            <div className="selected-part-info">
                              <span className="selected-part-name">{part.name}</span>
                              <span className="selected-part-category">{part.category}</span>
                            </div>
                            <div className="selected-part-controls">
                              <div className="quantity-controls">
                                <button 
                                  onClick={() => updatePartQuantity(part.id, part.quantity - 1)}
                                  className="quantity-btn"
                                  disabled={part.quantity <= 1}
                                >
                                  -
                                </button>
                                <span className="quantity-display">Qty: {part.quantity}</span>
                                <button 
                                  onClick={() => updatePartQuantity(part.id, part.quantity + 1)}
                                  className="quantity-btn"
                                  disabled={part.quantity >= part.stock}
                                >
                                  +
                                </button>
                              </div>
                              <span className="selected-part-price">${(part.price * part.quantity).toFixed(2)}</span>
                              <button
                                onClick={() => setRepairData(prev => ({
                                  ...prev,
                                  requiredParts: prev.requiredParts.filter(p => p.id !== part.id)
                                }))}
                                className="btn small danger"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="parts-total-cost">
                        <div className="total-row">
                          <span>💰 Total Parts Cost:</span>
                          <span className="total-amount">
                            ${repairData.requiredParts.reduce((sum, part) => 
                              sum + (part.price * part.quantity), 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="modal-actions">
            <button 
              onClick={() => {setShowRepairForm(false); setSelectedVehicle(null);}} 
              className="btn secondary"
            >
              ❌ Cancel
            </button>
            <button 
              onClick={submitRepairRequest} 
              className="btn primary"
              disabled={!repairData.vehicleId || !repairData.issue || !repairData.description}
            >
              <Send className="w-4 h-4 mr-2" />
              🚀 Submit Request
            </button>
          </div>
        </div>
      </div>
    );
  };

  // New Job Card Form Component
  const NewJobCardForm = () => {
    const handleInputChange = (field, value) => {
      setNewJobData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const handlePartAdd = (part) => {
      const existingPart = newJobData.selectedParts.find(p => p.id === part.id);
      if (existingPart) {
        setNewJobData(prev => ({
          ...prev,
          selectedParts: prev.selectedParts.map(p => 
            p.id === part.id ? { ...p, quantity: p.quantity + 1 } : p
          )
        }));
      } else {
        setNewJobData(prev => ({
          ...prev,
          selectedParts: [...prev.selectedParts, { ...part, quantity: 1 }]
        }));
      }
      calculateEstimatedCost();
    };

    const handlePartRemove = (partId) => {
      setNewJobData(prev => ({
        ...prev,
        selectedParts: prev.selectedParts.filter(p => p.id !== partId)
      }));
      calculateEstimatedCost();
    };

    const updatePartQuantity = (partId, newQuantity) => {
      if (newQuantity <= 0) {
        handlePartRemove(partId);
        return;
      }
      
      setNewJobData(prev => ({
        ...prev,
        selectedParts: prev.selectedParts.map(p => 
          p.id === partId ? { ...p, quantity: Math.min(newQuantity, p.stock) } : p
        )
      }));
      calculateEstimatedCost();
    };

    const calculateEstimatedCost = () => {
      const partsCost = newJobData.selectedParts.reduce((total, part) => 
        total + (part.price * part.quantity), 0
      );
      const laborCost = newJobData.estimatedHours * 85; // $85 per hour
      const totalCost = partsCost + laborCost;
      
      setNewJobData(prev => ({
        ...prev,
        estimatedCost: totalCost
      }));
    };

    // Filter parts based on search term
    const filteredParts = inventory.filter(part => 
      part.name.toLowerCase().includes(partsSearchTerm.toLowerCase()) ||
      part.category.toLowerCase().includes(partsSearchTerm.toLowerCase()) ||
      part.barcode.includes(partsSearchTerm)
    );

    const handleSubmit = () => {
      if (!newJobData.customerId || !newJobData.vehicleId || !newJobData.description) {
        alert('Please fill in all required fields');
        return;
      }

      const newJob = {
        id: serviceJobs.length + 1,
        customerId: parseInt(newJobData.customerId),
        vehicleId: parseInt(newJobData.vehicleId),
        jobNumber: `SRV-${String(serviceJobs.length + 1).padStart(3, '0')}`,
        description: newJobData.description,
        status: newJobData.workStatus,
        assignedTech: newJobData.assignedTech,
        estimatedCost: newJobData.estimatedCost,
        startDate: new Date().toISOString().split('T')[0],
        parts: newJobData.selectedParts.map(part => ({ id: part.id, quantity: part.quantity })),
        laborHours: newJobData.estimatedHours,
        repairType: newJobData.repairType,
        priority: newJobData.priority,
        notes: newJobData.notes,
        createdDate: new Date().toISOString()
      };

      setServiceJobs(prev => [...prev, newJob]);
      
      // Add notification
      setNotifications(prev => [{
        id: Date.now(),
        type: 'success',
        message: `New job card ${newJob.jobNumber} created successfully`,
        time: 'Just now'
      }, ...prev]);

      // Reset form
      setNewJobData({
        customerId: '',
        vehicleId: '',
        description: '',
        repairType: 'Maintenance',
        priority: 'Medium',
        assignedTech: 'Mike Johnson',
        estimatedHours: 1,
        estimatedCost: 0,
        selectedParts: [],
        notes: '',
        workStatus: 'Scheduled'
      });
      setPartsSearchTerm('');

      setShowNewJobForm(false);
      alert(`Job card ${newJob.jobNumber} created successfully!`);
    };

    const selectedCustomer = customers.find(c => c.id === parseInt(newJobData.customerId));
    const customerVehicles = selectedCustomer ? vehicles.filter(v => v.customerId === selectedCustomer.id) : [];

    return (
      <div className="modal-overlay">
        <div className="modal-container large-modal">
          <div className="modal-header job-card-header">
            <h2>Create New Job Card</h2>
            <button 
              onClick={() => setShowNewJobForm(false)}
              className="close-btn"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          <div className="modal-content">
            <div className="job-form-grid">
              {/* Customer & Vehicle Selection */}
              <div className="form-section">
                <h3 className="section-title">Customer & Vehicle Information</h3>
                
                <div className="form-group">
                  <label>Customer *</label>
                  <select 
                    value={newJobData.customerId}
                    onChange={(e) => handleInputChange('customerId', e.target.value)}
                    className="form-select"
                    required
                  >
                    <option value="">Select Customer</option>
                    {customers.map(customer => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name} - {customer.phone}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedCustomer && (
                  <div className="customer-details">
                    <p><strong>Email:</strong> {selectedCustomer.email}</p>
                    <p><strong>Loyalty Points:</strong> {selectedCustomer.loyaltyPoints}</p>
                  </div>
                )}

                <div className="form-group">
                  <label>Vehicle *</label>
                  <select 
                    value={newJobData.vehicleId}
                    onChange={(e) => handleInputChange('vehicleId', e.target.value)}
                    className="form-select"
                    required
                    disabled={!selectedCustomer}
                  >
                    <option value="">Select Vehicle</option>
                    {customerVehicles.map(vehicle => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.make} {vehicle.model} ({vehicle.year}) - {vehicle.plateNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Job Details */}
              <div className="form-section">
                <h3 className="section-title">Job Details</h3>
                
                <div className="form-group">
                  <label>Job Description *</label>
                  <textarea 
                    value={newJobData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="form-textarea"
                    placeholder="Describe the work to be performed..."
                    rows="3"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Repair Type</label>
                    <select 
                      value={newJobData.repairType}
                      onChange={(e) => handleInputChange('repairType', e.target.value)}
                      className="form-select"
                    >
                      <option value="Maintenance">Maintenance</option>
                      <option value="Repair">Repair</option>
                      <option value="Diagnostic">Diagnostic</option>
                      <option value="Inspection">Inspection</option>
                      <option value="Warranty">Warranty Work</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Priority</label>
                    <select 
                      value={newJobData.priority}
                      onChange={(e) => handleInputChange('priority', e.target.value)}
                      className="form-select"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Work Status</label>
                    <select 
                      value={newJobData.workStatus}
                      onChange={(e) => handleInputChange('workStatus', e.target.value)}
                      className="form-select"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Pending Approval">Pending Approval</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Waiting for Parts">Waiting for Parts</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Assigned Technician</label>
                    <select 
                      value={newJobData.assignedTech}
                      onChange={(e) => handleInputChange('assignedTech', e.target.value)}
                      className="form-select"
                    >
                      {technicians.map(tech => (
                        <option key={tech} value={tech}>{tech}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Estimated Hours</label>
                  <input 
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={newJobData.estimatedHours}
                    onChange={(e) => {
                      handleInputChange('estimatedHours', parseFloat(e.target.value));
                      calculateEstimatedCost();
                    }}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Parts Selection */}
              <div className="form-section full-width">
                <h3 className="section-title">Required Parts</h3>
                
                <div className="parts-search-container">
                  <div className="parts-search-input">
                    <Search className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search parts by name, category, or barcode..."
                      value={partsSearchTerm}
                      onChange={(e) => setPartsSearchTerm(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
                
                <div className="parts-selection">
                  <div className="available-parts">
                    <h4>Available Parts</h4>
                    <div className="parts-grid">
                      {filteredParts.slice(0, 12).map(part => (
                        <div key={part.id} className="part-card mini">
                          <div className="part-info">
                            <h5>{part.name.substring(0, 30)}...</h5>
                            <p className="part-price">${part.price}</p>
                            <p className="part-stock">Stock: {part.stock}</p>
                            <p className="part-category">{part.category}</p>
                          </div>
                          <button 
                            onClick={() => handlePartAdd(part)}
                            className="btn small primary"
                            disabled={part.stock === 0}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                    {filteredParts.length === 0 && partsSearchTerm && (
                      <div className="no-results">
                        <p>No parts found matching "{partsSearchTerm}"</p>
                      </div>
                    )}
                  </div>

                  <div className="selected-parts">
                    <h4>Selected Parts</h4>
                    {newJobData.selectedParts.length > 0 ? (
                      <div className="selected-parts-list">
                        {newJobData.selectedParts.map(part => (
                          <div key={part.id} className="selected-part-item">
                            <div className="part-details">
                              <span className="part-name">{part.name}</span>
                              <div className="quantity-controls">
                                <button 
                                  onClick={() => updatePartQuantity(part.id, part.quantity - 1)}
                                  className="quantity-btn"
                                  disabled={part.quantity <= 1}
                                >
                                  -
                                </button>
                                <span className="part-qty">Qty: {part.quantity}</span>
                                <button 
                                  onClick={() => updatePartQuantity(part.id, part.quantity + 1)}
                                  className="quantity-btn"
                                  disabled={part.quantity >= part.stock}
                                >
                                  +
                                </button>
                              </div>
                              <span className="part-price">${(part.price * part.quantity).toFixed(2)}</span>
                            </div>
                            <button 
                              onClick={() => handlePartRemove(part.id)}
                              className="btn small danger"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="no-parts">No parts selected</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Notes & Cost */}
              <div className="form-section full-width">
                <div className="form-row">
                  <div className="form-group flex-2">
                    <label>Additional Notes</label>
                    <textarea 
                      value={newJobData.notes}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      className="form-textarea"
                      placeholder="Any additional notes or special instructions..."
                      rows="2"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Cost Breakdown</label>
                    <div className="cost-breakdown">
                      <div className="cost-row">
                        <span>Parts:</span>
                        <span>${newJobData.selectedParts.reduce((total, part) => total + (part.price * part.quantity), 0).toFixed(2)}</span>
                      </div>
                      <div className="cost-row">
                        <span>Labor ({newJobData.estimatedHours}h @ $85/h):</span>
                        <span>${(newJobData.estimatedHours * 85).toFixed(2)}</span>
                      </div>
                      <div className="cost-row total">
                        <span><strong>Total Estimate:</strong></span>
                        <span><strong>${newJobData.estimatedCost.toFixed(2)}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button 
              onClick={() => setShowNewJobForm(false)}
              className="btn secondary"
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit}
              className="btn primary"
            >
              <Save className="w-4 h-4 mr-2" />
              Create Job Card
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Bill Print Component
  const BillPrint = ({ bill }) => (
    <div ref={printRef} className="print-bill">
      <div className="bill-header">
        <div className="company-info">
          <h1>AutoService Pro</h1>
          <p>Complete Automotive Management System</p>
          <p>123 Service Street, Auto City, AC 12345</p>
          <p>Phone: (555) 123-4567 | Email: info@autoservicepro.com</p>
        </div>
      </div>
      
      <div className="bill-details">
        <div className="bill-info">
          <h2>INVOICE</h2>
          <p><strong>Bill #:</strong> {bill.billNumber}</p>
          <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
          <p><strong>Time:</strong> {new Date().toLocaleTimeString()}</p>
        </div>
        
        {bill.customer && (
          <div className="customer-details">
            <h3>Customer Information</h3>
            <p><strong>Name:</strong> {bill.customer.name}</p>
            <p><strong>Phone:</strong> {bill.customer.phone}</p>
            <p><strong>Email:</strong> {bill.customer.email}</p>
          </div>
        )}
      </div>
      
      <table className="bill-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Barcode</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {bill.items.map((item, index) => (
            <tr key={index}>
              <td>{item.name}</td>
              <td>{item.barcode}</td>
              <td>{item.quantity}</td>
              <td>${item.price.toFixed(2)}</td>
              <td>${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="bill-totals">
        <div className="totals-row">
          <span>Subtotal:</span>
          <span>${bill.total.toFixed(2)}</span>
        </div>
        <div className="totals-row">
          <span>Tax (8%):</span>
          <span>${(bill.total * 0.08).toFixed(2)}</span>
        </div>
        <div className="totals-row final-total">
          <span><strong>Total:</strong></span>
          <span><strong>${(bill.total * 1.08).toFixed(2)}</strong></span>
        </div>
      </div>
      
      <div className="bill-footer">
        <p>Thank you for choosing AutoService Pro!</p>
        <p>Visit us again for all your automotive needs.</p>
        <p className="barcode-display">*{bill.billNumber}*</p>
      </div>
    </div>
  );

  // Vehicle Repair Center View
  const RepairCenterView = () => (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Vehicle Repair Center</h2>
        <button 
          onClick={() => setShowRepairForm(true)}
          className="btn primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Repair Request
        </button>
      </div>

      <div className="repair-stats">
        <div className="stat-card blue">
          <div className="stat-content">
            <div>
              <p className="stat-label">Active Repairs</p>
              <p className="stat-value">{vehicles.filter(v => v.status === 'In Repair').length}</p>
            </div>
            <Wrench className="stat-icon-small" />
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-content">
            <div>
              <p className="stat-label">Pending Requests</p>
              <p className="stat-value">{repairRequests.filter(r => r.status === 'Pending').length}</p>
            </div>
            <Clock className="stat-icon-small" />
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-content">
            <div>
              <p className="stat-label">Completed Today</p>
              <p className="stat-value">{serviceJobs.filter(j => j.status === 'Completed').length}</p>
            </div>
            <CheckCircle className="stat-icon-small" />
          </div>
        </div>
      </div>

      <div className="repair-sections">
        <div className="repair-requests-section">
          <h3>Recent Repair Requests</h3>
          <div className="repair-requests-list">
            {repairRequests.length > 0 ? repairRequests.map(request => {
              const vehicle = vehicles.find(v => v.id === parseInt(request.vehicleId));
              return (
                <div key={request.id} className="repair-request-card">
                  <div className="request-header">
                    <div className="request-info">
                      <h4>{request.issue}</h4>
                      <p>{vehicle?.make} {vehicle?.model} - {vehicle?.plateNumber}</p>
                      <p className="request-customer">{request.customer?.name}</p>
                    </div>
                    <div className="request-status">
                      <span className={`status-badge ${request.priority.toLowerCase()}`}>
                        {request.priority}
                      </span>
                      <p className="request-date">{request.requestDate}</p>
                    </div>
                  </div>
                  <div className="request-description">
                    <p>{request.description}</p>
                  </div>
                  <div className="request-parts">
                    <h5>Required Parts:</h5>
                    <div className="parts-list">
                      {request.requiredParts.map(part => (
                        <span key={part.id} className="part-tag">
                          {part.name} - ${part.price}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="request-actions">
                    <button className="btn secondary small">
                      View Details
                    </button>
                    <button className="btn primary small">
                      Approve & Start
                    </button>
                  </div>
                </div>
              );
            }) : (
              <div className="empty-state">
                <Wrench className="w-12 h-12 text-gray-400 mb-4" />
                <p>No repair requests yet</p>
                <button 
                  onClick={() => setShowRepairForm(true)}
                  className="btn primary"
                >
                  Create First Request
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="vehicles-status-section">
          <h3>Vehicle Status Overview</h3>
          <div className="vehicles-grid">
            {vehicles.map(vehicle => {
              const customer = customers.find(c => c.id === vehicle.customerId);
              const activeJob = serviceJobs.find(j => j.vehicleId === vehicle.id && j.status === 'In Progress');
              return (
                <div key={vehicle.id} className="vehicle-status-card">
                  <div className="vehicle-header">
                    <div className="vehicle-info">
                      <h4>{vehicle.make} {vehicle.model}</h4>
                      <p>{vehicle.plateNumber} - {vehicle.year}</p>
                      <p className="vehicle-customer">{customer?.name}</p>
                    </div>
                    <span className={`vehicle-status-badge ${vehicle.status.toLowerCase().replace(' ', '-')}`}>
                      {vehicle.status}
                    </span>
                  </div>
                  
                  {activeJob && (
                    <div className="active-job">
                      <p><strong>Current Job:</strong> {activeJob.jobNumber}</p>
                      <p>{activeJob.description}</p>
                      <p><strong>Technician:</strong> {activeJob.assignedTech}</p>
                    </div>
                  )}
                  
                  <div className="vehicle-actions">
                    <button 
                      onClick={() => {
                        setSelectedVehicle(vehicle);
                        setShowRepairForm(true);
                      }}
                      className="btn secondary small"
                    >
                      Request Repair
                    </button>
                    <button className="btn primary small">
                      View History
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showRepairForm && <VehicleRepairForm />}
    </div>
  );

  // Enhanced Dashboard View
  const DashboardView = () => (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard Overview</h2>
          <p className="page-subtitle">Welcome back! Here's what's happening at your auto service center today.</p>
        </div>
        <div className="page-time">
          <p>Last updated</p>
          <p className="time-value">{new Date().toLocaleTimeString()}</p>
        </div>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card green">
          <div className="stat-content">
            <div>
              <p className="stat-label">Today's Revenue</p>
              <p className="stat-value">${salesData.today.toLocaleString()}</p>
              <p className="stat-change">↑ 12.5% from yesterday</p>
            </div>
            <div className="stat-icon">
              <DollarSign />
            </div>
          </div>
        </div>
        
        <div className="stat-card blue">
          <div className="stat-content">
            <div>
              <p className="stat-label">Active Service Jobs</p>
              <p className="stat-value">{serviceJobs.filter(job => job.status === 'In Progress').length}</p>
              <p className="stat-change">{serviceJobs.filter(job => job.status === 'Scheduled').length} scheduled</p>
            </div>
            <div className="stat-icon">
              <Wrench />
            </div>
          </div>
        </div>
        
        <div className="stat-card orange">
          <div className="stat-content">
            <div>
              <p className="stat-label">Vehicles in Repair</p>
              <p className="stat-value">
                {vehicles.filter(vehicle => vehicle.status === 'In Repair').length}
              </p>
              <p className="stat-change">Active repair jobs</p>
            </div>
            <div className="stat-icon">
              <AlertTriangle />
            </div>
          </div>
        </div>
        
        <div className="stat-card purple">
          <div className="stat-content">
            <div>
              <p className="stat-label">Total Customers</p>
              <p className="stat-value">{customers.length}</p>
              <p className="stat-change">Active accounts</p>
            </div>
            <div className="stat-icon">
              <Users />
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <div className="card">
            <div className="card-header">
              <h3>Recent Service Jobs</h3>
              <button 
                onClick={() => setCurrentView('service')}
                className="view-all-btn"
              >
                View All →
              </button>
            </div>
            <div className="job-list">
              {serviceJobs.slice(0, 3).map(job => {
                const customer = customers.find(c => c.id === job.customerId);
                const vehicle = vehicles.find(v => v.id === job.vehicleId);
                return (
                  <div key={job.id} className="job-item">
                    <div className="job-info">
                      <div className={`job-status ${job.status.toLowerCase().replace(' ', '-')}`}></div>
                      <div>
                        <p className="job-number">{job.jobNumber}</p>
                        <p className="job-customer">{customer?.name} - {vehicle?.make} {vehicle?.model}</p>
                        <p className="job-description">{job.description}</p>
                      </div>
                    </div>
                    <div className="job-details">
                      <span className={`status-badge ${job.status.toLowerCase().replace(' ', '-')}`}>
                        {job.status}
                      </span>
                      <p className="job-cost">${job.estimatedCost}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="dashboard-sidebar">
          <div className="card">
            <h3 className="card-title">Stock Alerts</h3>
            <div className="alert-list">
              {inventory.filter(item => item.stock <= item.lowStockAlert).slice(0, 4).map(item => (
                <div key={item.id} className="alert-item">
                  <div>
                    <p className="alert-name">{item.name.substring(0, 20)}...</p>
                    <p className="alert-stock">Stock: {item.stock}</p>
                    <p className="alert-barcode">Barcode: {item.barcode}</p>
                  </div>
                  <button className="reorder-btn">
                    Reorder
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bottom-grid">
        <div className="card">
          <h3 className="card-title">Revenue Trends</h3>
          <div className="revenue-list">
            <div className="revenue-item">
              <span>Today</span>
              <span className="revenue-value green">${salesData.today.toLocaleString()}</span>
            </div>
            <div className="revenue-item">
              <span>This Week</span>
              <span className="revenue-value blue">${salesData.week.toLocaleString()}</span>
            </div>
            <div className="revenue-item">
              <span>This Month</span>
              <span className="revenue-value purple">${salesData.month.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Quick Actions</h3>
          <div className="action-grid">
            <button 
              onClick={() => setCurrentView('sales')}
              className="action-btn blue"
            >
              <ShoppingCart />
              <p>New Sale</p>
            </button>
            <button 
              onClick={() => setCurrentView('repair-center')}
              className="action-btn green"
            >
              <Settings />
              <p>New Repair</p>
            </button>
            <button 
              onClick={() => setCurrentView('customers')}
              className="action-btn purple"
            >
              <Users />
              <p>Add Customer</p>
            </button>
            <button 
              onClick={() => setShowBarcodeScanner(true)}
              className="action-btn orange"
            >
              <Scan />
              <p>Scan Barcode</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Enhanced Sales & Billing View with Barcode Scanning
  const SalesView = () => (
    <div className="page-container">
      <h2 className="page-title">Sales & Billing</h2>
      
      <div className="sales-grid">
        <div className="sales-main">
          <div className="card">
            <div className="card-header">
              <h3>Product Catalog</h3>
              <div className="search-controls">
                <div className="search-box">
                  <Search className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search by name or barcode..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                <button 
                  onClick={() => setShowBarcodeScanner(true)}
                  className="btn secondary"
                >
                  <Scan className="w-4 h-4 mr-2" />
                  Scan Barcode
                </button>
              </div>
            </div>
            
            <div className="product-grid">
              {inventory.filter(item => 
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.barcode.includes(searchTerm)
              ).map(item => (
                <div key={item.id} className="product-card">
                  <div className="product-header">
                    <h4 className="product-name">{item.name}</h4>
                    <span className="product-category">{item.category}</span>
                  </div>
                  <div className="product-details">
                    <p className="product-barcode">
                      <Scan className="w-3 h-3 inline mr-1" />
                      {item.barcode}
                    </p>
                    <p className="product-supplier">Supplier: {item.supplier}</p>
                  </div>
                  <div className="product-footer">
                    <div>
                      <p className="product-price">${item.price}</p>
                      <p className={`product-stock ${item.stock <= item.lowStockAlert ? 'low-stock' : ''}`}>
                        Stock: {item.stock}
                      </p>
                    </div>
                    <button 
                      onClick={() => addToBill(item)}
                      className="add-btn"
                      disabled={item.stock === 0}
                    >
                      {item.stock === 0 ? 'Out of Stock' : 'Add to Bill'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="bill-panel">
          <div className="card">
            <div className="card-header">
              <h3>Current Bill</h3>
              <div className="bill-number">
                #{currentBill.billNumber || generateBillNumber()}
              </div>
            </div>
            
            {currentBill.customer && (
              <div className="customer-info">
                <p className="customer-name">{currentBill.customer.name}</p>
                <p className="customer-phone">{currentBill.customer.phone}</p>
              </div>
            )}
            
            <div className="bill-items">
              {currentBill.items.map((item, index) => (
                <div key={index} className="bill-item">
                  <div>
                    <p className="bill-item-name">{item.name}</p>
                    <p className="bill-item-qty">Qty: {item.quantity}</p>
                    <p className="bill-item-barcode">{item.barcode}</p>
                  </div>
                  <div className="bill-item-actions">
                    <p className="bill-item-price">${(item.price * item.quantity).toFixed(2)}</p>
                    <div className="quantity-controls">
                      <button 
                        onClick={() => updateQuantity(index, -1)}
                        className="quantity-btn"
                      >
                        -
                      </button>
                      <span className="quantity-display">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(index, 1)}
                        className="quantity-btn"
                      >
                        +
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromBill(index)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              {currentBill.items.length === 0 && (
                <p className="empty-bill">No items in bill</p>
              )}
            </div>
            
            <div className="bill-totals">
              <div className="total-row">
                <span>Subtotal:</span>
                <span>${currentBill.total.toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>Tax (8%):</span>
                <span>${(currentBill.total * 0.08).toFixed(2)}</span>
              </div>
              <div className="total-row final">
                <span>Total:</span>
                <span>${(currentBill.total * 1.08).toFixed(2)}</span>
              </div>
            </div>
            
            <div className="bill-actions">
              <button 
                className="btn primary" 
                disabled={currentBill.items.length === 0}
                onClick={processPayment}
              >
                <CreditCard />
                Process Payment
              </button>
              <button 
                className="btn secondary" 
                disabled={currentBill.items.length === 0}
                onClick={printBill}
              >
                <Printer />
                Print Bill
              </button>
              <button 
                onClick={clearBill}
                className="btn danger"
                disabled={currentBill.items.length === 0}
              >
                Clear Bill
              </button>
            </div>
          </div>
        </div>
      </div>

      {showBarcodeScanner && <BarcodeScanner />}
    </div>
  );

  // Enhanced Service Center View
  const ServiceView = () => (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Service Center</h2>
        <div className="header-actions">
          <button 
            onClick={() => setCurrentView('repair-center')}
            className="btn secondary"
          >
            <Settings className="w-4 h-4 mr-2" />
            Repair Center
          </button>
          <button 
            onClick={() => setShowNewJobForm(true)}
            className="btn primary"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Job Card
          </button>
        </div>
      </div>
      
      <div className="service-stats">
        <div className="stat-card blue">
          <div className="stat-content">
            <div>
              <p className="stat-label">In Progress</p>
              <p className="stat-value">{serviceJobs.filter(job => job.status === 'In Progress').length}</p>
            </div>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-content">
            <div>
              <p className="stat-label">Completed</p>
              <p className="stat-value">{serviceJobs.filter(job => job.status === 'Completed').length}</p>
            </div>
          </div>
        </div>
        <div className="stat-card orange">
          <div className="stat-content">
            <div>
              <p className="stat-label">Pending</p>
              <p className="stat-value">{serviceJobs.filter(job => job.status === 'Pending Approval').length}</p>
            </div>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-content">
            <div>
              <p className="stat-label">Scheduled</p>
              <p className="stat-value">{serviceJobs.filter(job => job.status === 'Scheduled').length}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Job #</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Customer</th>
              <th>Vehicle</th>
              <th>Type</th>
              <th>Technician</th>
              <th>Description</th>
              <th>Estimate</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {serviceJobs.map(job => {
              const customer = customers.find(c => c.id === job.customerId);
              const vehicle = vehicles.find(v => v.id === job.vehicleId);
              return (
                <tr key={job.id}>
                  <td className="job-number">{job.jobNumber}</td>
                  <td>
                    <span className={`status-badge ${job.status.toLowerCase().replace(' ', '-')}`}>
                      {job.status}
                    </span>
                  </td>
                  <td>
                    <span className={`priority-badge ${job.priority.toLowerCase()}`}>
                      {job.priority}
                    </span>
                  </td>
                  <td>{customer?.name}</td>
                  <td>{vehicle?.make} {vehicle?.model} ({vehicle?.year})</td>
                  <td>
                    <span className="repair-type-badge">{job.repairType}</span>
                  </td>
                  <td>{job.assignedTech}</td>
                  <td className="description">{job.description}</td>
                  <td className="estimate">${job.estimatedCost.toFixed(2)}</td>
                  <td className="actions">
                    <button className="action-btn" title="Edit Job">
                      <Edit />
                    </button>
                    <button className="action-btn" title="Mark Complete">
                      <CheckCircle />
                    </button>
                    <button 
                      onClick={() => requestPartsForJob(job)}
                      className="action-btn"
                      title="Request Parts"
                    >
                      <Package />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showNewJobForm && <NewJobCardForm />}
    </div>
  );

  // Customer Management View
  const CustomersView = () => (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Customer Management</h2>
        <button className="btn primary">
          <Plus className="w-4 h-4 mr-2" />
          Add Customer
        </button>
      </div>
      
      <div className="customer-grid">
        {customers.map(customer => {
          const customerVehicles = vehicles.filter(v => v.customerId === customer.id);
          return (
            <div key={customer.id} className="customer-card">
              <div className="customer-header">
                <div className="customer-info">
                  <div className="customer-avatar">
                    <User />
                  </div>
                  <div>
                    <h3 className="customer-name">{customer.name}</h3>
                    <p className="loyalty-points">Loyalty Points: {customer.loyaltyPoints}</p>
                  </div>
                </div>
                <button className="edit-btn">
                  <Edit />
                </button>
              </div>
              
              <div className="customer-details">
                <div className="detail-item">
                  <Phone />
                  {customer.phone}
                </div>
                <div className="detail-item">
                  <Mail />
                  {customer.email}
                </div>
                <div className="detail-item">
                  <Calendar />
                  Joined: {new Date(customer.joinDate).toLocaleDateString()}
                </div>
              </div>
              
              <div className="vehicles-section">
                <h4>Vehicles ({customerVehicles.length})</h4>
                {customerVehicles.map(vehicle => (
                  <div key={vehicle.id} className="vehicle-item">
                    <Car />
                    <span>{vehicle.make} {vehicle.model} ({vehicle.year}) - {vehicle.plateNumber}</span>
                    <span className={`vehicle-status-mini ${vehicle.status.toLowerCase().replace(' ', '-')}`}>
                      {vehicle.status}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="customer-actions">
                <button className="btn primary">View History</button>
                <button className="btn secondary">Send Reminder</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // Inventory Management View
  const InventoryView = () => (
    <div className="page-container">
      <div className="page-header">
        <h2 className="page-title">Inventory Management</h2>
        <div className="header-actions">
          <button 
            onClick={() => setShowBarcodeScanner(true)}
            className="btn secondary"
          >
            <Scan className="w-4 h-4 mr-2" />
            Scan Barcode
          </button>
          <button className="btn primary">
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </button>
        </div>
      </div>
      
      <div className="card table-card">
        <div className="table-header">
          <div className="search-filters">
            <div className="search-box">
              <Search />
              <input
                type="text"
                placeholder="Search inventory..."
                className="search-input"
              />
            </div>
            <select className="filter-select">
              <option>All Categories</option>
              <option>Engine Parts</option>
              <option>Brake System</option>
              <option>Lighting</option>
              <option>Electrical</option>
              <option>Tires</option>
              <option>Suspension</option>
              <option>Accessories</option>
            </select>
          </div>
        </div>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Barcode</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map(item => (
              <tr key={item.id} className={item.stock <= item.lowStockAlert ? 'low-stock-row' : ''}>
                <td>
                  <div className="product-info">
                    <div className="product-name">{item.name}</div>
                    <div className="supplier-name">{item.supplier}</div>
                  </div>
                </td>
                <td>{item.category}</td>
                <td>
                  <div className="barcode-cell">
                    <Scan className="w-3 h-3 inline mr-1" />
                    {item.barcode}
                  </div>
                </td>
                <td>${item.price}</td>
                <td>{item.stock}</td>
                <td>
                  <span className={`status-badge ${item.stock <= item.lowStockAlert ? 'low-stock' : 'in-stock'}`}>
                    {item.stock <= item.lowStockAlert ? 'Low Stock' : 'In Stock'}
                  </span>
                </td>
                <td className="actions">
                  <button className="action-btn">
                    <Edit />
                  </button>
                  <button className="action-btn danger">
                    <Trash2 />
                  </button>
                  <button 
                    className="action-btn"
                    onClick={() => {
                      setBarcodeInput(item.barcode);
                      setShowBarcodeScanner(true);
                    }}
                    title="Show Barcode"
                  >
                    <Scan />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showBarcodeScanner && <BarcodeScanner />}
    </div>
  );

  // Reports View
  const ReportsView = () => {
    return (
      <div className="page-container">
        <h2 className="page-title">Reports & Analytics</h2>
        
        <div className="reports-grid">
          <div className="card">
            <h3 className="card-title">Recent Activity</h3>
            <div className="activity-list">
              <div className="activity-item">
                <div className="activity-dot green"></div>
                <div>
                  <p className="activity-text">
                    Payment processed - Bill #{currentBill.billNumber || 'BILL-000001'}
                  </p>
                  <p className="activity-time">
                    2 minutes ago - ${currentBill.total > 0 ? (currentBill.total * 1.08).toFixed(2) : '0.00'}
                  </p>
                </div>
              </div>
              <div className="activity-item">
                <div className="activity-dot blue"></div>
                <div>
                  <p className="activity-text">New repair request submitted</p>
                  <p className="activity-time">15 minutes ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Utility functions
  const generateBillNumber = () => {
    return 'BILL-' + Date.now().toString().slice(-6);
  };

  const handleBarcodeSearch = () => {
    const item = inventory.find(item => item.barcode === barcodeInput);
    if (item) {
      addToBill(item);
      setBarcodeInput('');
      setShowBarcodeScanner(false);
      // Add notification
      setNotifications(prev => [{
        id: Date.now(),
        type: 'success',
        message: `Product ${item.name} added to bill`,
        time: 'Just now'
      }, ...prev]);
    } else {
      alert('Product not found with barcode: ' + barcodeInput);
    }
  };

  const addToBill = (item) => {
    if (item.stock === 0) {
      alert('This item is out of stock!');
      return;
    }
    
    const newItems = [...currentBill.items];
    const existingItem = newItems.find(billItem => billItem.id === item.id);
    
    if (existingItem) {
      if (existingItem.quantity < item.stock) {
        existingItem.quantity += 1;
      } else {
        alert('Insufficient stock. Available quantity: ' + item.stock);
        return;
      }
    } else {
      newItems.push({ ...item, quantity: 1 });
    }
    
    const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const billNumber = currentBill.billNumber || generateBillNumber();
    setCurrentBill({ ...currentBill, items: newItems, total, billNumber });
  };

  const removeFromBill = (index) => {
    const newItems = [...currentBill.items];
    newItems.splice(index, 1);
    const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCurrentBill({ ...currentBill, items: newItems, total });
  };

  const updateQuantity = (index, change) => {
    const newItems = [...currentBill.items];
    const item = newItems[index];
    const inventoryItem = inventory.find(inv => inv.id === item.id);
    
    const newQuantity = item.quantity + change;
    if (newQuantity <= 0) {
      removeFromBill(index);
      return;
    }
    
    if (newQuantity > inventoryItem.stock) {
      alert('Insufficient stock. Available quantity: ' + inventoryItem.stock);
      return;
    }
    
    item.quantity = newQuantity;
    const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCurrentBill({ ...currentBill, items: newItems, total });
  };

  const clearBill = () => {
    setCurrentBill({ items: [], total: 0, customer: null, billNumber: null });
  };

  const processPayment = () => {
    if (currentBill.items.length === 0) {
      alert('No items in bill to process payment');
      return;
    }

    const finalBill = {
      ...currentBill,
      billNumber: currentBill.billNumber || generateBillNumber(),
      date: new Date().toISOString(),
      finalTotal: currentBill.total * 1.08
    };
    
    // Update inventory - reduce stock for sold items
    const updatedInventory = inventory.map(item => {
      const soldItem = currentBill.items.find(billItem => billItem.id === item.id);
      if (soldItem) {
        return { ...item, stock: item.stock - soldItem.quantity };
      }
      return item;
    });
    setInventory(updatedInventory);
    
    // Save to bill history
    setBillHistory(prev => [finalBill, ...prev]);
    
    // Add notification
    setNotifications(prev => [{
      id: Date.now(),
      type: 'success',
      message: `Payment processed successfully - Bill #${finalBill.billNumber}`,
      time: 'Just now'
    }, ...prev]);
    
    // Clear current bill
    clearBill();
    
    alert(`Payment processed successfully!\nBill #${finalBill.billNumber}\nTotal: ${finalBill.finalTotal.toFixed(2)}`);
  };

  const printBill = () => {
    if (currentBill.items.length === 0) {
      alert('No items in bill to print');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    
    const billToPrint = {
      ...currentBill,
      billNumber: currentBill.billNumber || generateBillNumber()
    };
    
    const printContent = `
      <html>
        <head>
          <title>Bill - ${billToPrint.billNumber}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              line-height: 1.4;
            }
            .bill-header { 
              text-align: center; 
              border-bottom: 2px solid #000; 
              padding-bottom: 20px; 
              margin-bottom: 20px; 
            }
            .company-info h1 {
              font-size: 2rem;
              margin: 0 0 0.5rem 0;
              color: #1f2937;
            }
            .company-info p {
              margin: 0.25rem 0;
              color: #6b7280;
            }
            .bill-details { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 20px; 
            }
            .bill-info h2 {
              font-size: 1.5rem;
              margin: 0 0 1rem 0;
              color: #1f2937;
            }
            .bill-info p, .customer-details p {
              margin: 0.25rem 0;
            }
            .customer-details h3 {
              font-size: 1.125rem;
              margin: 0 0 0.5rem 0;
              color: #1f2937;
            }
            .bill-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 20px; 
            }
            .bill-table th, .bill-table td { 
              border: 1px solid #000; 
              padding: 8px; 
              text-align: left; 
            }
            .bill-table th { 
              background-color: #f0f0f0; 
              font-weight: 600;
            }
            .bill-totals { 
              text-align: right; 
              margin-top: 20px;
            }
            .totals-row { 
              margin-bottom: 5px; 
              display: flex; 
              justify-content: space-between; 
              max-width: 300px; 
              margin-left: auto;
            }
            .final-total { 
              font-size: 1.2em; 
              border-top: 2px solid #000; 
              padding-top: 10px; 
              font-weight: 700;
            }
            .bill-footer { 
              text-align: center; 
              margin-top: 30px; 
              border-top: 1px solid #000; 
              padding-top: 20px; 
            }
            .barcode-display { 
              font-family: 'Courier New', monospace; 
              font-size: 1.5em; 
              margin-top: 1rem;
            }
          </style>
        </head>
        <body>
          <div class="bill-header">
            <div class="company-info">
              <h1>AutoService Pro</h1>
              <p>Complete Automotive Management System</p>
              <p>123 Service Street, Auto City, AC 12345</p>
              <p>Phone: (555) 123-4567 | Email: info@autoservicepro.com</p>
            </div>
          </div>
          
          <div class="bill-details">
            <div class="bill-info">
              <h2>INVOICE</h2>
              <p><strong>Bill #:</strong> ${billToPrint.billNumber}</p>
              <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
              <p><strong>Time:</strong> ${new Date().toLocaleTimeString()}</p>
            </div>
            
            ${billToPrint.customer ? `
              <div class="customer-details">
                <h3>Customer Information</h3>
                <p><strong>Name:</strong> ${billToPrint.customer.name}</p>
                <p><strong>Phone:</strong> ${billToPrint.customer.phone}</p>
                <p><strong>Email:</strong> ${billToPrint.customer.email}</p>
              </div>
            ` : ''}
          </div>
          
          <table class="bill-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Barcode</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${billToPrint.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.barcode}</td>
                  <td>${item.quantity}</td>
                  <td>${item.price.toFixed(2)}</td>
                  <td>${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="bill-totals">
            <div class="totals-row">
              <span>Subtotal:</span>
              <span>${billToPrint.total.toFixed(2)}</span>
            </div>
            <div class="totals-row">
              <span>Tax (8%):</span>
              <span>${(billToPrint.total * 0.08).toFixed(2)}</span>
            </div>
            <div class="totals-row final-total">
              <span><strong>Total:</strong></span>
              <span><strong>${(billToPrint.total * 1.08).toFixed(2)}</strong></span>
            </div>
          </div>
          
          <div class="bill-footer">
            <p>Thank you for choosing AutoService Pro!</p>
            <p>Visit us again for all your automotive needs.</p>
            <p class="barcode-display">*${billToPrint.billNumber}*</p>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  const requestPartsForJob = (job) => {
    // Create parts request for service job
    const partsRequest = {
      jobId: job.id,
      jobNumber: job.jobNumber,
      requestedParts: job.parts || [],
      requestDate: new Date().toISOString(),
      status: 'Pending'
    };
    
    // Add notification
    setNotifications(prev => [{
      id: Date.now(),
      type: 'info',
      message: `Parts requested for job ${job.jobNumber}`,
      time: 'Just now'
    }, ...prev]);
    
    alert(`Parts request submitted for job ${job.jobNumber}\nRequested parts will be processed shortly.`);
  };

  // Main render
  return (
    <div className="app">
      <Navigation />
      
      {currentView === 'dashboard' && <DashboardView />}
      {currentView === 'sales' && <SalesView />}
      {currentView === 'service' && <ServiceView />}
      {currentView === 'repair-center' && <RepairCenterView />}
      {currentView === 'customers' && <CustomersView />}
      {currentView === 'inventory' && <InventoryView />}
      {currentView === 'reports' && <ReportsView />}

      {/* Hidden print component */}
      <div style={{ display: 'none' }}>
        <BillPrint bill={currentBill} />
      </div>
    </div>
  );
};

export default AutoPOSSystem;
