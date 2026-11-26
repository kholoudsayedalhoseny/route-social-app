# Linkup — Social Media App

A social media web app built for the Route Academy React course. It runs on the [Route Posts API](https://route-posts.routemisr.com/).

## Features

| Requirement | Where |
|---|---|
| Sign-up page | `/register`: React Hook Form + Zod validation (name, username, email, date of birth ≥ 18, gender, strong password, matching re-password) |
| Login page | `/login`: redirects back to the page you came from |
| Home page with all posts | `/`: all posts, infinite scroll (TanStack `useInfiniteQuery` + IntersectionObserver), loading skeletons |
| Post details with all comments | `/posts/:postId`: the post plus a paginated comments thread |
| Profile page | `/profile`: user info, follower counts, profile photo upload, your own posts |
| Create / update / delete post | Text and/or image. Edit happens in a modal, where you can replace or remove the image. Delete asks for confirmation. Only the owner sees these actions. |
| Create / update / delete comment | Text and an optional image. Inline edit for your own comments. The comment author **or** the post owner can delete. |
| Change password | `/settings/password`: current password, new password and confirmation. Keeps you logged in with the rotated token. |

**Extras:** optimistic likes, dark mode (saved, and follows your system setting on first visit), offline banner, toasts, lazy-loaded routes, protected and guest-only routes, auto-logout on an expired token, responsive layout (modals turn into bottom sheets on mobile), React Query Devtools.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · TanStack Query · React Hook Form · Zod · Axios · React Toastify · Lucide icons

## Getting started

```bash
npm install
cp .env.example .env   # optional — defaults to https://route-posts.routemisr.com
npm run dev            # http://localhost:5173
```

```bash
npm run build   # type-check + production build
npm run lint
```

## Project structure

```
src/
  components/
    ui/          # Button, inputs, Modal, ConfirmDialog, DropdownMenu, Avatar, states
    layout/      # Navbar, protected and guest layouts, offline banner
    posts/       # PostCard, PostForm (create/edit), PostList
    comments/    # CommentsSection, CommentItem, CommentForm
  context/       # AuthContext (token + current user), ThemeContext
  hooks/         # usePosts, useComments (React Query), useMisc (online status, infinite scroll, image attachment)
  services/      # API calls: auth, posts, comments
  schemas/       # Zod schemas
  pages/         # Login, Register, Home, PostDetails, Profile, ChangePassword, NotFound
  lib/           # axios instance + interceptors, helpers
```

## Deployment

`vercel.json` already rewrites every route to `index.html`, so you can import the repo on Vercel and deploy without extra config.
