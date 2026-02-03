import Footer from "../components/Footer"
import MainContent from "../components/MainContent"
import Sidebar from "../components/Sidebar"

function Templates() {
  return (
    <div className="template-main-container p-2 pe-0">
      <div className="container-fluid h-100">
        <div className="row h-100">
          <div className="col-2">
          <Sidebar activeButton="Dashboard"></Sidebar>
          </div>
            <div className="col-10">
              <div className="scroller h-100">
                <MainContent></MainContent>
                <Footer></Footer>
              </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Templates
