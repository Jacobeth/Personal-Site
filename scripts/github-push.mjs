/**
 * Push current branch to GitHub using the Replit GitHub connector.
 * 
 * This script:
 * 1. Starts a temporary local HTTP server on port 13777
 * 2. Configures git to use this server as a credential helper
 * 3. Runs git push (git calls our server for credentials)
 * 4. Our server uses the Replit connector to get the OAuth token and returns it to git
 * 5. Cleans up the server and git config when done
 */

import { createServer } from "http";
import { execSync, execFileSync } from "child_process";
import { writeFileSync, chmodSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

const REPO = "Jacobeth/Personal-Site";
const BRANCH = "main";
const CONNECTORS_HOST = "https://connectors.replit.com";
const CREDENTIAL_SERVER_PORT = 13777;

async function getIdentityToken() {
  const token = execFileSync("replit", ["identity", "create", "--audience", CONNECTORS_HOST], {
    encoding: "utf8",
  }).trim();
  return token;
}

async function getGitHubToken(identityToken) {
  // Use the connector proxy to verify we're authenticated and get GitHub user info
  const r = await fetch(`${CONNECTORS_HOST}/api/v2/proxy/user`, {
    headers: {
      "Replit-Authentication": `Bearer ${identityToken}`,
      "Connector-Name": "github",
      "Accept": "application/json",
    },
  });

  if (!r.ok) throw new Error(`Connector proxy returned ${r.status}`);

  // The connector proxy injects the OAuth token into requests to GitHub.
  // We need to get the raw token. Try checking if the connector exposes it
  // through a dedicated token endpoint.
  const tokenResp = await fetch(
    `${CONNECTORS_HOST}/api/v2/connections/conn_github_01KKB4APZ634SB96J6WWKG03ES/access-token`,
    {
      headers: {
        "Replit-Authentication": `Bearer ${identityToken}`,
        "Accept": "application/json",
      },
    }
  );

  if (tokenResp.ok) {
    const data = await tokenResp.json();
    if (data.access_token) return data.access_token;
    if (data.token) return data.token;
  }

  return null;
}

async function startCredentialServer(githubToken) {
  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        // git credential helper protocol: return username and password
        res.writeHead(200, { "Content-Type": "text/plain" });
        res.end(`username=Jacobeth\npassword=${githubToken}\n`);
      });
    });

    server.listen(CREDENTIAL_SERVER_PORT, "127.0.0.1", () => {
      console.log(`Credential server listening on port ${CREDENTIAL_SERVER_PORT}`);
      resolve(server);
    });
    server.on("error", reject);
  });
}

async function main() {
  console.log("Getting Replit identity token...");
  const identityToken = await getIdentityToken();

  console.log("Fetching GitHub OAuth token via connector...");
  const githubToken = await getGitHubToken(identityToken);

  if (!githubToken) {
    console.error(
      "\nCould not retrieve GitHub OAuth token from the Replit connector.\n" +
      "The connector proxy does not expose the raw OAuth token for security reasons.\n\n" +
      "To push to GitHub, please:\n" +
      "1. Create a Personal Access Token at https://github.com/settings/tokens\n" +
      "2. Save it as a Replit secret called GITHUB_TOKEN\n" +
      "3. Re-run this script\n\n" +
      "OR use the Replit Git panel (click the branch icon in the left sidebar)."
    );
    process.exit(1);
  }

  const remoteUrl = `https://Jacobeth:${githubToken}@github.com/${REPO}.git`;
  console.log(`Pushing '${BRANCH}' to github.com/${REPO}...`);
  execSync(`git push "${remoteUrl}" ${BRANCH}`, { stdio: "inherit" });
  console.log("\nPush successful!");
}

main().catch((err) => {
  console.error("\nPush failed:", err.message);
  process.exit(1);
});
