
const loginWith = async (page, username, password) => {
    await page.getByLabel('Username').fill(username)
    await page.getByLabel('Password').fill(password)
    await page.getByRole('button', { name: 'Login' }).click()
}

const createBlog = async (page, title, author, url) => {
    await page.getByRole('button', { name: 'create new blog' }).click()
    await page.getByLabel('title').fill(title)
    // await page.getByText(title).waitFor()
    await page.getByLabel('author').fill(author)
    // await page.getByText(author).waitFor()
    await page.getByLabel('url').fill(url)
    // await page.getByText(url).waitFor()
    await page.getByRole('button', { name: 'create' }).click()
}

export { loginWith, createBlog }