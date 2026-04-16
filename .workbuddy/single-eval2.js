const { execSync } = require("child_process");
const fs = require("fs");

const jsCode = fs.readFileSync("C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/eval-react.js", "utf8");

// Write to temp file and use --stdin
fs.writeFileSync("C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/temp-eval.js", jsCode);

const result = execSync('npx agent-browser eval --stdin < C:/Users/Administrator/Desktop/ERP-CRM/.workbuddy/temp-eval.js', {
  encoding: "utf8",
  shell: "cmd.exe",
  env: { ...process.env, PATH: "C:\\Program Files\\nodejs;" + process.env.PATH }
});
console.log(result.trim());
