import { spawn } from "node:child_process";
import { watch, watchFile, unwatchFile } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const backend = fileURLToPath(new URL("../Thesis-Backend/", import.meta.url));
const config = fileURLToPath(new URL("../Thesis-Backend/.env", import.meta.url));
let stopping = false;
let restarting = false;
let api;
let sourceWatcher;
let restartTimer;
const apiEnvironment = {...process.env};
delete apiEnvironment.PORT;
if(process.env.API_PORT)apiEnvironment.PORT=process.env.API_PORT;
const preview = process.argv.includes('--preview');
const web = spawn(process.execPath, ["node_modules/vite/bin/vite.js", ...(preview ? ['preview'] : [])], { cwd: root, stdio: "inherit", env: process.env });
function stop(code = 0) {
    if (stopping)
        return;
    stopping = true;
    clearTimeout(restartTimer);
    sourceWatcher?.close();
    unwatchFile(config);
    api?.kill();
    web.kill();
    process.exitCode = code;
}
function startApi() {
    api = spawn(process.execPath, ["src/index.js"], { cwd: backend, stdio: "inherit", env: apiEnvironment });
    api.on("error", error => { console.error(error.message); stop(1); });
    api.on("exit", code => {
        if (stopping)
            return;
        if (restarting) {
            restarting = false;
            startApi();
        }
        else
            stop(code || 0);
    });
}
web.on("error", error => { console.error(error.message); stop(1); });
web.on("exit", code => stop(code || 0));
startApi();
function restartApi(reason) {
    if (stopping || restarting) return;
    console.log(`${reason}. Restarting the API.`);
    restarting = true;
    api.kill();
}
sourceWatcher = watch(new URL("../Thesis-Backend/src/", import.meta.url), { recursive: true }, (_event, filename) => {
    if (!filename || !/\.(js|json)$/.test(String(filename))) return;
    clearTimeout(restartTimer);
    restartTimer = setTimeout(() => restartApi("Backend source changed"), 200);
});
watchFile(config, { interval: 1000 }, (current, previous) => {
    if (stopping || current.mtimeMs === previous.mtimeMs || restarting)
        return;
    restartApi("Backend configuration changed");
});
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
