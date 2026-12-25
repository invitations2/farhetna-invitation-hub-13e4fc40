import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

// Short invitation links: /omar-malika goes to the small guest landing page (public/go.html), which opens
// the invitation itself without loading the home page or the designer.
const SLUG_OK = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

export const Route = createFileRoute("/$slug")({
  beforeLoad: ({ params }) => {
    const slug = params.slug.toLowerCase();
    if (!SLUG_OK.test(slug)) throw notFound();
    throw redirect({ href: `/go.html#s=${slug}` });
  },
});
