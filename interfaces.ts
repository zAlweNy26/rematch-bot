import type { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js'

export type Platform = 'psn' | 'steam' | 'xbox'

interface Player {
  platform: Platform
  platform_id: string
  display_name: string
  avatar_asset: string
  banner_asset: string
  background_asset: string
  title: string
  level: number
  last_updated_at: string
}

interface Rank {
  current_league: number
  current_division: number
}

interface RankHistoryEntry {
  date: number
  league: number
  division: number
  wins: number
  losses: number
}

interface GameModeStats {
  matches_played: number
  wins: number
  goals: number
  shots: number
  assists: number
  saves: number
  intercepted_passes: number
  tackles: number
  tackle_success: number
  passes: number
  shot_on_target: number
  mvps: number
  shot_ratio: number
}

interface LifetimeStats {
  Quickmatch3v3: GameModeStats
  Quickmatch4v4: GameModeStats
  Quickmatch: GameModeStats
  Ranked: GameModeStats
  All: GameModeStats
}

interface MatchHistoryItem {
  type: 'Match' | 'Batch'
  timestamp: string
  playlist: string
  match_count: number
  wins: number
  losses: number
  goals: number
  passes: number
  shots_on_target: number
  tackle_success: number
  shots: number
  assists: number
  intercepted_passes: number
  goalkeeper_saves: number
  tackles: number
  mvp_titles: number
  previous_league: number | null
  previous_division: number | null
  current_league: number | null
  current_division: number | null
}

interface MatchHistory {
  items: MatchHistoryItem[]
}

interface LeaderboardPosition {
  leaderboard: string
  global_rank: number
  global_percentile: number
  platform_rank: number
  platform_percentile: number
}

export interface ProfileResponse {
  player: Player
  rank: Rank
  rank_history: RankHistoryEntry[]
  lifetime_stats: LifetimeStats
  match_history: MatchHistory
  leaderboard_positions: LeaderboardPosition[]
}

export interface BotCommand {
  cooldown?: number
  data: SlashCommandBuilder
  execute: (interaction: ChatInputCommandInteraction) => Promise<void> | void
}
