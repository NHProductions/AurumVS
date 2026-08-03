/*
--- Extension.ts ---
This file implemented the commands in the Aurum extension.

*/

import * as vscode from 'vscode';
import { execFile, exec, spawn } from 'child_process';
// Returns if Aurum exists as a command or not. If it doesn't, throw an error.
function ensureAurumExists(output : vscode.OutputChannel) : Promise<boolean> {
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
      execFile('pwsh', ['-NoLogo', '-NoProfile', '-Command', script], (error: any, stdout: string, stderr: any) => {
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
function isExt(editor : vscode.TextEditor | undefined, path : string) : boolean {
    if (editor === undefined) {return false;}
    const file = editor.document.fileName;
    
    if (file.endsWith(path) ) return true;
    
    return false;
}
// Runs aurum p -x, making the aurum interpreter interpret the file into an AurX file.
async function aurX(path : string | undefined, output : vscode.OutputChannel) {
    if (path === undefined) return;
    exec(`aurum ${path} -x`, (error : any, stdout : string, stderr : any) => {
        output.append(stdout);
    });
}
// Runs a file that is either aur or aurX.
function runAur(path : string | undefined, output : vscode.OutputChannel) {
    if (path === undefined) return;
    const terminal = vscode.window.createTerminal({
        name: "Aurum Runtime Terminal",
    });
    terminal.sendText(`aurum ${path}`);
    terminal.show();
}
// Registers commands.
export function activate(context: vscode.ExtensionContext) {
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
        } else {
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
        } else {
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
        } else {
            output.appendLine("File selected is not an Aurum file. Valid aurum files end with .aur or .aurx");
        }
	});
	context.subscriptions.push(toAurX);
    context.subscriptions.push(toAurXRun)
    context.subscriptions.push(runAurCommand);
}