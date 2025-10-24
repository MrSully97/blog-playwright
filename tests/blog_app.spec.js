const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
    beforeEach(async ({ page, request }) => {
        await request.post('/api/testing/reset')
        await request.post('/api/users', {
            data: {
                name: 'connor',
                username: 'connor',
                password: 'connor',
            }
        })
        await request.post('/api/users', { 
            data: { 
                name: 'tester', 
                username: 'tester', 
                password: 'tester', 
            }
        })
        await page.goto('/')
    })

    test('Login form is shown', async ({ page }) => {
        const locator = page.getByText('Login to application')
        await expect(locator).toBeVisible()
    })

    describe('Login', () => {
        test('succeeds with correct credentials', async ({ page }) => {
            await loginWith(page, 'connor', 'connor')

            await expect(page.getByText('connor logged in')).toBeVisible()
        })

        test('fails with wrong credentials', async ({ page }) => {
            await loginWith(page, 'test', 'wrong')

            const errorDiv = page.locator('.error')
            await expect(errorDiv).toContainText('wrong username or password')
            await expect(errorDiv).toHaveCSS('border-style', 'solid')
            await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')

            await expect(page.getByText('tester logged in')).not.toBeVisible()
        })
    })

    describe('When logged in', () => {
        beforeEach(async ({ page }) => {
            await loginWith(page, 'connor', 'connor')
        })

        test('a new blog can be created', async ({ page }) => {
            await createBlog(page, 'testTitle', 'testAuthor', 'testUrl')
            await expect(page.getByText('testTitle | testAuthor')).toBeVisible()
        })
        
        describe('and a blog exists', () => {
            beforeEach(async ({ page }) => {
                await createBlog(page, 'testTitle', 'testAuthor', 'testUrl')
                await expect(page.getByText('testTitle | testAuthor')).toBeVisible()
            })

            test('likes can be changed', async ({ page }) => {
                await page.getByRole('button', { name: 'view' }).click()
                await page.getByRole('button', { name: 'like' }).click()
                await expect(page.getByText('likes 1')).toBeVisible()
            })

            test('a blog that exists can be deleted', async ({ page }) => {
                await page.getByRole('button', { name: 'view' }).click()
                await page.getByRole('button', { name: 'remove' }).click()
                await expect(page.getByText('testTitle | testAuthor')).not.toBeVisible()
            })

            test('only user who created blog sees remove button', async ({ page }) => {
                await page.getByRole('button', { name: 'Log out' }).click()
                await loginWith(page, 'tester', 'tester')
                await expect(page.getByText('tester logged in')).toBeVisible()
                await page.getByRole('button', { name: 'view' }).click()
                await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
            })

            test('adding likes changes order of blogs', async ({ page }) => {
                await createBlog(page, 'testTitle2', 'testAuthor2', 'testUrl2')
                await expect(page.getByText('testTitle2 | testAuthor2')).toBeVisible()
                await page.getByRole('button', { name: 'view' }).first().click()
                await page.getByRole('button', { name: 'view' }).click()
                await page.getByRole('button', { name: 'like' }).last().click()
                await expect(page.getByText('likes 1')).toBeVisible()

                const blogLocator = await page.locator('.blogContainer').all()
                await expect(blogLocator[0]).toContainText('testTitle2 | testAuthor2')
                await expect(blogLocator[1]).toContainText('testTitle | testAuthor')
                

            })
        })
    })
})