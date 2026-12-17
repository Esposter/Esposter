# vp migrate

Running `vp migrate` to move the repository onto Vite+'s own project layout, its configuration and its imports.

## Why not

The tool operates on the whole monorepo and can rewrite the shared dependency resolution, imports, and tool configs. The workspace uses plain Vite, keeps the lint and format configs available to standalone tools, and already runs its test commands through Vite+. The migration would change those integration choices. [Vite+ migration rules](https://viteplus.dev/guide/migrate-rules)
