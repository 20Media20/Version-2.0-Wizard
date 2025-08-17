import { useMemo, useState } from "react";
import { STYLE_PRESETS } from "../utils/stylePresets";
import { buildPromptV2, continuumBuckets, colorMoods, photoLenses } from "../utils/promptEngine";
import PromptPreview from "../components/PromptPreview";
import WizardSection from "../components/WizardSection";

const ACCEPTED = ".png,.jpg,.jpeg,.webp";

export default function Home(){
  const [showName, setShowName] = useState("");
  const [theme, setTheme] = useState("");
  const [keywords, setKeywords] = useState("");

  const [preset, setPreset] = useState("Modern");
  const [continuum, setContinuum] = useState(60);
  const [mood, setMood] = useState("Neutral");
  const [lens, setLens] = useState("Standard 50mm");
  const [extraFlags, setExtraFlags] = useState({ Spotlight:false, Haze:false, Motion:false, Bokeh:false });

  const [logoFile, setLogoFile] = useState(null);
  const [refFile, setRefFile] = useState(null);

  const [size, setSize] = useState("1024x1024");
  const [count, setCount] = useState(2);
  const [seed, setSeed] = useState("");

  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState([]);
  const [errorBox, setErrorBox] = useState(null);
  const [debug, setDebug] = useState({});

  const bucket = useMemo(()=>continuumBuckets(continuum), [continuum]);
  const prompt = useMemo(()=>buildPromptV2({
    showName, theme, keywords, preset, continuum, mood, lens, extraFlags
  }), [showName, theme, keywords, preset, continuum, mood, lens, extraFlags]);

  function onPick(setter){
    return e => {
      const f = e.target.files?.[0] || null;
      if (!f) return setter(null);
      const ok = ["image/png","image/jpeg","image/jpg","image/webp"].includes(f.type);
      if (!ok) { alert("Unsupported file. Accepted: PNG, JPG, JPEG, WEBP"); e.target.value=""; return; }
      setter(f);
    };
  }

  async function toDataUrl(file){
    if(!file) return null;
    const buf = await file.arrayBuffer();
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
    return `data:${file.type};base64,${b64}`;
  }

  async function generate(e){
    e.preventDefault();
    setBusy(true); setImages([]); setErrorBox(null); setDebug({});
    try{
      const payload = {
        prompt,
        size,
        n: Math.max(1, Math.min(4, Number(count)||1)),
        logoDataUrl: await toDataUrl(logoFile),
        refDataUrl: await toDataUrl(refFile)
      };
      if (seed) payload.seed = seed;
      const res = await fetch("/api/generate", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      setDebug(data.__debug || data || {});
      if (!res.ok){
        setErrorBox({ message: data?.error || "Failed", endpoint: data?.__debug?.endpoint, upstream: data?.__debug?.upstream });
        return;
      }
      setImages(Array.isArray(data.images) ? data.images : []);
    }catch(err){
      setErrorBox({ message: String(err) });
    }finally{
      setBusy(false);
    }
  }

  function Toggle({ id, label }){
    return (
      <label style={{display:"flex",gap:8,alignItems:"center"}}>
        <input type="checkbox" checked={!!extraFlags[id]} onChange={()=>setExtraFlags(prev=>({...prev, [id]:!prev[id]}))} />
        {label}
      </label>
    );
  }

  return (
    <div className="container">
      <h1 className="blocky">Dance Show Artwork Wizard</h1>
      <p className="sub">Simple on the surface, powerful underneath. Choose a style, tell the wizard what the show is about, and let it build a refined prompt that keeps creative freedom within smart boundaries. The title is always integrated within the scene, not a flat overlay.</p>

      <div className="grid">
        <div className="card">
          <h3 className="blocky" style={{marginTop:0}}>Show details</h3>
          <div className="grid" style={{marginTop:10}}>
            <div>
              <label>Show name</label>
              <input required value={showName} onChange={e=>setShowName(e.target.value)} placeholder='e.g. Stardust Showcase 2025' />
              <div className="help">Required</div>
            </div>
            <div>
              <label>Theme <span className="badge">optional</span></label>
              <input value={theme} onChange={e=>setTheme(e.target.value)} placeholder="space, fairytale, 80s neon" />
            </div>
            <div>
              <label>Keywords <span className="badge">optional</span></label>
              <input value={keywords} onChange={e=>setKeywords(e.target.value)} placeholder="tap, ballet, spotlight" />
              <div className="help">Separate with commas</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="blocky" style={{marginTop:0}}>Creative intent</h3>
          <div className="grid" style={{marginTop:10}}>
            <div>
              <label>Style preset</label>
              <select value={preset} onChange={e=>setPreset(e.target.value)}>
                {Object.keys(STYLE_PRESETS).map(k => <option key={k}>{k}</option>)}
              </select>
              <div className="help">{STYLE_PRESETS[preset]}</div>
            </div>
            <div>
              <label>Illustration to photo continuum</label>
              <input className="slider" type="range" min="0" max="100" value={continuum} onChange={e=>setContinuum(e.target.value)} />
              <div className="help">Current bucket: <span className="pill">{bucket.label}</span></div>
            </div>
            <div>
              <label>Color mood</label>
              <select value={mood} onChange={e=>setMood(e.target.value)}>
                {Object.keys(colorMoods).map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label>Photography influence</label>
              <select value={lens} onChange={e=>setLens(e.target.value)}>
                {Object.keys(photoLenses).map(k => <option key={k}>{k}</option>)}
              </select>
              <div className="help">Only affects prompts that lean toward photoreal</div>
            </div>
            <div style={{display:"flex",gap:18,flexWrap:"wrap"}}>
              <Toggle id="Spotlight" label="Spotlight" />
              <Toggle id="Haze" label="Haze" />
              <Toggle id="Motion" label="Motion" />
              <Toggle id="Bokeh" label="Bokeh" />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="blocky" style={{marginTop:0}}>Assets</h3>
          <div className="grid" style={{marginTop:10}}>
            <div>
              <label>Logo file <span className="badge">optional</span></label>
              <input type="file" accept={ACCEPTED} onChange={onPick(setLogoFile)} />
              <div className="help">Accepted: PNG, JPG, JPEG, WEBP</div>
            </div>
            <div>
              <label>Reference image <span className="badge">optional</span></label>
              <input type="file" accept={ACCEPTED} onChange={onPick(setRefFile)} />
              <div className="help">Accepted: PNG, JPG, JPEG, WEBP</div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="blocky" style={{marginTop:0}}>Output</h3>
          <div className="grid" style={{marginTop:10}}>
            <div>
              <label>Output size</label>
              <select value={size} onChange={e=>setSize(e.target.value)}>
                <option value="1024x1024">Square 1024</option>
                <option value="1024x1536">Portrait 1024x1536</option>
                <option value="1536x1024">Landscape 1536x1024</option>
                <option value="auto">Auto</option>
              </select>
            </div>
            <div>
              <label>How many options</label>
              <select value={count} onChange={e=>setCount(e.target.value)}>
                <option>1</option><option>2</option><option>3</option><option>4</option>
              </select>
            </div>
            <div>
              <label>Seed <span className="badge">optional</span></label>
              <input value={seed} onChange={e=>setSeed(e.target.value)} placeholder="lock variations with a number" />
            </div>
          </div>
        </div>
      </div>

      <div className="toolbar" style={{margin:"6px 0 16px"}}>
        <button onClick={(e)=>{navigator.clipboard.writeText(prompt)}} type="button" className="ghost">Copy prompt</button>
        <a href="/api/debug" target="_blank" rel="noreferrer"><button type="button" className="secondary">View debug</button></a>
        <button onClick={generate} disabled={busy}>{busy ? "Generating..." : "Generate artwork"}</button>
      </div>

      <div className="card">
        <strong>Results</strong>
        <div className="gallery" style={{marginTop:12}}>
          {images.length === 0 && <div className="help">No images yet.</div>}
          {images.map((src,i)=>(
            <div key={i}>
              <img className="thumb" src={src} alt={`result-${i+1}`} />
              <div className="toolbar" style={{marginTop:8}}>
                <a href={src} download={`artwork-${i+1}.png`}><button type="button">Download</button></a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <strong>Error file</strong> <span className="help">please send to us at team@20.media</span>
        <hr className="divider" />
        {errorBox ? (
          <div className="errorBox"><code className="small">{JSON.stringify(errorBox, null, 2)}</code></div>
        ) : <div className="help">No errors yet.</div>}
        <div className="debug" style={{marginTop:12}}><code className="small">{JSON.stringify(debug,null,2)}</code></div>
      </div>

      <p className="help">Made for DanceShowFilming.uk</p>
    </div>
  );
}
