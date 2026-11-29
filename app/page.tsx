import { PostCard } from "@/components/PostCard";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/SectionHeading";
import { getLatestMediumPosts } from "@/lib/posts";
import { projects } from "@/lib/projects";

export default async function HomePage() {
  const latestPosts = await getLatestMediumPosts();

  return (
    <>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          Dmitrii
        </h1>

        <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
          Developer and technical consultant. I build web applications with
          React, TypeScript, and Next.js.
        </p>
      </header>

       <section id="projects" className="mt-16 scroll-mt-24">
        <SectionHeading
          title="Projects"
          description="A selection of web applications and projects I have built."
        />

        <div className="grid gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <section id="posts" className="mt-16 scroll-mt-24">
        <SectionHeading
          title="Latest posts"
          description="Recent articles published on Medium."
        />

        {latestPosts.length > 0 ? (
          <div className="grid gap-6">
            {latestPosts.map((post) => (
              <PostCard key={post.link} post={post} />
            ))}
          </div>
        ) : (
          <p className="text-neutral-600 dark:text-neutral-400">
            Recent posts are currently unavailable. You can find my articles on{" "}
            <a
              href="https://medium.com/@Dimterion"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Medium
            </a>
            .
          </p>
        )}
      </section>

      <section id="contact" className="mt-16 scroll-mt-24">
        <SectionHeading
          title="Contact"
          description="Get in touch about a project, question, or opportunity."
        />

        <p className="text-neutral-600 dark:text-neutral-400">
          Contact form will go here.
        </p>
      </section>
    </>
  );
}