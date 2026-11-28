import { test, expect } from '@playwright/test'

const baseUrl = 'https://pokeapi.co/api/v2/'

test('PokeAPI: favorite pokemon has the expected type', async ({ request }) => {
  let favoritePokemon: { name: string; url: string } | undefined
  let pokemonFormUrl: string

  await test.step('get favorite pokemon', async () => {
    const response = await request.get(`${baseUrl}pokemon?limit=50&offset=0`)
    await expect(response).toBeOK()

    const data = await response.json()
    favoritePokemon = data.results.find((pokemon: { name: string }) => pokemon.name === 'pikachu')
    expect(favoritePokemon, 'pikachu should be in the first 50 results').toBeDefined()
  })

  await test.step('get pokemon form', async () => {
    const response = await request.get(favoritePokemon!.url)
    await expect(response).toBeOK()

    const pokemon = await response.json()
    // `forms` is an array of { name, url }
    pokemonFormUrl = pokemon.forms[0].url
  })

  await test.step('verify pokemon type', async () => {
    const response = await request.get(pokemonFormUrl)
    await expect(response).toBeOK()

    const pokemonForm = await response.json()
    // each entry in `types` looks like { slot, type: { name, url } }
    expect(pokemonForm.types[0].type.name).toBe('electric')
  })
})
