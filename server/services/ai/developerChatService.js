import { generateChatContent } from './geminiClient.js';

export async function generateDeveloperChatReply({ project, bug, history, userMessage }) {
  const contextParts = [];
  if (project) {
    contextParts.push(`Project Context: "${project.name}" (${project.language}) — ${project.description || 'No description'}`);
  }
  if (bug) {
    contextParts.push(
      `Linked Bug: "${bug.title}" [${bug.severity} / ${bug.status}]\nError: ${bug.errorMessage || 'N/A'}\nStack: ${bug.stackTrace || 'N/A'}\nCode: ${bug.codeSnippet || 'N/A'}`
    );
  }

  const systemInstruction = `You are the Defect Shield AI Developer Assistant.
You ONLY assist with software engineering, debugging, root-cause analysis, architecture, testing, and code quality.
If asked unrelated off-topic questions, politely steer back to software development and debugging.
Be concise, technical, and accurate. Never claim unverified code execution.
${contextParts.length ? `\n${contextParts.join('\n\n')}` : ''}`;

  const recentHistory = history.slice(-12).map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const contents = [
    ...recentHistory,
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  return generateChatContent({
    systemInstruction,
    contents,
  });
}
