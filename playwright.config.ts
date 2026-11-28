import { defineConfig, devices } from '@playwright/test'

const PORT = 3300
// Locally we render on the real GPU (Metal); CI machines use SwiftShader software WebGL.
const gpuArgs = process.env.CI ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist']
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: process.env.CI ? 90_000 : 45_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}`, viewport: { width: 1280, height: 860 } },
  webServer: {
    // Run next directly (not through pnpm) so the server exits cleanly when the tests finish.
    command: `node node_modules/next/dist/bin/next start --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium', viewport: { width: 1280, height: 860 }, launchOptions: { args: gpuArgs } } },
    { name: 'no-webgl', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 860 }, launchOptions: { args: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] } }, testMatch: /fallback|smoke/ },
    { name: 'reduced-motion', use: { ...devices['Desktop Chrome'], channel: 'chromium', viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce', launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } }, testMatch: /smoke|keyboard|components/ },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chromium', launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } }, testMatch: /smoke/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 860 } }, testMatch: /smoke|keyboard|components/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 860 } }, testMatch: /smoke|keyboard|components/ },
  ],
})
