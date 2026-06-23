import * as core from "@actions/core";
import * as github from "@actions/github";
import { generateReview } from "./gemini";
import type { PullRequestFile } from "./prompt";

async function run(): Promise<void> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN is required");
  }

  const apiKey = core.getInput("gemini_api_key", { required: true });
  const model = core.getInput("model") || "gemini-2.0-flash";
  const maxFiles = parseInt(core.getInput("max_files") || "15", 10);
  const maxDiffLines = parseInt(core.getInput("max_diff_lines") || "200", 10);

  const ctx = github.context;
  if (!ctx.payload.pull_request) {
    core.info("Not a pull_request event — skipping");
    core.setOutput("posted", "false");
    return;
  }

  const octokit = github.getOctokit(token);
  const { owner, repo } = ctx.repo;
  const prNumber = ctx.payload.pull_request.number;

  const { data: pr } = await octokit.rest.pulls.get({
    owner,
    repo,
    pull_number: prNumber,
  });

  const { data: files } = await octokit.rest.pulls.listFiles({
    owner,
    repo,
    pull_number: prNumber,
    per_page: 100,
  });

  const review = await generateReview(apiKey, model, {
    title: pr.title,
    body: pr.body ?? "",
    files: files as PullRequestFile[],
    maxFiles,
    maxDiffLines,
  });

  await octokit.rest.issues.createComment({
    owner,
    repo,
    issue_number: prNumber,
    body: `## 🤖 Agent review\n\n${review}\n\n---\n_Automated via agentic-code-review-action_`,
  });

  core.setOutput("posted", "true");
  core.info("Review comment posted");
}

run().catch((err) => {
  core.setFailed(err instanceof Error ? err.message : String(err));
});
