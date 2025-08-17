export default function WizardSection({ title, subtitle, children }){
  return (
    <div className="card">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
        <h3 className="blocky" style={{margin:0}}>{title}</h3>
        {subtitle ? <span className="help">{subtitle}</span> : null}
      </div>
      <div style={{marginTop:10}} className="grid">{children}</div>
    </div>
  );
}
