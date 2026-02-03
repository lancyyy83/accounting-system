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
  const [editId, setEditId] = useState<number | null>(null)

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
    <div className="budget-monitoring p-4">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h5 className="mb-1 fw-semibold">Budget Monitoring</h5>
          <small className="text-muted">
            Track Expenses and Manage Allocated Budget
          </small>
        </div>

        <div className="text-end">
          <small className="text-muted">Budget Used</small>
          <div className="fw-semibold">₱35,000 / ₱100,000</div>
          <div className="progress mt-1" style={{ width: "220px", height: "6px" }}>
            <div className="progress-bar bg-success" style={{ width: "35%" }} />
          </div>
        </div>
      </div>

      {/* Controls */}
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

      {/* Table Card */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th></th>
                <th>Reference</th>
                <th>Date</th>
                <th>Code</th>
                <th>Description</th>
                <th className="text-end">Amount</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredData.map(item => (
                <tr key={item.id} className="hover-row">
                  <td>
                    <input type="checkbox" />
                  </td>
                  <td className="fw-medium">{item.ref}</td>
                  <td className="text-muted">{item.date}</td>
                  <td className="text-muted">{item.code}</td>
                  <td>{item.description}</td>
                  <td className="text-end fw-semibold">
                    ₱{item.amount.toLocaleString()}
                  </td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-secondary rounded-pill"
                      onClick={() => setEditId(item.id)}
                    >
                      <i className="bi bi-pencil"></i>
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

    </div>
  )
}

export default Content
