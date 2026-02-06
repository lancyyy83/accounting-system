import { motion } from 'framer-motion'
import Footer from '../components/Footer'
import MainContent from '../components/MainContent'
import Nav from '../components/Nav'
import Sidebar from '../components/Sidebar'

function Templates() {
    return (
        <div className="template-main-container p-2 pe-0">
            <div className="container-fluid h-100">
                <div className="row h-100">
                    <div className="col-2">
                        <Sidebar activeButton="Dashboard"></Sidebar>
                    </div>
                    <div className="col-10  h-100">
                        <div className="scroller h-100">
                            <Nav></Nav>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <MainContent></MainContent>
                            </motion.div>
                            <Footer></Footer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Templates
