import { useState } from "react"

type BudgetItem = {
  id: number
  ref: string
  date: string
  code: string
  description: string
  amount: number
}

function Content() {
  const [search, setSearch] = useState("")
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null)

  const [data, setData] = useState<BudgetItem[]>([
    { id: 1, ref: "ALLT-00000", date: "07 Aug, 4:32 pm", code: "5-02-03", description: "Office Supplies", amount: 1000 },
    { id: 2, ref: "ALLT-000002", date: "07 Aug, 4:32 pm", code: "5-02-04", description: "Maintenance Supplies", amount: 500 },
    { id: 3, ref: "ALLT-000003", date: "07 Aug, 4:32 pm", code: "5-02-05", description: "General Items", amount: 700 },
    { id: 4, ref: "ALLT-000004", date: "07 Aug, 4:32 pm", code: "5-02-06", description: "Office Supplies", amount: 1100 },
    { id: 5, ref: "ALLT-000005", date: "07 Aug, 4:32 pm", code: "5-02-07", description: "Stationery Items", amount: 1200 },
  ])

  const filteredData = data.filter(item =>
    item.ref.toLowerCase().includes(search.toLowerCase()) ||
    item.description.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page-surface">
      <div className="budget-monitoring p-4">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h5 className="text bold mb-0">Budget Monitoring</h5>
            <small className="text-muted">
              Track Expenses and Manage Allocated Budget
            </small>
          </div>

          <div className="text-end">
            <small className="text-muted">Budget Used</small>
            <div className="fw-semibold">₱ 35,000 / ₱ 100,000</div>
            <div className="progress mt-1" style={{ width: "220px", height: "6px" }}>
              <div className="progress-bar bg-success" style={{ width: "35%" }} />
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="position-relative" style={{ width: "280px" }}>
            <input
              type="text"
              className="form-control ps-5 rounded-pill"
              placeholder="Search expenses..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
          </div>

          <button className="btn btn-light rounded-pill">
            <i className="bi bi-funnel me-1"></i> Filter
          </button>
        </div>

        <div className="card border-0 shadow-sm rounded-4">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-header-green">
                <tr>
                  <th></th>
                  <th>Reference</th>
                  <th>Date</th>
                  <th>Code</th>
                  <th>Description</th>
                  <th className="text-end">Amount</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.map(item => (
                  <tr key={item.id}>
                    <td>
                      <input type="checkbox" className="form-check-input" />
                    </td>
                    <td className="fw-medium">{item.ref}</td>
                    <td className="text-muted">{item.date}</td>
                    <td className="text-muted">{item.code}</td>
                    <td>{item.description}</td>
                    <td className="text-end fw-semibold">
                      ₱ {item.amount.toLocaleString()}
                    </td>

                    <td className="text-center">
                      <button
                        className="btn btn-sm edit-btn"
                        onClick={() => setEditingItem(item)}
                        title="Edit"
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-4">
                      No Expenses Found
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
              <div
                className="modal-dialog modal-dialog-centered"
                style={{ maxWidth: "380px" }}
              >
                <div className="modal-content rounded-4 border-0 shadow">

                  <div className="modal-header">
                    <h5 className="modal-title">Edit Expense</h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setEditingItem(null)}
                    />
                  </div>

                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label">Description</label>
                      <input
                        className="form-control"
                        value={editingItem.description}
                        onChange={e =>
                          setEditingItem({
                            ...editingItem,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Amount</label>
                      <input
                        type="number"
                        className="form-control modern-number"
                        value={editingItem.amount}
                        onChange={e =>
                          setEditingItem({
                            ...editingItem,
                            amount: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button
                      className="btn btn-light"
                      onClick={() => setEditingItem(null)}
                    >
                      Cancel
                    </button>

                    <button
                      className="btn btn-success"
                      onClick={() => {
                        setData(prev =>
                          prev.map(item =>
                            item.id === editingItem.id ? editingItem : item
                          )
                        )
                        setEditingItem(null)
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
  )
}

export default Content
