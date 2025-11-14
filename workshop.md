# Next.js Headless WordPress Workshop

This workshop demonstrates how to build a headless WordPress site using Next.js 15 with the App Router.

## Table of Contents
- [Setup](#setup)
- [WordPress API Integration](#wordpress-api-integration)
- [News Listing Page](#news-listing-page)
- [Single News Post Page](#single-news-post-page)
- [Revalidation API](#revalidation-api)

---

## Setup

### Environment Variables
Create a `.env.local` file in your project root:

```bash
WP_URL=https://your-wordpress-site.com
```

---

## WordPress API Integration

### lib/wp.ts

This file contains all functions to interact with the WordPress REST API.

```typescript
const WP_URL = process.env.WP_URL!;

export async function getPosts() {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts`, {
    next: { tags: ['posts'], revalidate: 300 }, // tag + TTL opcional
  });
  return res.json();
}


export async function getPostBySlug(slug) {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?slug=${slug}&_embed`, {
    next: { tags: [`post:${slug}`], revalidate: 300 },
  });
  const arr = await res.json();
  return arr[0];
}
```

**Key Concepts:**
- `getPosts()`: Fetches all posts from WordPress REST API
- `getPostBySlug(slug)`: Fetches a single post by slug
- Uses Next.js 15 caching with `next: { tags, revalidate }`
- Cache tags enable selective revalidation
- `revalidate: 300` = cache for 5 minutes

---

## News Listing Page

### app/news/page.tsx

A server component that displays a list of all news posts.

```tsx
import { getPosts } from "@/lib/wp";
import Link from "next/link";

export default async function NewsList() {
  const posts = await getPosts();

  return (
    <main>
      <h1>News</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>
            {console.log(post)}
            <h2>{post.title.rendered}</h2>
            <Link href={`/news/${post.slug}`}>Read more</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

**Key Concepts:**
- Server Component (async/await at component level)
- Direct data fetching without `useEffect` or loading states
- WordPress REST API returns `title.rendered` (HTML string)
- Uses Next.js `Link` component for client-side navigation

---

## Single News Post Page

### app/news/[slug]/page.tsx

A dynamic route that displays a single post by slug.

```tsx
import { getPostBySlug } from "@/lib/wp";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function NewsPost({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return notFound();
  return (
    <article>
      <Link href="/news">Back to news</Link>
      <h1 dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
      <div dangerouslySetInnerHTML={{ __html: post.content.rendered }} />
    </article>
  );
}
```

**Key Concepts:**
- Dynamic route using `[slug]` folder convention
- `params` is now async in Next.js 15 (must await it)
- `notFound()` shows 404 page if post doesn't exist
- `dangerouslySetInnerHTML` renders WordPress HTML content
- WordPress returns HTML strings in `rendered` properties

---

## Revalidation API

### app/api/revalidate/route.ts

API endpoint for on-demand revalidation when content is updated in WordPress.

```typescript
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  // 1. validar secret
  const headerSecret = req.headers.get('x-revalidate-secret') ?? '';
  if (headerSecret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  // 2. aceitar 1 ou várias tags
  const body = await req.json().catch(() => ({}));
  const tags: string[] = Array.isArray(body.tags)
    ? body.tags
    : body.tag
      ? [body.tag]
      : [];

  if (tags.length === 0) {
    return NextResponse.json({ ok: false, error: 'Missing tag(s)' }, { status: 400 });
  }

  // 3. invalidar todas
  for (const tag of tags) {
    revalidateTag(tag);
  }

  return NextResponse.json({ ok: true, tags });
}
```

**Key Concepts:**
- POST endpoint for webhook integration
- Uses `revalidateTag()` to invalidate specific cached content
- Works with cache tags set in `getPostBySlug()` function
- Returns JSON response confirming revalidation

**WordPress Webhook Setup:**
1. Install a webhook plugin in WordPress
2. Set webhook URL: `https://your-nextjs-site.com/api/revalidate`
3. Send POST request with: `{ "tag": "post:slug-name" }`
4. Trigger on post update/publish events

---

## Workshop Exercises

### Exercise 1: Basic Setup
1. Create a new Next.js 15 project
2. Set up environment variables
3. Create `lib/wp.ts` with API functions

### Exercise 2: List Posts
1. Create `app/news/page.tsx`
2. Fetch and display all posts
3. Add styling to the list

### Exercise 3: Single Post View
1. Create `app/news/[slug]/page.tsx`
2. Implement dynamic routing
3. Handle 404 cases

### Exercise 4: Revalidation
1. Create `app/api/revalidate/route.ts`
2. Test with curl or Postman
3. Set up WordPress webhook

### Exercise 5: Enhancements
- Add TypeScript types for WordPress API responses
- Implement featured images
- Add pagination for post list
- Create category filtering
- Add metadata for SEO

---

## Testing the Revalidation API

Using curl:
```bash
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"tag":"post:your-post-slug"}'
```

Using JavaScript:
```javascript
fetch('http://localhost:3000/api/revalidate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ tag: 'post:your-post-slug' })
});
```

---

## Additional Resources

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [WordPress REST API Reference](https://developer.wordpress.org/rest-api/)
- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)
- [Next.js Caching](https://nextjs.org/docs/app/building-your-application/caching)

---

## Common Issues & Solutions

**Issue: `params` is a Promise**
- Solution: In Next.js 15, always `await params` before destructuring

**Issue: HTML not rendering**
- Solution: Use `dangerouslySetInnerHTML` for WordPress content

**Issue: Cache not updating**
- Solution: Check cache tags match between fetch and revalidation

**Issue: TypeScript errors with `any`**
- Solution: Create proper interfaces for WordPress API responses

