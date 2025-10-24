import { test as setup, expect } from '@playwright/test'
import * as path from 'path'

const authFile = path.join(__dirname, '../playwright/.auth/user.json')

setup('authenticate', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Username').fill('connor')
    await page.getByLabel('Password').fill('connor')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page.getByText('connor logged in')).toBeVisible()

    await page.context().storageState({ path: authFile })
})