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
  const [editingItem, setEditingItem] = useState<DataItem | null>(null);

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
    }
  };

  return (
    <div className="page-surface">
      <div className="content-wrapper">
        <div className="approval-queue">
          
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h5 className="mb-0 fw-bold">Approval Queue</h5>
              <small className="text-muted">
                Review and approve pending transactions
              </small>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-light rounded-pill"
                onClick={handleChooseFile}
              >
                <i className="bi bi-file-earmark-arrow-up me-1"></i>
                Choose File
              </button>
              <button
                className="btn btn-success rounded-pill"
                onClick={handleVerifySelected}
                disabled={selectedRows.length === 0}
              >
                <i className="bi bi-check-circle me-1"></i>
                Verify Selected ({selectedRows.length})
              </button>
            </div>
          </div>

          <div className="mb-3">
            <ul className="nav nav-tabs">
              <li className="nav-item flex-fill">
                <button
                  className={`nav-link w-100 ${activeTab === 'pending' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('pending'); setSelectedRows([]); }}
                >
                  Pending Verification
                </button>
              </li>
              <li className="nav-item flex-fill">
                <button
                  className={`nav-link w-100 ${activeTab === 'final' ? 'active' : ''}`}
                  onClick={() => { setActiveTab('final'); setSelectedRows([]); }}
                >
                  Final Approval
                </button>
              </li>
            </ul>
          </div>

          <div className="rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-header-green">
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        className="form-check-input"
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
                          className="form-check-input"
                          checked={selectedRows.includes(item.id)}
                          onChange={() => handleRowSelect(item.id)}
                        />
                      </td>
                      <td className="fw-medium">{item.jevNo}</td>
                      <td className="text-muted">{item.date}</td>
                      <td className="text-muted">{item.uacsCode}</td>
                      <td>{item.description}</td>
                      <td className="text-end fw-semibold">{item.amount}</td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm edit-btn"
                          onClick={() => handleEdit(item.id)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {currentData.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-4">
                        No Items Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {editingItem && (
            <>
              <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: "500px" }}>
                  <div className="modal-content rounded-4 border-0 shadow">
                    <div className="modal-header">
                      <h5 className="modal-title">Edit Entry</h5>
                      <button className="btn-close" onClick={() => setEditingItem(null)} />
                    </div>

                    <div className="modal-body">
                      <div className="mb-3">
                        <label className="form-label">JEV No.</label>
                        <input
                          className="form-control"
                          value={editingItem.jevNo}
                          onChange={e =>
                            setEditingItem({ ...editingItem, jevNo: e.target.value })
                          }
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Date</label>
                        <input
                          type="date"
                          className="form-control"
                          value={editingItem.date}
                          onChange={e =>
                            setEditingItem({ ...editingItem, date: e.target.value })
                          }
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label">UACS Code</label>
                        <input
                          className="form-control"
                          value={editingItem.uacsCode}
                          onChange={e =>
                            setEditingItem({ ...editingItem, uacsCode: e.target.value })
                          }
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Description</label>
                        <textarea
                          className="form-control"
                          rows={3}
                          value={editingItem.description}
                          onChange={e =>
                            setEditingItem({ ...editingItem, description: e.target.value })
                          }
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label">Amount</label>
                        <input
                          type="text"
                          className="form-control"
                          value={editingItem.amount}
                          onChange={e =>
                            setEditingItem({ ...editingItem, amount: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="modal-footer">
                      <button className="btn btn-light" onClick={() => setEditingItem(null)}>
                        Cancel
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          if (activeTab === 'pending') {
                            setPendingData(prev =>
                              prev.map(item =>
                                item.id === editingItem.id ? editingItem : item
                              )
                            );
                          } else {
                            setFinalApprovalData(prev =>
                              prev.map(item =>
                                item.id === editingItem.id ? editingItem : item
                              )
                            );
                          }
                          setEditingItem(null);
                        }}
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-backdrop fade show"></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Content;
