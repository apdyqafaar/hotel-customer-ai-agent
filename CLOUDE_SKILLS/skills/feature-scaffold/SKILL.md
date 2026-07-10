---
name: feature-scaffold
description: Scaffold a new feature in the correct layer order — API route first, then axios service, then React Query hooks, then client. Use whenever the user asks to add a new feature, endpoint, or resource.
---

# Feature Scaffold Workflow

Build layers strictly in this order. Never write a layer before the one beneath it exists.

## 1. API route — `app/api/<feature>/route.ts`
- Define request/response types
- Add auth check if the route needs a session
- Return typed JSON with proper status codes

## 2. Service (axios) — `lib/services/<feature>.service.ts`
- Use the shared configured axios instance (with interceptors) — never `axios.create()` inline per file
- One exported function per API operation (`getRooms`, `createBooking`, etc.)
- Params and return types match the API route's types exactly — no `any`

## 3. Hooks (React Query) — `hooks/use-<feature>.ts`
- Queries: `useQuery` wrapping the service's GET functions, with a proper `queryKey` array (e.g. `['rooms', filters]`)
- Mutations: `useMutation` wrapping POST/PUT/DELETE, invalidating the relevant `queryKey` in `onSuccess`
- Hooks call the service layer only — never axios/fetch directly

## 4. Client — only after 1–3 exist
- Components import the hook, not the service, not axios
- If no component needs it yet, stop after step 3 and say so explicitly rather than inventing a UI

## Rules
- When asked to "add feature X," scaffold all applicable layers in one pass — don't wait to be asked layer by layer
- If a layer already exists for this feature, reuse and extend it, don't duplicate
- Flag it if a request asks to skip a layer (e.g. "just call axios in the component") — note the deviation, then do what's asked