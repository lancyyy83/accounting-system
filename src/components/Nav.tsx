import Profile from '../assets/sample-profile.png';

function Nav() {
  return (
    <div className="nav-container mb-3 mt-3">
      <div className="row justify-content-end align-items-center">
        <div className="col-3">
          <div className='d-flex gap-3 justify-content-end'>
            <a className='icon-links black'><i className="bi bi-calendar"></i></a>
            <a className='icon-links black'><i className="bi bi-bell"></i></a>
            <img src={Profile} className='profile-img' alt="Profile picture" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Nav
