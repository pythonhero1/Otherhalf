import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: process.env.CI ? 60_000 : 30_000,
  // GitHub's machines are slower and shared, so give each check more time there.
  expect: { timeout: process.env.CI ? 20_000 : 5_000 },
  workers: process.env.CI ? 2 : 3,
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:3800" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "npx next start -p 3800", url: "http://localhost:3800", reuseExistingServer: !process.env.CI },
});
