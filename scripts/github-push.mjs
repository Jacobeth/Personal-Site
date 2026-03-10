/**
 * Push current branch to GitHub using the GITHUB_TOKEN secret.
 * Run with: node scripts/github-push.mjs
 */

import { execSync } from "child_process";

const REPO = "Jacobeth/Personal-Site";
const BRANCH = "main";
const TOKEN = process.env.GITHUB_TOKEN;

if (!TOKEN) {
  console.error("GITHUB_TOKEN environment variable is not set.");
  console.error("Add it as a Replit secret and try again.");
  process.exit(1);
}

const encodedToken = encodeURIComponent(TOKEN);
const remoteUrl = `https://x-access-token:${encodedToken}@github.com/${REPO}.git`;

console.log(`Pushing '${BRANCH}' to github.com/${REPO}...`);
execSync(`git push "${remoteUrl}" ${BRANCH}`, { stdio: "inherit" });
console.log("\nPush successful!");
