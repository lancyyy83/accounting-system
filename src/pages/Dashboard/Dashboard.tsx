import Footer from '../../components/Footer'
import Nav from '../../components/Nav'
import Sidebar from '../../components/Sidebar'
import MainDashboard from './MainDashboard'

function Dashboard() {
    return (
        <div className="template-main-container p-2 pe-0">
            <div className="container-fluid h-100">
                <div className="row h-100">
                    <div className="col-2">
                        <Sidebar activeButton="Dashboard"></Sidebar>
                    </div>
                    <div className="col-10 h-100">
                        <div className="scroller h-100">
                            <Nav></Nav>
                            <MainDashboard></MainDashboard>
                            <Footer></Footer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
