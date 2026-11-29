// The Nuxt a module's setup is handed in a test: its dev flag and its server directory, and nothing else
export const createNuxt = <TNuxt>(isDevelopment: boolean, serverDir: string) =>
  ({ options: { dev: isDevelopment, serverDir } }) as unknown as TNuxt;
