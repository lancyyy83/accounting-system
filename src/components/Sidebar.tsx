
import logo from '../assets/logo.png'

function Sidebar({ activeButton }: { activeButton: string }) {
  const menuItems = [
  {
    label: 'Dashboard',
    icon: <i className="bi bi-pc-display-horizontal"></i>,
  },
  {
    label: 'Budget Monitoring',
    icon: <i className="bi bi-bar-chart-line"></i>,
  },
  {
    label: ' Transaction Entry',
    icon: <i className="bi bi-journal-plus"></i>,
  },
  {
    label: 'Approval Queue',
    icon: <i className="bi bi-check2-square"></i>,
  },
  {
    label: 'Asset Registry',
    icon: <i className="bi bi-box-seam"></i>,
  },
  {
    label: 'Reports Gallery',
    icon: <i className="bi bi-graph-up"></i>,
  },
  {
    label: 'Settings',
    icon: <i className="bi bi-gear"></i>,
  }
];

  return (
    <div className='sidebar-main-container pt-3'> 
      <div className="row">
        <div className="col-12">
          <img className="logo" src={logo} alt="Sidebar Logo" />
        </div>

        <div className="col-12 mt-5">
          {/* <p className='text bold normal mb-1'>General</p> */}
          <div className='buttons-container'>
           {menuItems.map(item => (
                <a href="#" className={`btn sidebar text-start pt-2 mb-2 ${activeButton === item.label ? 'active' : ''}`}key={item.label}>
                  <span className='me-2'>{item.icon}</span>
                  {item.label}
                </a>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar