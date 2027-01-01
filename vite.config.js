import {defineConfig} from 'vite'

export default defineConfig({
  plugins: [{
    name: 'portfolio-share-image',
    transformIndexHtml(html) {
      const domain = process.env.VERCEL_URL
      const image = domain
        ? new URL('/art/bao-shirt.webp', 'https://' + domain).href
        : '/art/bao-shirt.webp'
      return html.replaceAll('__PORTRAIT_URL__', image)
    }
  }]
})
