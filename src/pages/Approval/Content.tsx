import { useState } from 'react';

interface DataItem {
  id: number;
  jevNo: string;
  date: string;
  uacsCode: string;
  description: string;
  amount: string;
}

function Content() {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<DataItem | null>(null);
  const [formData, setFormData] = useState({
    jevNo: '',
    date: '',
    uacsCode: '',
    description: '',
    amount: ''
  });

  const [pendingData, setPendingData] = useState<DataItem[]>([
    { id: 1, jevNo: 'JEV-2026-0051', date: '2026-02-01', uacsCode: '5-02-03-010', description: 'Office supplies - pens, paper & toner Q1', amount: '₱12,450.00' },
    { id: 2, jevNo: 'JEV-2026-0052', date: '2026-02-02', uacsCode: '5-01-04-010', description: 'Electricity bill - January 2026 consumption', amount: '₱42,380.00' },
    { id: 3, jevNo: 'JEV-2026-0053', date: '2026-02-02', uacsCode: '5-02-05-020', description: 'Janitorial supplies - floor wax & disinfectants', amount: '₱18,450.00' },
    { id: 4, jevNo: 'JEV-2026-0054', date: '2026-02-03', uacsCode: '5-02-99-990', description: 'Training materials - seminar kits & handouts', amount: '₱15,000.00' },
    { id: 5, jevNo: 'JEV-2026-0055', date: '2026-02-04', uacsCode: '5-01-02-010', description: 'Water bill - January to February 2026', amount: '₱8,120.00' },
    { id: 6, jevNo: 'JEV-2026-0056', date: '2026-02-05', uacsCode: '5-02-03-020', description: 'Printer ink cartridges & specialty paper', amount: '₱21,890.00' },
  ]);

  const [finalApprovalData, setFinalApprovalData] = useState<DataItem[]>([
    { id: 7, jevNo: 'JEV-2026-0045', date: '2026-01-28', uacsCode: '5-02-01-010', description: 'Office furniture - chairs and desks', amount: '₱85,000.00' },
    { id: 8, jevNo: 'JEV-2026-0046', date: '2026-01-29', uacsCode: '5-01-03-010', description: 'Internet service - January 2026', amount: '₱3,500.00' },
  ]);

  const currentData = activeTab === 'pending' ? pendingData : finalApprovalData;

  const handleRowSelect = (id: number) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter(rowId => rowId !== id));
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedRows(currentData.map(item => item.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleChooseFile = () => {
    console.log('Choose file clicked');
  };

  const handleVerifySelected = () => {
    console.log('Verify selected:', selectedRows);
  };

  const handleEdit = (id: number) => {
    const allData = [...pendingData, ...finalApprovalData];
    const item = allData.find(data => data.id === id);
    if (item) {
      setEditingItem(item);
      setFormData({
        jevNo: item.jevNo,
        date: item.date,
        uacsCode: item.uacsCode,
        description: item.description,
        amount: item.amount.replace('₱', '').trim()
      });
      setShowModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({
      jevNo: '',
      date: '',
      uacsCode: '',
      description: '',
      amount: ''
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'amount') {
      const numericValue = value.replace(/[^0-9.,]/g, '');
      setFormData(prev => ({
        ...prev,
        [name]: numericValue
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSaveChanges = () => {
    if (editingItem) {
      let cleanAmount = formData.amount.replace('₱', '').trim();
      
      if (!cleanAmount.includes('.')) {
        cleanAmount = cleanAmount + '.00';
      } else if (cleanAmount.split('.')[1].length === 1) {
        cleanAmount = cleanAmount + '0';
      }
      
      const formattedAmount = `₱${cleanAmount}`;

      const updatedItem = {
        ...editingItem,
        ...formData,
        amount: formattedAmount
      };

      if (activeTab === 'pending') {
        setPendingData(prev => prev.map(item => 
          item.id === editingItem.id ? updatedItem : item
        ));
      } else {
        setFinalApprovalData(prev => prev.map(item => 
          item.id === editingItem.id ? updatedItem : item
        ));
      }

      handleCloseModal();
    }
  };

  return (
    <div className="content-container">
      <h2 className="mb-4">Approval Queue</h2>

      <div className="mb-4">
        <ul className="nav nav-tabs">
          <li className="nav-item flex-fill">
            <button
              className={`nav-link w-100 ${activeTab === 'pending' ? 'active' : ''}`}
              onClick={() => setActiveTab('pending')}
              style={{
                backgroundColor: activeTab === 'pending' ? '#6FAB23' : 'transparent',
                color: activeTab === 'pending' ? '#ffffff' : '#495057',
                border: 'none',
                fontWeight: activeTab === 'pending' ? 'bold' : 'normal'
              }}
            >
              Pending Verification
            </button>
          </li>
          <li className="nav-item flex-fill">
            <button
              className={`nav-link w-100 ${activeTab === 'final' ? 'active' : ''}`}
              onClick={() => setActiveTab('final')}
              style={{
                backgroundColor: activeTab === 'final' ? '#6FAB23' : 'transparent',
                color: activeTab === 'final' ? '#ffffff' : '#495057',
                border: 'none',
                fontWeight: activeTab === 'final' ? 'bold' : 'normal'
              }}
            >
              Final Approval
            </button>
          </li>
        </ul>
      </div>

      <div className="table-responsive">
        <table className="table table-hover">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={selectedRows.length === currentData.length && currentData.length > 0}
                />
              </th>
              <th>JEV No.</th>
              <th>Date</th>
              <th>UACS Code</th>
              <th>Description</th>
              <th className="text-end">Amount</th>
              <th className="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {currentData.map((item) => (
              <tr key={item.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedRows.includes(item.id)}
                    onChange={() => handleRowSelect(item.id)}
                  />
                </td>
                <td>{item.jevNo}</td>
                <td>{item.date}</td>
                <td>{item.uacsCode}</td>
                <td>{item.description}</td>
                <td className="text-end">{item.amount}</td>
                <td className="text-center">
                  <button
                    className="btn btn-sm"
                    onClick={() => handleEdit(item.id)}
                    style={{ backgroundColor: 'transparent', border: 'none', padding: '0.25rem 0.5rem' }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      fill="#6FAB23"
                      className="bi bi-pencil-square"
                      viewBox="0 0 16 16"
                    >
                      <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
                      <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-3">
        <button
          className="btn px-4"
          onClick={handleChooseFile}
          style={{ backgroundColor: '#6FAB23', color: '#ffffff' }}
        >
          Choose File
        </button>
        <button
          className="btn px-4"
          onClick={handleVerifySelected}
          style={{ backgroundColor: '#6FAB23', color: '#ffffff' }}
          disabled={selectedRows.length === 0}
        >
          Verify Selected
        </button>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header" style={{ backgroundColor: '#6FAB23', color: '#ffffff' }}>
                <h5 className="modal-title">Edit Entry</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseModal}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <form>
                  <div className="mb-3">
                    <label className="form-label" style={{ color: '#495057', fontWeight: '500' }}>JEV No.</label>
                    <input
                      type="text"
                      className="form-control"
                      name="jevNo"
                      value={formData.jevNo}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ color: '#495057', fontWeight: '500' }}>Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ color: '#495057', fontWeight: '500' }}>UACS Code</label>
                    <input
                      type="text"
                      className="form-control"
                      name="uacsCode"
                      value={formData.uacsCode}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ color: '#495057', fontWeight: '500' }}>Description</label>
                    <textarea
                      className="form-control"
                      name="description"
                      rows={3}
                      value={formData.description}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" style={{ color: '#495057', fontWeight: '500' }}>Amount</label>
                    <input
                      type="text"
                      className="form-control"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                    />
                  </div>
                </form>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn"
                  onClick={handleCloseModal}
                  style={{ backgroundColor: '#495057', color: '#ffffff' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={handleSaveChanges}
                  style={{ backgroundColor: '#6FAB23', color: '#ffffff' }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Content;
