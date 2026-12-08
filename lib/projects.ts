export type Project = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  role: string;
  year: string;
  technologies: string[];
  features: string[];
  imageUrl?: string;
  imageAlt?: string;
  liveUrl?: string;
  repositoryUrl?: string;
};

export const projects: Project[] = [
  {
    slug: "example-project-1",
    title: "Example Project 1",
    summary:
      "A short description of the project, its purpose, and the problem it solves.",
    description:
      "A longer explanation: what the project does, why it's built, the main challenge, and the result. Concise and focused on the work done.",
    role: "Frontend development",
    year: "2026",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    features: [
      "Responsive user interface",
      "Component-based architecture",
      "Accessible navigation and forms",
    ],
    imageUrl: "/images/example-project.png",
    imageAlt: "Screenshot of the Example Project interface",
    liveUrl: "https://example.com",
    repositoryUrl: "https://github.com/Dimterion/profile",
  },
  {
    slug: "example-project-2",
    title: "Example Project 2",
    summary:
      "A short description of the project, its purpose, and the problem it solves.",
    description:
      "A longer explanation: what the project does, why it's built, the main challenge, and the result. Concise and focused on the work done.",
    role: "Frontend development",
    year: "2026",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    features: [
      "Responsive user interface",
      "Component-based architecture",
      "Accessible navigation and forms",
    ],
    imageUrl: "/images/example-project.png",
    imageAlt: "Screenshot of the Example Project interface",
    liveUrl: "https://example.com",
    repositoryUrl: "https://github.com/Dimterion/profile",
  },
  {
    slug: "example-project-3",
    title: "Example Project 3",
    summary:
      "A short description of the project, its purpose, and the problem it solves.",
    description:
      "A longer explanation: what the project does, why it's built, the main challenge, and the result. Concise and focused on the work done.",
    role: "Frontend development",
    year: "2026",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    features: [
      "Responsive user interface",
      "Component-based architecture",
      "Accessible navigation and forms",
    ],
    imageUrl: "/images/example-project.png",
    imageAlt: "Screenshot of the Example Project interface",
    liveUrl: "https://example.com",
    repositoryUrl: "https://github.com/Dimterion/profile",
  },
  {
    slug: "example-project-4",
    title: "Example Project 4",
    summary:
      "A short description of the project, its purpose, and the problem it solves.",
    description:
      "A longer explanation: what the project does, why it's built, the main challenge, and the result. Concise and focused on the work done.",
    role: "Frontend development",
    year: "2026",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    features: [
      "Responsive user interface",
      "Component-based architecture",
      "Accessible navigation and forms",
    ],
    imageUrl: "/images/example-project.png",
    imageAlt: "Screenshot of the Example Project interface",
    liveUrl: "https://example.com",
    repositoryUrl: "https://github.com/Dimterion/profile",
  },
];

export function getLatestProjects(limit = 3): Project[] {
  return [...projects]
    .sort((a, b) => b.year.localeCompare(a.year))
    .slice(0, limit);
}
