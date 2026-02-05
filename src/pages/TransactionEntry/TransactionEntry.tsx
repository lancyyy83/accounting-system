import React, { useState, useRef } from 'react';
import Nav from '../../components/Nav';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';

interface DraftEntry {
  no: number;
  jevNo: string;
  date: string;
  uacsCode: string;
  description: string;
  debitAmount: string;
  creditAmount: string;
  payee: string;
  fundCluster: string;
  attachment: string;
}

const TransactionEntry: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDraftId, setSelectedDraftId] = useState<number | null>(1);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    date: '01/01/1999',
    uacsCode: '5-02-03-10',
    description: '',
    debitAmount: '0.00',
    creditAmount: '0.00',
    payee: 'NKTI',
    fundCluster: 'Regular Agency Fund',
    attachment: '-'
  });

  const [draftList, setDraftList] = useState<DraftEntry[]>([
    { no: 1, jevNo: 'JEV-2602-0001', date: '01/01/1999', uacsCode: '5-02-03-10', description: 'Sample Transaction 1', debitAmount: '0.00', creditAmount: '0.00', payee: 'NKTI', fundCluster: 'Regular Agency Fund', attachment: '-' },
    { no: 2, jevNo: 'JEV-2602-0002', date: '01/01/1999', uacsCode: '5-02-03-10', description: 'Sample Transaction 2', debitAmount: '0.00', creditAmount: '0.00', payee: 'NKTI', fundCluster: 'Regular Agency Fund', attachment: '-' },
    { no: 3, jevNo: 'JEV-2602-0003', date: '01/01/1999', uacsCode: '5-02-03-10', description: 'Sample Transaction 3', debitAmount: '0.00', creditAmount: '0.00', payee: 'NKTI', fundCluster: 'Regular Agency Fund', attachment: '-' },
  ]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveDraft = () => {
    const nextNo = draftList.length + 1;
    const jevNo = `JEV-2602-${nextNo.toString().padStart(4, '0')}`;
    const newEntry: DraftEntry = { no: nextNo, jevNo, ...formData };
    setDraftList([newEntry, ...draftList]);
    setFormData(prev => ({ ...prev, description: '' }));
  };

  const selectedEntry = draftList.find(d => d.no === selectedDraftId) || draftList[0];

  return (
    <div className="template-main-container p-2 pe-0">
      <div className="container-fluid h-100">
        <div className="row h-100 g-0">
          <div className="col-2">
            <Sidebar activeButton="Transaction Entry" />
          </div>
          <div className="col-10 h-100">
            <div className="scroller h-100 px-4">
              <Nav />

              <div className="transaction-entry-header mb-2 mt-2">
                <span className="breadcrumb-label"></span>
              </div>

              <div className="row g-4 mb-5">
                <div className="col-lg-7">
                  <div className="unified-transaction-card shadow-sm h-100">
                    <div className="jev-header-area text-center">
                      <h2 className="unified-title">Journal Entry Voucher(JEV)</h2>
                      <div className="unified-divider"></div>
                    </div>

                    <div className="unified-card-body p-4 pt-0">
                      <form className="unified-form mt-4">
                        <div className="row mb-3 align-items-center">
                          <label className="col-sm-4 text-end pe-4">Date:</label>
                          <div className="col-sm-7">
                            <input type="text" name="date" className="form-control" value={formData.date} onChange={handleInputChange} />
                          </div>
                        </div>

                        <div className="row mb-3 align-items-center">
                          <label className="col-sm-4 text-end pe-4">UACS Code:</label>
                          <div className="col-sm-7">
                            <input type="text" name="uacsCode" className="form-control" value={formData.uacsCode} onChange={handleInputChange} />
                          </div>
                        </div>

                        <div className="row mb-3">
                          <label className="col-sm-4 text-end pe-4 pt-1">Description:</label>
                          <div className="col-sm-7">
                            <textarea name="description" className="form-control" rows={5} placeholder="Description" value={formData.description} onChange={handleInputChange}></textarea>
                          </div>
                        </div>

                        <div className="row mb-3 align-items-center">
                          <label className="col-sm-4 text-end pe-4">Debit Amount:</label>
                          <div className="col-sm-7">
                            <input type="text" name="debitAmount" className="form-control" value={formData.debitAmount} onChange={handleInputChange} />
                          </div>
                        </div>

                        <div className="row mb-3 align-items-center">
                          <label className="col-sm-4 text-end pe-4">Credit Amount:</label>
                          <div className="col-sm-7">
                            <input type="text" name="creditAmount" className="form-control" value={formData.creditAmount} onChange={handleInputChange} />
                          </div>
                        </div>

                        <div className="row mb-3 align-items-center">
                          <label className="col-sm-4 text-end pe-4">Payee:</label>
                          <div className="col-sm-7">
                            <input type="text" name="payee" className="form-control" value={formData.payee} onChange={handleInputChange} />
                          </div>
                        </div>

                        <div className="row mb-3 align-items-center">
                          <label className="col-sm-4 text-end pe-4">Fund Cluster:</label>
                          <div className="col-sm-7">
                            <input type="text" name="fundCluster" className="form-control" value={formData.fundCluster} onChange={handleInputChange} />
                          </div>
                        </div>

                        <div className="row mb-4 align-items-center">
                          <label className="col-sm-4 text-end pe-4">Attachment:</label>
                          <div className="col-sm-7">
                            <input type="text" className="form-control" value={formData.attachment} readOnly />
                            <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={(e) => {
                              if (e.target.files?.[0]) setFormData({ ...formData, attachment: e.target.files[0].name });
                            }} />
                          </div>
                        </div>

                        <div className="d-flex justify-content-end gap-3 pe-5 mt-4">
                          <button type="button" className="btn btn-jev-action-solid" onClick={() => fileInputRef.current?.click()}>
                            <i className="bi bi-folder2-open"></i>
                            Choose File
                          </button>
                          <button type="button" className="btn btn-jev-action-solid" onClick={handleSaveDraft}>
                            <i className="bi bi-save"></i>
                            Save
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="unified-transaction-card shadow-sm h-100 d-flex flex-column">
                    <div className="draft-header-area text-center">
                      <h2 className="unified-title">Draft List</h2>
                      <div className="unified-divider"></div>
                    </div>

                    <div className="unified-card-body p-4 pt-0 d-flex flex-column flex-grow-1">
                      <div className="unified-draft-table-box mt-2 flex-grow-1">
                        <div className="unified-scroller">
                          <table className="table bold-draft-table">
                            <thead>
                              <tr>
                                <th className="th-sticky-no">No</th>
                                <th className="th-sticky-jev">JEV No.</th>
                                <th>Date</th>
                                <th>UACS Fund</th>
                              </tr>
                            </thead>
                            <tbody>
                              {draftList.map((d) => (
                                <tr
                                  key={d.no}
                                  onClick={() => setSelectedDraftId(d.no)}
                                  className={selectedDraftId === d.no ? 'active' : ''}
                                >
                                  <td className="td-bold-no">{d.no}</td>
                                  <td className="td-bold-jev">{d.jevNo}</td>
                                  <td>{d.date}</td>
                                  <td>{d.uacsCode}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="text-center mt-3">
                        <button
                          className="btn btn-jev-action-solid w-100"
                          onClick={() => setShowModal(true)}
                          disabled={!selectedDraftId && draftList.length === 0}
                        >
                          <i className="bi bi-eye"></i>
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Footer />
            </div>
          </div>
        </div>
      </div>

      {showModal && selectedEntry && (
        <div className="jev-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="jev-modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header border-bottom p-4 d-flex justify-content-between">
              <h4 className="mb-0 fw-bold">JEV Detail View: {selectedEntry.jevNo}</h4>
              <button className="btn-close" onClick={() => setShowModal(false)}></button>
            </div>
            <div className="modal-body p-4">
              <div className="row mb-2"><div className="col-5">Date:</div><div className="col-7 fw-bold">{selectedEntry.date}</div></div>
              <div className="row mb-2"><div className="col-5">Payee:</div><div className="col-7 fw-bold">{selectedEntry.payee}</div></div>
              <div className="row mb-2"><div className="col-5">UACS Code:</div><div className="col-7 fw-bold">{selectedEntry.uacsCode}</div></div>
              <div className="row mb-2"><div className="col-5">Debit:</div><div className="col-7 fw-bold">{selectedEntry.debitAmount}</div></div>
              <div className="row mb-2"><div className="col-5">Credit:</div><div className="col-7 fw-bold">{selectedEntry.creditAmount}</div></div>
              <div className="row mb-2"><div className="col-5">Fund Cluster:</div><div className="col-7 fw-bold">{selectedEntry.fundCluster}</div></div>
              <div className="mt-3 p-3 bg-light rounded text-muted"><strong>Description:</strong> {selectedEntry.description || 'N/A'}</div>
            </div>
            <div className="modal-footer border-top p-3 text-end">
              <button className="btn btn-jev-action-solid" onClick={() => setShowModal(false)}>
                <i className="bi bi-x-circle"></i>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionEntry;
