export interface PullRequestFile {
  filename: string;
  status: string;
  patch?: string;
}

export interface ReviewInput {
  title: string;
  body: string;
  files: PullRequestFile[];
  maxFiles: number;
  maxDiffLines: number;
}

export function buildPrompt(input: ReviewInput): string {
  const files = input.files.slice(0, input.maxFiles);
  const blocks = files.map((f) => {
    const patch = (f.patch ?? "").split("\n").slice(0, input.maxDiffLines).join("\n");
    return `### ${f.filename} (${f.status})\n\`\`\`diff\n${patch || "(no patch)"}\n\`\`\``;
  });

  return [
    "You are a senior engineer reviewing a pull request.",
    "Be direct. Note bugs, missing tests, and security issues.",
    "Skip praise. Use markdown with sections: Summary, Issues, Suggestions.",
    "",
    `PR title: ${input.title}`,
    input.body ? `PR description: ${input.body}` : "",
    "",
    "Changed files:",
    ...blocks,
  ]
    .filter(Boolean)
    .join("\n");
}

export function trimReview(text: string, maxLen = 60000): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen) + "\n\n_(review truncated)_";
}
