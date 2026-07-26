export const config = {
  api: { bodyParser: false }   // we forward the raw audio ourselves
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  // read the raw audio bytes the extension sent
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const buffer = Buffer.concat(chunks);

  // add the token server-side and forward to AudD
  const formData = new FormData();
  formData.append("api_token", process.env.AUDD_TOKEN);   // secret, never in the extension
  formData.append("file", new Blob([buffer], { type: "audio/webm" }), "audio.webm");

  const auddRes = await fetch("https://api.audd.io/", { method: "POST", body: formData });
  const data = await auddRes.json();

  res.setHeader("Access-Control-Allow-Origin", "*");  // let the extension call it
  res.status(200).json(data);
}
