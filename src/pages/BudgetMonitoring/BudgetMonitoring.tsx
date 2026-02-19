import Footer from '../../components/Footer'
import Nav from '../../components/Nav'
import Sidebar from '../../components/Sidebar'
import Content from './Content'
import { motion } from 'framer-motion'

function BudgetMonitoring() {
    return (
        <div className="template-main-container p-2 pe-0">
            <div className="container-fluid h-100">
                <div className="row h-100">
                    <div className="col-2 h-100">
                        <Sidebar activeButton="Budget Monitoring"></Sidebar>
                    </div>
                    <div className="col-10 h-100">
                        <div className="scroller h-100 d-flex flex-column">
                            <Nav></Nav>
                            <motion.div
                                className="flex-grow-1 d-flex flex-column"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <Content></Content>
                            </motion.div>
                            <Footer></Footer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BudgetMonitoring
