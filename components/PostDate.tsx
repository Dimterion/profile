"use client";

type PostDateProps = {
  publishedAt: string;
};

export function PostDate({ publishedAt }: PostDateProps) {
  const date = new Date(publishedAt);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return (
    <time dateTime={date.toISOString()}>
      {new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date)}
    </time>
  );
}
