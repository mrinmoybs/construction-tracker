const { Client } = require("ssh2");
const conn = new Client();

function exec(cmd) {
  return new Promise((resolve, reject) => {
    conn.exec(cmd, (err, stream) => {
      if (err) return reject(err);
      let out = "";
      stream.on("data", (d) => out += d.toString());
      stream.stderr.on("data", (d) => process.stderr.write(d.toString()));
      stream.on("close", (code) => resolve({ code, out: out.trim() }));
    });
  });
}

conn.on("ready", async () => {
  const REMOTE = "domains/sandybrown-lion-525282.hostingersite.com/nodejs";

  // Verify file is correct
  const file = await exec(`grep "migrate" ${REMOTE}/src/index.js`);
  console.log("File:", file.out);

  // Clear old logs so we see fresh ones
  await exec(`> ${REMOTE}/stderr.log && > ${REMOTE}/console.log`);
  console.log("Logs cleared");

  // Kill any old passenger/node processes for this domain
  await exec(`pkill -f "sandybrown-lion.*index.js" 2>/dev/null; pkill -f "sandybrown-lion.*node" 2>/dev/null`);
  console.log("Old processes killed");

  // Send restart signal
  await exec(`mkdir -p ${REMOTE}/tmp && touch ${REMOTE}/tmp/restart.txt`);
  console.log("Restart signal sent. Waiting...");

  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 3000));
    const { out: health } = await exec(`curl -s --connect-timeout 3 http://127.0.0.1:3000/api/health 2>&1`);
    if (health && health.includes("ok")) {
      console.log("\n✅ App is UP!");
      const proj = await exec(`curl -s http://127.0.0.1:3000/api/projects`);
      console.log("Projects:", proj.out);
      return conn.end();
    }
    const { out: freshLog } = await exec(`tail -3 ${REMOTE}/console.log 2>/dev/null`);
    if (freshLog && !freshLog.includes("npx") && freshLog.includes("ERROR")) {
      console.log("\nNew error:", freshLog);
    }
    process.stdout.write(".");
  }

  console.log("\nTimed out. Fresh logs:");
  const log = await exec(`tail -10 ${REMOTE}/console.log`);
  console.log("console:", log.out);
  const err = await exec(`tail -10 ${REMOTE}/stderr.log`);
  console.log("stderr:", err.out);
  conn.end();
});

conn.connect({
  host: "145.223.17.90", port: 65002,
  username: "u999416663", password: "1!aAMriBat",
  readyTimeout: 120000,
});
