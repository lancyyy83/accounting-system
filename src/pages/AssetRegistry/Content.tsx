import { useState } from "react"

type AssetItem = {
  id: number
  assetId: string
  name: string
  serial: string
  location: string
  custodian: string
  acquisitionDate: string
  acquisitionCost: number
  usefulLife: number
  salvageValue: number
  category: string
}

export default function AssetRegistry() {
  const [activeTab, setActiveTab] = useState<"master" | "ledger">("master")
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null)
  const [showModal, setShowModal] = useState(false)

  const assets: AssetItem[] = [
    {
      id: 1,
      assetId: "ASSET-2025-001",
      name: "Desktop Computer HP ProDesk",
      serial: "5CD1234XYZ",
      location: "Admin Office - Taguig",
      custodian: "Juan Dela Cruz",
      acquisitionDate: "2024-06-15",
      acquisitionCost: 45000,
      usefulLife: 4,
      salvageValue: 5000,
      category: "IT Equipment",
    },
    {
      id: 2,
      assetId: "ASSET-2025-002",
      name: "Air Conditioning Unit 2HP",
      serial: "LG-AC-56789",
      location: "Conference Room",
      custodian: "Maria Santos",
      acquisitionDate: "2024-05-10",
      acquisitionCost: 60000,
      usefulLife: 8,
      salvageValue: 8000,
      category: "Office Equipment",
    },
    {
      id: 3,
      assetId: "ASSET-2025-003",
      name: "Office Table Executive",
      serial: "N/A",
      location: "Director's Office",
      custodian: "Ariel Perez",
      acquisitionDate: "2024-03-12",
      acquisitionCost: 28000,
      usefulLife: 10,
      salvageValue: 4000,
      category: "Furniture",
    },
    {
      id: 4,
      assetId: "ASSET-2025-004",
      name: "Printer LaserJet Pro",
      serial: "CNB0M4567P",
      location: "Accounting Section",
      custodian: "Pedro Reyes",
      acquisitionDate: "2024-01-20",
      acquisitionCost: 32000,
      usefulLife: 5,
      salvageValue: 3000,
      category: "Office Equipment",
    },
    {
      id: 5,
      assetId: "ASSET-2025-005",
      name: "Generator Set 10kVA",
      serial: "GEN-2024-08",
      location: "Building Basement",
      custodian: "Engineering Team",
      acquisitionDate: "2023-12-01",
      acquisitionCost: 250000,
      usefulLife: 15,
      salvageValue: 25000,
      category: "Machinery",
    },
    {
      id: 6,
      assetId: "ASSET-2025-006",
      name: "Filing Cabinet 4-Drawer",
      serial: "N/A",
      location: "Records Room",
      custodian: "Luzviminda Gomez",
      acquisitionDate: "2024-02-14",
      acquisitionCost: 18000,
      usefulLife: 8,
      salvageValue: 2000,
      category: "Furniture",
    },
    {
      id: 7,
      assetId: "ASSET-2025-007",
      name: "Laptop Lenovo ThinkPad",
      serial: "PF12345678",
      location: "Budget Section",
      custodian: "Ana Lim",
      acquisitionDate: "2024-04-18",
      acquisitionCost: 75000,
      usefulLife: 4,
      salvageValue: 7000,
      category: "IT Equipment",
    },
    {
      id: 8,
      assetId: "ASSET-2025-008",
      name: "Conference Table 10-Seater",
      serial: "N/A",
      location: "Training Room",
      custodian: "Carlos Mendoza",
      acquisitionDate: "2023-11-10",
      acquisitionCost: 90000,
      usefulLife: 12,
      salvageValue: 10000,
      category: "Furniture",
    },
    {
      id: 9,
      assetId: "ASSET-2025-009",
      name: "Projector Epson EB-L200F",
      serial: "XT78901234",
      location: "Multi-Purpose Hall",
      custodian: "Sofia Tan",
      acquisitionDate: "2024-01-05",
      acquisitionCost: 85000,
      usefulLife: 6,
      salvageValue: 9000,
      category: "IT Equipment",
    },
    {
      id: 10,
      assetId: "ASSET-2025-010",
      name: "Service Vehicle Toyota Hilux",
      serial: "PH-2024-7890",
      location: "Motor Pool",
      custodian: "Transport Team",
      acquisitionDate: "2023-08-22",
      acquisitionCost: 1450000,
      usefulLife: 10,
      salvageValue: 150000,
      category: "Vehicle",
    },
  ]

  return (
    <div className="page-surface p-4">
      <div className="content-wrapper">
        <div className="asset-registry">

          <div className="mb-3">
            <h5 className="mb-0 fw-bold">Asset Registry</h5>
            <small className="text-muted">
              Manage Company-owned Assets and Details</small>
          </div>

          <div className="asset-tabs mb-4">
            <button
              className={`tab-btn ${activeTab === "master" ? "active" : ""}`}
              onClick={() => setActiveTab("master")}
            >
              Asset Master List
            </button>
            <button
              className={`tab-btn ${activeTab === "ledger" ? "active" : ""}`}
              onClick={() => setActiveTab("ledger")}
            >
              Depreciation Ledger
            </button>
          </div>

          {activeTab === "master" && (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead className="table-header-green">
                  <tr>
                    <th>Asset ID</th>
                    <th>Asset Name</th>
                    <th>Serial No.</th>
                    <th>Location</th>
                    <th>Custodian</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map(asset => (
                    <tr
                      key={asset.id}
                      className={
                        selectedAsset?.id === asset.id ? "selected-row" : ""
                      }
                      onClick={() => setSelectedAsset(asset)}
                    >
                      <td className="fw-medium">{asset.assetId}</td>
                      <td>{asset.name}</td>
                      <td className="text-muted">{asset.serial}</td>
                      <td className="text-muted">{asset.location}</td>
                      <td>{asset.custodian}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "ledger" && (
            <div className="text-muted text-center py-5">
              <i className="bi bi-cone-striped fs-1 mb-3 d-block"></i>
              <div className="fw-semibold">UNDER MAINTENANCE</div>
              <small>System maintenance in progress</small>
            </div>
          )}

          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              type="button"
              className="btn-refresh"
              aria-label="Refresh"
              onClick={() => setSelectedAsset(null)}
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>

            <button
              className="btn-primary-green btn-sm"
              disabled={!selectedAsset}
              onClick={() => setShowModal(true)}
            >
              View Property Card
            </button>
          </div>
        </div>
      </div>

      {showModal && selectedAsset && (
        <>
          <div className="asset-modal">
            <div className="asset-modal-header">
              <h6>Property Card – {selectedAsset.assetId}</h6>
              <button onClick={() => setShowModal(false)}>×</button>
            </div>

            <div className="asset-modal-body">
              <Detail label="Asset Name" value={selectedAsset.name} />
              <Detail label="Serial Number" value={selectedAsset.serial} />
              <Detail label="Category" value={selectedAsset.category} />
              <Detail label="Location" value={selectedAsset.location} />
              <Detail label="Custodian" value={selectedAsset.custodian} />
              <Detail label="Acquisition Date" value={selectedAsset.acquisitionDate} />
              <Detail
                label="Acquisition Cost"
                value={`₱ ${selectedAsset.acquisitionCost.toLocaleString()}`}
              />
              <Detail label="Useful Life" value={`${selectedAsset.usefulLife} years`} />
              <Detail
                label="Salvage Value"
                value={`₱ ${selectedAsset.salvageValue.toLocaleString()}`}
              />
            </div>

            <div className="asset-modal-footer">
              <button
                className="btn-cancel w-100"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
          </div>

          <div
            className="asset-modal-backdrop"
            onClick={() => setShowModal(false)}
          />
        </>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
