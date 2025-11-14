const WP_URL = process.env.WP_URL!;

interface Post {
  id: number;
  slug: string;
  title: {
    rendered: string;
  };
}

export async function getPosts(): Promise<Post[]> {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts`, {
    next: { tags: ['posts'], revalidate: 300 },
  });
  return res.json();
}


export async function getPostBySlug(slug: string): Promise<Post> {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?slug=${slug}&_embed`, {
    next: { revalidate: 300, tags: [`post:${slug}`] },
  });
  const arr = await res.json();
  return arr[0];
}