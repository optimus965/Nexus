import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App'

test('renders the seller portal shell', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html).toContain('<main')
  expect(html).toContain('<h1>Seller portal</h1>')
})
