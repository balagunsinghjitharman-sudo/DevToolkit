const $ = (s, root=document) => root.querySelector(s);
const panel = $("#toolPanel");
const label = $("#workspaceLabel");
let current = "json";

const templates = {
  json: `<div class="panel-content"><label class="field-label" for="jsonInput">JSON INPUT</label><textarea class="editor" id="jsonInput" spellcheck="false" placeholder='{"hello":"world","count":3}'></textarea><div class="actions"><button class="action primary" id="formatJson">Format JSON</button><button class="action" id="minifyJson">Minify</button><button class="action" id="clearJson">Clear</button></div><div class="output"><span class="field-label">RESULT</span><div class="output-box" id="jsonOutput">Your formatted JSON will appear here.</div><div class="message" id="jsonMessage"></div><div class="actions"><button class="action" id="copyJson">Copy result</button></div></div></div>`,
  text: `<div class="panel-content"><label class="field-label" for="textInput">YOUR TEXT</label><textarea class="editor" id="textInput" placeholder="Type or paste your text here…"></textarea><div class="actions"><button class="action primary" data-case="upper">UPPERCASE</button><button class="action" data-case="lower">lowercase</button><button class="action" data-case="title">Title Case</button><button class="action" data-case="sentence">Sentence case</button><button class="action" id="clearText">Clear</button></div><div class="output"><span class="field-label">CONVERTED TEXT</span><div class="output-box" id="textOutput">Your converted text will appear here.</div><div class="message" id="textStats">0 words · 0 characters</div><div class="actions"><button class="action" id="copyText">Copy result</button></div></div></div>`,
  base64: `<div class="panel-content"><label class="field-label" for="baseInput">INPUT TEXT</label><textarea class="editor" id="baseInput" placeholder="Enter text to encode or Base64 to decode…"></textarea><div class="actions"><button class="action primary" id="encode">Encode to Base64</button><button class="action" id="decode">Decode from Base64</button><button class="action" id="clearBase">Clear</button></div><div class="output"><span class="field-label">RESULT</span><div class="output-box" id="baseOutput">Your result will appear here.</div><div class="message" id="baseMessage"></div><div class="actions"><button class="action" id="copyBase">Copy result</button></div></div></div>`,
  password: `<div class="panel-content"><div class="two-col"><div><label class="field-label" for="passLength">PASSWORD LENGTH</label><div class="range-row"><input id="passLength" type="range" min="8" max="64" value="20"><strong id="lengthValue">20</strong></div></div><div><label class="field-label">CHARACTER SETS</label><div class="check-row"><label><input type="checkbox" id="lower" checked> a–z</label><label><input type="checkbox" id="upper" checked> A–Z</label><label><input type="checkbox" id="numbers" checked> 0–9</label><label><input type="checkbox" id="symbols" checked> Symbols</label></div></div></div><div class="actions"><button class="action primary" id="generate">Generate password</button></div><div class="output"><span class="field-label">GENERATED PASSWORD</span><div class="output-box" id="passwordOutput">Click generate to create a password.</div><div class="message" id="passwordMessage">Generated locally using your browser's secure random generator.</div><div class="actions"><button class="action" id="copyPassword">Copy password</button></div></div></div>`,
  markdown: `<div class="panel-content"><div class="two-col"><div><label class="field-label" for="markdownInput">MARKDOWN</label><textarea class="editor" id="markdownInput" style="min-height:240px" placeholder="# Hello world&#10;&#10;Write **Markdown** here."></textarea></div><div><span class="field-label">PREVIEW</span><div class="output-box markdown-preview" id="markdownOutput" style="min-height:240px;white-space:normal"></div></div></div><div class="message">Supports headings, bold, italic, inline code, links, and lists.</div></div>`,
  color: `<div class="panel-content"><div class="two-col"><div><label class="field-label" for="colorInput">CHOOSE A COLOR</label><input id="colorInput" type="color" value="#a78bfa" style="width:100%;height:130px;border:0;background:transparent;cursor:pointer"><label class="field-label" for="hexInput">HEX VALUE</label><input class="inline-input" id="hexInput" value="#a78bfa" maxlength="7"></div><div><span class="field-label">COLOR PREVIEW</span><div id="colorPreview" style="height:175px;border-radius:12px;background:#a78bfa;border:1px solid #ffffff22"></div><div class="actions"><button class="action primary" id="copyHex">Copy HEX</button></div><div class="message" id="colorMessage"></div></div></div></div>`
};

function render(tool) {
  current = tool;
  const names = {json:"JSON FORMATTER",text:"TEXT CONVERTER",base64:"BASE64 CONVERTER",password:"PASSWORD GENERATOR",markdown:"MARKDOWN PREVIEW",color:"COLOR PICKER"};
  label.textContent = names[tool];
  panel.innerHTML = templates[tool];
  document.querySelectorAll(".tool-card").forEach(b => b.classList.toggle("active", b.dataset.tool === tool));
  bindTool(tool);
}
function toast(message="Copied to clipboard") {
  const el=$("#toast"); el.textContent=message; el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"),1800);
}
async function copy(value) {
  if (!value || value.startsWith("Your ")) return;
  try { await navigator.clipboard.writeText(value); toast(); }
  catch { toast("Clipboard unavailable — select and copy the text."); }
}
function bindTool(tool) {
  if (tool==="json") {
    const input=$("#jsonInput"), output=$("#jsonOutput"), msg=$("#jsonMessage");
    function convert(minify=false) {
      try { const obj=JSON.parse(input.value); output.textContent=JSON.stringify(obj,null,minify?0:2); msg.textContent="✓ Valid JSON"; }
      catch(e) { output.textContent=""; msg.textContent="Invalid JSON: "+e.message; msg.style.color="#ff9cbe"; return; }
      msg.style.color="var(--green)";
    }
    $("#formatJson").onclick=()=>convert(false); $("#minifyJson").onclick=()=>convert(true);
    $("#clearJson").onclick=()=>{input.value="";output.textContent="Your formatted JSON will appear here.";msg.textContent="";};
    $("#copyJson").onclick=()=>copy(output.textContent);
  }
  if (tool==="text") {
    const input=$("#textInput"), output=$("#textOutput"), stats=$("#textStats");
    input.addEventListener("input",()=>{const s=input.value;stats.textContent=`${s.trim()?s.trim().split(/\s+/).length:0} words · ${s.length} characters`;});
    document.querySelectorAll("[data-case]").forEach(b=>b.onclick=()=>{
      const s=input.value; let v=s;
      if(b.dataset.case==="upper")v=s.toUpperCase();
      if(b.dataset.case==="lower")v=s.toLowerCase();
      if(b.dataset.case==="title")v=s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
      if(b.dataset.case==="sentence")v=s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g,c=>c.toUpperCase());
      output.textContent=v||"Your converted text will appear here.";
    });
    $("#clearText").onclick=()=>{input.value="";output.textContent="Your converted text will appear here.";stats.textContent="0 words · 0 characters";};
    $("#copyText").onclick=()=>copy(output.textContent);
  }
  if (tool==="base64") {
    const input=$("#baseInput"), output=$("#baseOutput"), msg=$("#baseMessage");
    $("#encode").onclick=()=>{try{output.textContent=btoa(unescape(encodeURIComponent(input.value)));msg.textContent="✓ Encoded successfully";}catch(e){msg.textContent="Could not encode this input."; }};
    $("#decode").onclick=()=>{try{output.textContent=decodeURIComponent(escape(atob(input.value.trim())));msg.textContent="✓ Decoded successfully";}catch(e){output.textContent="";msg.textContent="Invalid Base64 input."; }};
    $("#clearBase").onclick=()=>{input.value="";output.textContent="Your result will appear here.";msg.textContent="";};
    $("#copyBase").onclick=()=>copy(output.textContent);
  }
  if (tool==="password") {
    const length=$("#passLength"), value=$("#lengthValue"); length.oninput=()=>value.textContent=length.value;
    $("#generate").onclick=()=>{
      let chars=""; if($("#lower").checked)chars+="abcdefghijklmnopqrstuvwxyz";if($("#upper").checked)chars+="ABCDEFGHIJKLMNOPQRSTUVWXYZ";if($("#numbers").checked)chars+="0123456789";if($("#symbols").checked)chars+="!@#$%^&*()-_=+[]{}?";
      if(!chars){$("#passwordMessage").textContent="Select at least one character set.";return;}
      const random=new Uint32Array(Number(length.value));crypto.getRandomValues(random);
      $("#passwordOutput").textContent=Array.from(random,n=>chars[n%chars.length]).join("");
      $("#passwordMessage").textContent="Generated locally using your browser's secure random generator.";
    };
    $("#copyPassword").onclick=()=>copy($("#passwordOutput").textContent);
  }
  if (tool==="markdown") {
    const input=$("#markdownInput"), output=$("#markdownOutput");
    const escapeHTML=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    function preview(){
      let s=escapeHTML(input.value);
      s=s.replace(/^### (.*)$/gm,"<h3>$1</h3>").replace(/^## (.*)$/gm,"<h2>$1</h2>").replace(/^# (.*)$/gm,"<h1>$1</h1>");
      s=s.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\*(.*?)\*/g,"<em>$1</em>").replace(/`(.*?)`/g,"<code>$1</code>");
      s=s.replace(/\[(.*?)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noreferrer">$1</a>');
      s=s.split("\n").map(line=>line.startsWith("- ")?"<li>"+line.slice(2)+"</li>":line).join("\n").replace(/(<li>.*<\/li>\n?)+/g,m=>"<ul>"+m+"</ul>");
      output.innerHTML=s.split(/\n{2,}/).map(block=>/^(<h[1-3]|<ul>)/.test(block.trim())?block:"<p>"+block.replace(/\n/g,"<br>")+"</p>").join("");
    }
    input.addEventListener("input",preview); input.value="# Hello world\n\nWrite **Markdown** here.";preview();
  }
  if (tool==="color") {
    const color=$("#colorInput"), hex=$("#hexInput"), preview=$("#colorPreview");
    color.oninput=()=>{hex.value=color.value;preview.style.background=color.value;};
    hex.oninput=()=>{if(/^#[0-9a-fA-F]{6}$/.test(hex.value)){color.value=hex.value;preview.style.background=hex.value;}};
    $("#copyHex").onclick=()=>copy(hex.value);
  }
}

document.querySelectorAll(".tool-card").forEach(b=>b.addEventListener("click",()=>render(b.dataset.tool)));
$("#toolSearch").addEventListener("input",e=>{
  const q=e.target.value.toLowerCase();
  document.querySelectorAll(".tool-card").forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(q));
});
render("json");
