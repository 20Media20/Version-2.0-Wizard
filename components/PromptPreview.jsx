export default function PromptPreview({ value, onCopy }){
  return (
    <div className="card">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <strong>Prompt preview</strong>
        <button type="button" className="secondary" onClick={onCopy}>Copy</button>
      </div>
      <div className="preview" style={{marginTop:8}}>{value || "Fill fields to preview the exact prompt sent to the AI."}</div>
    </div>
  );
}
