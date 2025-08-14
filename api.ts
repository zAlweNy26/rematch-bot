import type { Platform, ProfileResponse } from './interfaces'
import { ofetch } from 'ofetch'
import SteamAPI from 'steamapi'

const steamApi = new SteamAPI(Bun.env.STEAM_API_KEY || false)

const trackApi = ofetch.create({
  baseURL: 'https://api.rematchtracker.com/scrap',
})

export async function fetchProfile(platform: Platform, platformId: string): Promise<ProfileResponse> {
  platformId = platform === 'steam' ? await steamApi.resolve(platformId) : platformId
  return await trackApi('/profile', {
    method: 'POST',
    body: { platform, platformId },
    retry: 3,
    retryDelay: 1000,
  })
}
