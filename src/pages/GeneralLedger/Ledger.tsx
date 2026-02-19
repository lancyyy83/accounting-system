import { motion } from 'framer-motion'
import Footer from '../../components/Footer'
import Content from './Content'
import Nav from '../../components/Nav'
import Sidebar from '../../components/Sidebar'

function Ledger() {
    return (
        <div className="template-main-container">
            <div className="container-fluid h-100 p-0">
                <div className="row h-100 flex-nowrap g-0">
                    <div className="col-auto p-0">
                        <Sidebar activeButton="General Ledger"></Sidebar>
                    </div>
                    <div className="col h-100" style={{ minWidth: 0, overflowX: 'hidden' }}>
                        <div className="scroller h-100 px-3">
                            <Nav></Nav>
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }} 
                                animate={{ opacity: 1, y: 0 }} 
                                exit={{ opacity: 0, y: -20 }} 
                                transition={{ duration: 0.3 }}
                                style={{ width: '100%' }}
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

export default Ledger
