import { text } from "node:stream/consumers";
import { inspectPrompt, meetingPrompt } from "./prompt-template-lib.mjs";

const result = inspectPrompt(process.argv.includes("--stdin") ? await text(process.stdin) : meetingPrompt);
console.log(JSON.stringify(result, null, 2));
process.exitCode = result.valid ? 0 : 1;
