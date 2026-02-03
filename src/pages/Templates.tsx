import Footer from "../components/Footer"
import MainContent from "../components/MainContent"
import Sidebar from "../components/Sidebar"

function Templates() {
  return (
    <div className="template-main-container p-2 pe-0">
      <div className="container-fluid">
        <div className="row">
          <div className="col-2">
          <Sidebar activeButton="Dashboard"></Sidebar>
          </div>
          <div className="col-10">
            <MainContent></MainContent>
            <Footer></Footer>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Templates
