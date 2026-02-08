import logo from '../assets/logo.png'

function Footer() {
    const quickLinks = [
        {
            label: 'Dashboard',
        },
        {
            label: 'Budget',
        },
        {
            label: 'Reports',
        },
        {
            label: 'Settings',
        },
    ]

    return (
        <div className="footer-container p-3">
            <div className="row">
                <div className="col-12">
                    <div className="row align-items-center">
                        <div className="col-2">
                            <img className="footer-logo" src={logo} alt="Footer logo" />
                        </div>
                        <div className="col-10 mx-auto">
                            <ul className="list-unstyled d-flex mb-0 justify-content-end gap-5">
                                {quickLinks.map((item, index) => (
                                    <li key={index}>
                                        <a className="text link" href="#">
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="col-4 mt-4">
                    <p className="text medium">Empower Your Financial Insights with Our Intuitive Accounting System - Simplifying Complexity, Maximizing Efficiency.</p>
                </div>
                <hr />
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <a href="#" className="text link text-center">
                            Privacy Policy
                        </a>
                        <p className="mb-0">&copy; {new Date().getFullYear()} Massive Integrated Tech Solutions Inc.</p>
                        <a href="#" className="text link text-center">
                            Terms & Conditions
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Footer
