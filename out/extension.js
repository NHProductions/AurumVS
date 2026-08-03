"use strict";
/*
--- Extension.ts ---
This file implemented the commands in the Aurum extension.

*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
const vscode = require("vscode");
const child_process_1 = require("child_process");
// Returns if Aurum exists as a command or not. If it doesn't, throw an error.
function ensureAurumExists(output) {
    const script = `
      $cmd = Get-Command "aurum" -ErrorAction SilentlyContinue
      if ($null -ne $cmd) {
        Write-Output "Aurum found"
        exit 0
      } else {
        Write-Output "Error: Aurum not found. Install Aurum at https://github.com/NHProductions/Aurum"
        exit 1
      }
    `;
    return new Promise((resolve) => {
        (0, child_process_1.execFile)('pwsh', ['-NoLogo', '-NoProfile', '-Command', script], (error, stdout, stderr) => {
            if (stdout && stdout.toString().trim().length > 0) {
                output.appendLine(stdout.toString().trim());
            }
            if (stderr && stderr.toString().trim().length > 0) {
                output.appendLine(`stderr: ${stderr.toString().trim()}`);
            }
            if (error) {
                output.appendLine(`Aurum check failed: ${error.message}`);
                resolve(false);
                return;
            }
            resolve(true);
        });
    });
}
// Checks if the current file the editor is on is a aur file.
function isExt(editor, path) {
    if (editor === undefined) {
        return false;
    }
    const file = editor.document.fileName;
    if (file.endsWith(path))
        return true;
    return false;
}
// Runs aurum p -x, making the aurum interpreter interpret the file into an AurX file.
async function aurX(path, output) {
    if (path === undefined)
        return;
    (0, child_process_1.exec)(`aurum ${path} -x`, (error, stdout, stderr) => {
        output.append(stdout);
    });
}
// Runs a file that is either aur or aurX.
function runAur(path, output) {
    if (path === undefined)
        return;
    const terminal = vscode.window.createTerminal({
        name: "Aurum Runtime Terminal",
    });
    terminal.sendText(`aurum ${path}`);
    terminal.show();
}
// Registers commands.
function activate(context) {
    const output = vscode.window.createOutputChannel("Aurum Extension");
    // Implementation for toAurX.
    const toAurX = vscode.commands.registerCommand('extension.toAurX', async () => {
        output.appendLine("Compiling file");
        output.show(true);
        const hasAurum = await ensureAurumExists(output);
        if (!hasAurum) {
            return;
        }
        const editor = vscode.window.activeTextEditor;
        const n = isExt(editor, ".aur");
        if (n) {
            aurX(editor?.document.fileName, output);
        }
        else {
            output.appendLine("File selected is not an Aurum file. Valid aurum files end with .aur or .aurx");
        }
    });
    const toAurXRun = vscode.commands.registerCommand('extension.runAurX', async () => {
        output.appendLine("Compiling file");
        output.show(true);
        const hasAurum = await ensureAurumExists(output);
        if (!hasAurum) {
            return;
        }
        const editor = vscode.window.activeTextEditor;
        const n = isExt(editor, ".aur");
        if (n) {
            aurX(editor?.document.fileName, output);
            runAur(`${editor?.document.fileName}x`, output);
        }
        else {
            output.appendLine("File selected is not an Aurum file. Valid aurum files end with .aur or .aurx");
        }
    });
    const runAurCommand = vscode.commands.registerCommand('extension.runAur', async () => {
        output.appendLine("Compiling file");
        output.show(true);
        const hasAurum = await ensureAurumExists(output);
        if (!hasAurum) {
            return;
        }
        const editor = vscode.window.activeTextEditor;
        const n = isExt(editor, ".aur");
        if (n) {
            aurX(editor?.document.fileName, output);
            runAur(`${editor?.document.fileName}`, output);
        }
        else {
            output.appendLine("File selected is not an Aurum file. Valid aurum files end with .aur or .aurx");
        }
    });
    context.subscriptions.push(toAurX);
    context.subscriptions.push(toAurXRun);
    context.subscriptions.push(runAurCommand);
}
//# sourceMappingURL=extension.js.map