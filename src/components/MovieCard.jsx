export default function MovieCard({movie,onClick}){
  return(
    <div onClick={onClick} style={{background:"rgba(17,8,32,0.8)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:"16px",overflow:"hidden",cursor:"pointer",transition:"all 0.3s ease",position:"relative"}}
      onMouseEnter={e=>{e.currentTarget.style.border="1px solid rgba(245,166,35,0.3)";e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.boxShadow="0 20px 40px rgba(0,0,0,0.4)"}}
      onMouseLeave={e=>{e.currentTarget.style.border="1px solid rgba(255,255,255,0.06)";e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="none"}}>
      <div style={{position:"relative",aspectRatio:"2/3",overflow:"hidden",background:"#1a0a2e"}}>
        <img src={movie.thumbnail} alt={movie.title} style={{width:"100%",height:"100%",objectFit:"cover",transition:"transform 0.4s ease"}}
          onMouseEnter={e=>e.target.style.transform="scale(1.05)"}
          onMouseLeave={e=>e.target.style.transform="scale(1)"}
          onError={e=>{e.target.style.display="none"}}/>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(8,4,15,0.9) 0%,transparent 50%)"}}/>
        {movie.year && <div style={{position:"absolute",top:"10px",left:"10px",background:"rgba(0,0,0,0.7)",backdropFilter:"blur(8px)",borderRadius:"8px",padding:"3px 8px",fontSize:"11px",color:"rgba(255,255,255,0.8)",fontWeight:"600",border:"1px solid rgba(255,255,255,0.1)"}}>{movie.year}</div>}
        {movie.rating && <div style={{position:"absolute",top:"10px",right:"10px",background:"rgba(0,0,0,0.7)",backdropFilter:"blur(8px)",borderRadius:"8px",padding:"3px 8px",fontSize:"11px",color:"#f5a623",fontWeight:"700",border:"1px solid rgba(245,166,35,0.2)"}}>⭐ {movie.rating}</div>}
        <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0)",display:"flex",alignItems:"center",justifyContent:"center",transition:"background 0.3s"}}
          onMouseEnter={e=>{e.currentTarget.style.background="rgba(0,0,0,0.5)";e.currentTarget.querySelector(".play-btn").style.opacity="1";e.currentTarget.querySelector(".play-btn").style.transform="scale(1)"}}
          onMouseLeave={e=>{e.currentTarget.style.background="rgba(0,0,0,0)";e.currentTarget.querySelector(".play-btn").style.opacity="0";e.currentTarget.querySelector(".play-btn").style.transform="scale(0.8)"}}>
          <div className="play-btn" style={{opacity:0,transform:"scale(0.8)",width:"52px",height:"52px",borderRadius:"50%",background:"#f5a623",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.3s",boxShadow:"0 0 30px rgba(245,166,35,0.5)"}}>
            <span style={{color:"#08040f",fontSize:"18px",marginLeft:"4px"}}>&#9654;</span>
          </div>
        </div>
      </div>
      <div style={{padding:"12px 14px"}}>
        <p style={{color:"white",fontWeight:"600",fontSize:"13px",marginBottom:"4px",fontFamily:"Bebas Neue,system-ui,sans-serif",lineHeight:"1.3",overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical"}}>{movie.title}</p>
        <p style={{color:"rgba(255,255,255,0.35)",fontSize:"11px"}}>{movie.year ? movie.year : ""}{movie.genre !== "Yoruba" ? " · "+movie.genre : ""}</p>
      </div>
    </div>
  );
}