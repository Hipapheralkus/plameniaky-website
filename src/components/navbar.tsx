// src/components/navbar.tsx
// Updated navbar.jsx with improved menu icon structure
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import './navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu when route changes. Done while rendering rather than in
  // an effect (React's pattern for resetting state when a value changes:
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes),
  // so the menu is already closed in the first render of the new route.
  const [menuPathname, setMenuPathname] = useState(location.pathname);
  if (menuPathname !== location.pathname) {
    setMenuPathname(location.pathname);
    setIsOpen(false);
  }

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const navbar = document.querySelector('.navbar-container');
      if (isOpen && navbar && event.target instanceof Element && !navbar.contains(event.target) && !event.target.closest('.menu-icon')) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMobileMenu = () => {
    if (window.innerWidth <= 960) {
      setIsOpen(false);
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <img src="/images/logo.webp" alt="Plameniaky Logo" />
        </Link>

        {/* Updated menu icon structure */}
        <div
          className="menu-icon"
          onClick={toggleMenu}
          role="button"
          aria-label={isOpen ? "Zatvoriť menu" : "Otvoriť menu"}
          aria-expanded={isOpen}
          tabIndex={0}
        >
          <div className="menu-icon-inner">
            <span className={isOpen ? 'menu-icon-bar open' : 'menu-icon-bar'}></span>
            <span className={isOpen ? 'menu-icon-bar open' : 'menu-icon-bar'}></span>
            <span className={isOpen ? 'menu-icon-bar open' : 'menu-icon-bar'}></span>
          </div>
        </div>

        <ul className={isOpen ? 'nav-menu active' : 'nav-menu'}>
          <li className="nav-item">
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} onClick={closeMobileMenu}>
              Domov
            </Link>
          </li>
          {/* --- Ponuka Dropdown --- */}
          <li className="nav-item dropdown">
            <Link
              to="/ponuka"
              className={`nav-link ${location.pathname.startsWith('/ponuka') ? 'active' : ''}`}
              onClick={() => {
                if (location.pathname === '/ponuka') closeMobileMenu();
              }}
              aria-haspopup="true"
            >
              Ponuka <i className="fas fa-caret-down dropdown-caret"></i>
            </Link>
            <ul className="dropdown-menu">
              <li><Link to="/ponuka/vzdelavanie-cirkus" onClick={closeMobileMenu}>Vzdelávanie v novom cirkuse</Link></li>
              <li><Link to="/ponuka/vzdelavanie-hudba" onClick={closeMobileMenu}>Vzdelávanie v hudbe</Link></li>
              <li><Link to="/ponuka/vystupenia-cirkus" onClick={closeMobileMenu}>Cirkusové vystúpenia</Link></li>
              <li><Link to="/ponuka/vystupenia-hudba" onClick={closeMobileMenu}>Hudobné vystúpenia</Link></li>
              <li><hr className="dropdown-divider" /></li>
              <li><Link to="/ponuka" onClick={closeMobileMenu}>Prehľad ponuky</Link></li>
            </ul>
          </li>
          <li className="nav-item">
            <Link to="/cirkus-spaja-svety" className={`nav-link ${location.pathname === '/CirkusSpajaSvety' ? 'active' : ''}`} onClick={closeMobileMenu}>
              Cirkus spája svety
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/tabor" className={`nav-link ${location.pathname === '/tabor' ? 'active' : ''}`} onClick={closeMobileMenu}>
              Tábor
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/o-nas" className={`nav-link ${location.pathname === '/o-nas' ? 'active' : ''}`} onClick={closeMobileMenu}>
              O nás
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/co-nas-caka" className={`nav-link ${location.pathname === '/co-nas-caka' ? 'active' : ''}`} onClick={closeMobileMenu}>
              Čo nás čaká
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/co-mame-za-sebou" className={`nav-link ${location.pathname === '/co-mame-za-sebou' ? 'active' : ''}`} onClick={closeMobileMenu}>
              Čo máme za sebou
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/kontakt" className={`nav-link ${location.pathname === '/kontakt' ? 'active' : ''}`} onClick={closeMobileMenu}>
              Kontakt
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;