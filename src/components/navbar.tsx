// src/components/navbar.tsx
// Updated navbar.jsx with improved menu icon structure
import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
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
            <NavLink to="/" end className="nav-link" onClick={closeMobileMenu}>
              Domov
            </NavLink>
          </li>
          {/* --- Ponuka Dropdown --- */}
          <li className="nav-item dropdown">
            {/* No `end`: stays active on every /ponuka/... page, which also expands the submenu on mobile. */}
            <NavLink
              to="/ponuka"
              className="nav-link"
              onClick={() => {
                if (location.pathname === '/ponuka') closeMobileMenu();
              }}
              aria-haspopup="true"
            >
              Ponuka <i className="fas fa-caret-down dropdown-caret" aria-hidden="true"></i>
            </NavLink>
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
            <NavLink to="/cirkus-spaja-svety" end className="nav-link" onClick={closeMobileMenu}>
              Cirkus spája svety
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/tabor" end className="nav-link" onClick={closeMobileMenu}>
              Tábor
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/o-nas" end className="nav-link" onClick={closeMobileMenu}>
              O nás
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/co-nas-caka" end className="nav-link" onClick={closeMobileMenu}>
              Čo nás čaká
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/co-mame-za-sebou" end className="nav-link" onClick={closeMobileMenu}>
              Čo máme za sebou
            </NavLink>
          </li>
          <li className="nav-item">
            <NavLink to="/kontakt" end className="nav-link" onClick={closeMobileMenu}>
              Kontakt
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;