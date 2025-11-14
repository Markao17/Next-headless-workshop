import { getPosts } from "@/lib/wp";
import Link from "next/link";

export default async function NewsList() {
  const posts = await getPosts();

  interface Post {
    id: number;
    slug: string;
    title: {
      rendered: string;
    };
  }

  return (
    <main>
      <h1>News</h1>
      <ul>
        {posts.map((post: Post) => (
          <li key={post.id}>
            <h2>{post.title.rendered}</h2>
            <Link href={`/news/${post.slug}`}>Read more</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
