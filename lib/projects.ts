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
  translations?: Record<string, ProjectTranslation>;
};

export type ProjectTranslation = {
  title?: string;
  summary?: string;
  description?: string;
  role?: string;
  features?: string[];
  imageAlt?: string;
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
    translations: {
      fr: {
        title: "Projet exemple 1",
        summary:
          "Une courte description du projet, de son objectif et du problème qu'il résout.",
        description:
          "Une explication plus longue : ce que fait le projet, pourquoi il a été construit, le principal défi et le résultat.",
        role: "Développement frontend",
        features: [
          "Interface utilisateur responsive",
          "Architecture basée sur des composants",
          "Navigation et formulaires accessibles",
        ],
        imageAlt: "Capture d'écran de l'interface du projet exemple",
      },
    },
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
    translations: {
      fr: {
        title: "Projet exemple 2",
        summary:
          "Une courte description du projet, de son objectif et du problème qu'il résout.",
        description:
          "Une explication plus longue : ce que fait le projet, pourquoi il a été construit, le principal défi et le résultat.",
        role: "Développement frontend",
        features: [
          "Interface utilisateur responsive",
          "Architecture basée sur des composants",
          "Navigation et formulaires accessibles",
        ],
        imageAlt: "Capture d'écran de l'interface du projet exemple",
      },
    },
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

function localizeProject(project: Project, locale: string): Project {
  const translation = project.translations?.[locale];

  if (!translation) {
    return project;
  }

  const base = { ...project };
  delete base.translations;

  return {
    ...base,
    ...translation,
  };
}

export function getProjects(locale: string): Project[] {
  return projects.map((project) => localizeProject(project, locale));
}

export function getProjectBySlug(
  locale: string,
  slug: string,
): Project | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}

export function getLatestProjects(locale: string, limit = 3): Project[] {
  return getProjects(locale)
    .sort((a, b) => b.year.localeCompare(a.year))
    .slice(0, limit);
}
