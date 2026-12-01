import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/ContactForm";
import { PostCard } from "@/components/PostCard";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/SectionHeading";
import { getLatestMediumPosts } from "@/lib/posts";
import { projects } from "@/lib/projects";

type HomeContentProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function HomeContent({ params }: HomeContentProps) {
  const { locale } = await params;

  setRequestLocale(locale);

  const t = await getTranslations("HomePage");
  const latestPosts = await getLatestMediumPosts();

  return (
    <>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
          {t("name")}
        </h1>

        <p className="mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
          {t("introduction")}
        </p>
      </header>

      <section id="projects" className="mt-20 scroll-mt-28">
        <SectionHeading
          title={t("projects.title")}
          description={t("projects.description")}
        />

        <div className="grid gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      <section id="posts" className="mt-20 scroll-mt-28">
        <SectionHeading
          title={t("posts.title")}
          description={t("posts.description")}
        />

        {latestPosts.length > 0 ? (
          <div className="grid gap-6">
            {latestPosts.map((post) => (
              <PostCard key={post.link} post={post} />
            ))}
          </div>
        ) : (
          <p className="text-neutral-600 dark:text-neutral-400">
            {t("posts.fallback")}{" "}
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

      <section id="contact" className="mt-20 scroll-mt-28">
        <SectionHeading
          title={t("contact.title")}
          description={t("contact.description")}
        />

        <ContactForm />
      </section>
    </>
  );
}
