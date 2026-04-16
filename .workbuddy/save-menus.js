const fs = require("fs");
const { execSync } = require("child_process");

const jsCode = fs.readFileSync("C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/eval-react.js", "utf8");
fs.writeFileSync("C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/temp-eval.js", jsCode);

const result = execSync('npx agent-browser eval --stdin < C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/temp-eval.js', {
  encoding: "utf8",
  shell: "cmd.exe",
  env: { ...process.env, PATH: "C:\\Program Files\\nodejs;" + process.env.PATH }
});

const jsonStr = result.trim();
fs.writeFileSync("C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/jiandaoyun-menus.json", JSON.stringify(JSON.parse(jsonStr), null, 2));
console.log('Saved! Length:', jsonStr.length);
