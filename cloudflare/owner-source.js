import * as pdfjs from "pdfjs-dist/build/pdf.mjs";
import mammoth from "mammoth/mammoth.browser";
pdfjs.GlobalWorkerOptions.workerSrc="/pdf.worker.min.mjs";
const $=id=>document.getElementById(id);
let loaded=false,busy=false;
async function api(method="GET",data){const r=await fetch("/owner/api/profile",{method,headers:{"content-type":"application/json"},body:data?JSON.stringify(data):undefined,cache:"no-store"});if(!r.ok){let x;try{x=await r.json()}catch{}throw Error(x?.error||"Please sign in again or retry.")}return r.json()}
function controls(){$("savePrivate").disabled=!loaded||busy;$("publish").disabled=!loaded||busy||!$("confirmPublish").checked;$("unpublish").disabled=!loaded||busy}
function inform(id,t){$(id).textContent=t}
async function start(){try{const d=await api();$("privateEvidence").value=d.privateEvidence;$("publicEvidence").value=d.publicEvidence;inform("publicStatus",d.publicEvidence?"Published evidence is live.":"Nothing published yet.");loaded=true;controls()}catch(e){inform("privateStatus",e.message)}}
$("confirmPublish").onchange=controls;
$("copyPrivate").onclick=()=>{if(!loaded)return;$("publicEvidence").value=$("privateEvidence").value.slice(0,20000);$("confirmPublish").checked=false;controls();inform("publicStatus","Review and remove private details before publishing.")};
$("publicEvidence").oninput=()=>{$("confirmPublish").checked=false;controls()};
async function action(id,body,success){if(!loaded||busy)return;busy=true;controls();try{await api("POST",body);inform(id,success)}catch(e){inform(id,e.message)}finally{busy=false;controls()}}
$("savePrivate").onclick=()=>action("privateStatus",{action:"save-private",text:$("privateEvidence").value},"Private résumé saved.");
$("publish").onclick=async()=>{if(!$("confirmPublish").checked)return;await action("publicStatus",{action:"publish",text:$("publicEvidence").value,confirmed:true},"Approved evidence published.");$("confirmPublish").checked=false;controls()};
$("unpublish").onclick=async()=>{if(!confirm("Remove all published evidence? Your private résumé will be retained."))return;await action("publicStatus",{action:"unpublish"},"Published evidence removed.")};
$("resumeFile").onchange=async()=>{const f=$("resumeFile").files[0];if(!f)return;if(f.size>8*1024*1024){inform("uploadStatus","Choose a file under 8 MB.");return}inform("uploadStatus","Extracting on your device…");try{let t="";if(/\.(txt|md)$/i.test(f.name))t=await f.text();else if(/\.docx$/i.test(f.name)){const r=await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});t=r.value}else if(/\.pdf$/i.test(f.name)){const pdf=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false,useSystemFonts:false,disableFontFace:true}).promise;try{if(pdf.numPages>30)throw Error("Use a PDF of 30 pages or fewer.");const pages=[];for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const c=await page.getTextContent();pages.push(c.items.map(x=>("str" in x?x.str+(x.hasEOL?"\n":" "):"")).join(""))}t=pages.join("\n")}finally{await pdf.destroy()}}else throw Error("Unsupported file type.");if(!t.trim())throw Error("No text found. Scanned PDFs need OCR; paste the text instead.");$("privateEvidence").value=t.slice(0,40000);inform("uploadStatus",t.length>40000?"Extracted first 40,000 characters. Review before saving.":"Extracted. Review before saving.")}catch(e){inform("uploadStatus",e.message||"Extraction failed. Paste text instead.")}finally{$("resumeFile").value=""}};
void start();
