import Nav from "../components/Nav"
import Sidebar from "../components/Sidebar"

function Templates() {
  return (
    <div className="template-main-container">
      <div className="container-fluid">
        <div className="row">
          <div className="col-2">
          <Sidebar activeButton="Dashboard"></Sidebar>
          </div>
          <div></div>
        </div>
      </div>
    </div>
  )
}

export default Templates
