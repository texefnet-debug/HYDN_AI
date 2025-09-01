import * as ML from './ml_service.js'
import * as Cash from './cash_service.js'
import * as Meta from './meta_engineer.js'
import * as God from './god_of_code.js'

async function handleAction(service, action, payload = {}) {
  let result;
  switch (service) {
    case "ML":
      result = await ML[action](payload); break;
    case "Cash":
      result = await Cash[action](payload); break;
    case "MetaEngineer":
      result = await Meta[action](payload); break;
    case "GodOfCode":
      result = await God[action](payload); break;
    default:
      result = { error: "Unknown service/action" }
  }
  console.log("Result:", result);
  const logs = document.getElementById("logs");
  logs.innerText += JSON.stringify(result, null, 2) + "\n\n";
}

window.onload = () => {
  document.getElementById("btn-train").onclick = () => handleAction("ML", "train", { dataset: "agents" });
  document.getElementById("btn-optimize").onclick = () => handleAction("ML", "optimize");
  document.getElementById("btn-referral").onclick = () => handleAction("Cash", "referral", { link: "https://cash.app/example" });
  document.getElementById("btn-payout").onclick = () => handleAction("Cash", "payout", { amount: 100 });
  document.getElementById("btn-design").onclick = () => handleAction("MetaEngineer", "design", { system: "pillar" });
  document.getElementById("btn-simulate").onclick = () => handleAction("MetaEngineer", "simulate");
  document.getElementById("btn-gen-code").onclick = () => handleAction("GodOfCode", "generateCode", { language: "js", lines: 20 });
  document.getElementById("btn-review-code").onclick = () => handleAction("GodOfCode", "reviewCode", { file: "ml_service.js" });
};
