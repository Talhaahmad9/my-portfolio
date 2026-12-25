export interface Tool {
  name: string;
  projects: string[];
}

export interface ToolProject {
  title: string;
  tools: string[];
}

/** Only tools a project uses, in the order given, and only projects that use at least one. */
export function linkToolsAndProjects(
  skillNames: string[],
  projects: { title: string; technologies: string[] }[],
): { tools: Tool[]; projects: ToolProject[] } {
  const names = [...new Set(skillNames)];
  const linked = projects
    .map(({ title, technologies }) => ({ title, tools: names.filter((name) => technologies.includes(name)) }))
    .filter((project) => project.tools.length > 0);
  const tools = names
    .map((name) => ({ name, projects: linked.filter((project) => project.tools.includes(name)).map((project) => project.title) }))
    .filter((tool) => tool.projects.length > 0);
  return { tools, projects: linked };
}

export const toolSentence = ({ name, projects }: Tool) => `${name}: ${projects.join(", ")}.`;
export const projectSentence = ({ title, tools }: ToolProject) => `${title} uses ${tools.join(", ")}.`;

/** Splits text on pairs of asterisks. The accented parts lose theirs; a lone asterisk stays. */
export function splitAccent(text: string): { text: string; accent: boolean }[] {
  return text
    .split(/\*([^*]+)\*/)
    .map((part, index) => ({ text: part, accent: index % 2 === 1 }))
    .filter((part) => part.text);
}

export const dropAsterisks = (text: string) =>
  splitAccent(text)
    .map((part) => part.text)
    .join("");
