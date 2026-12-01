import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jichang-baike.blog',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' }
});
