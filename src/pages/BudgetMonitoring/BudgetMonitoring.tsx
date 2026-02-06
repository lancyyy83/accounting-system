import Footer from '../../components/Footer'
import Nav from '../../components/Nav'
import Sidebar from '../../components/Sidebar'
import Content from './Content'

function BudgetMonitoring() {
    return (
        <div className="template-main-container p-2 pe-0">
            <div className="container-fluid h-100">
                <div className="row h-100">
                    <div className="col-2">
                        <Sidebar activeButton="Budget Monitoring"></Sidebar>
                    </div>
                    <div className="col-10 h-100">
                        <div className="scroller h-100">
                            <Nav></Nav>
                            <Content></Content>
                            <Footer></Footer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BudgetMonitoring
