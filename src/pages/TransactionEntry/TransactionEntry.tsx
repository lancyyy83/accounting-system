import Nav from '../../components/Nav'
import Sidebar from '../../components/Sidebar'
import Footer from '../../components/Footer'
import Content from './Content'
import { motion } from 'framer-motion'

function TransactionEntry() {
    return (
        <div className="template-main-container p-2 pe-0">
            <div className="container-fluid h-100">
                <div className="row h-100 g-0">
                    <div className="col-2">
                        <Sidebar activeButton="Transaction Entry" />
                    </div>
                    <div className="col-10 h-100">
                        <div className="scroller h-100 px-1">
                            <Nav></Nav>
                            <motion.div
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

export default TransactionEntry
