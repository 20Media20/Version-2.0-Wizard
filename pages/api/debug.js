export default function handler(req, res){
  const has = !!process.env.OPENAI_API_KEY;
  res.status(200).json({ route:"/api/debug", at: new Date().toISOString(), keyPresent: has ? "present (hidden)" : "missing" });
}
