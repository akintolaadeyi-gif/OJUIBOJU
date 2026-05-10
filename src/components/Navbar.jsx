import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLink = (path, label) => (
    <Link to={path}
      onClick={() => setMenuOpen(false)}
      style={{
        color: location.pathname === path ? "#f5a623" : "rgba(255,255,255,0.5)",
        fontWeight: location.pathname === path ? "700" : "500",
        fontSize: "14px", textDecoration: "none", transition: "color 0.2s",
        letterSpacing: "0.02em", padding: "8px 0", display: "block",
      }}
    >{label}</Link>
  );

  return (
    <nav style={{borderBottom:"1px solid rgba(255,255,255,0.06)",backdropFilter:"blur(20px)",background:"rgba(8,4,15,0.85)",position:"sticky",top:0,zIndex:40}}>
      <div style={{maxWidth:"1400px",margin:"0 auto",padding:"0 20px",height:"64px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        
        {/* Logo */}
        <Link to="/" style={{display:"flex",alignItems:"center",gap:"12px",textDecoration:"none"}}>
          <div style={{width:"42px",height:"42px",borderRadius:"12px",background:"linear-gradient(135deg,#f5a623,#e8920a)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 20px rgba(245,166,35,0.4)",flexShrink:0}}>
            <span style={{color:"#08040f",fontWeight:"900",fontSize:"15px",fontFamily:"Bebas Neue,system-ui,sans-serif"}}>OI</span>
          </div>
          <div>
            <p style={{color:"white",fontWeight:"900",fontSize:"20px",fontFamily:"Bebas Neue,system-ui,sans-serif",lineHeight:"1",letterSpacing:"0.06em"}}>OJÚ IBOJÚ</p>
            <p style={{color:"#f5a623",fontSize:"9px",marginTop:"2px",letterSpacing:"0.25em",fontWeight:"700"}}>YORUBA CINEMA</p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div style={{display:"flex",alignItems:"center",gap:"36px"}} className="hidden-mobile">
          {navLink("/", "Home")}
          {navLink("/watchlist", "Watchlist")}
          {navLink("/ai-creator", "AI Creator")}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="show-mobile"
          style={{background:"none",border:"none",cursor:"pointer",padding:"8px",display:"none",flexDirection:"column",gap:"5px"}}
        >
          <span style={{display:"block",width:"22px",height:"2px",background:"white",borderRadius:"2px",transition:"all 0.3s",transform:menuOpen?"rotate(45deg) translate(5px,5px)":"none"}} />
          <span style={{display:"block",width:"22px",height:"2px",background:"white",borderRadius:"2px",transition:"all 0.3s",opacity:menuOpen?0:1}} />
          <span style={{display:"block",width:"22px",height:"2px",background:"white",borderRadius:"2px",transition:"all 0.3s",transform:menuOpen?"rotate(-45deg) translate(5px,-5px)":"none"}} />
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div style={{background:"rgba(8,4,15,0.98)",borderTop:"1px solid rgba(255,255,255,0.06)",padding:"12px 20px 20px"}} className="show-mobile-block">
          {navLink("/", "Home")}
          {navLink("/watchlist", "Watchlist")}
          {navLink("/ai-creator", "AI Creator")}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .hidden-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
          .show-mobile-block { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
