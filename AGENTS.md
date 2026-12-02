# Project development rules

## Reuse existing components

Before creating a frontend component, check `frontend/src/components/` and the relevant `frontend/src/features/` and `frontend/src/pages/` folders. If an existing component can serve the same purpose, use it. Extend a shared component when its behavior needs a small, compatible change. Create a new component when the existing one has a different responsibility or would need unrelated behavior added to it.
