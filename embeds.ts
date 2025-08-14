import type { ColorResolvable } from 'discord.js'
import type { ProfileResponse } from './interfaces'
import { EmbedBuilder } from 'discord.js'

const LEAGUE_COLORS: ColorResolvable[] = [
  '#914e20',
  '#aaad9c',
  '#f19931',
  '#5a81c0',
  '#37adad',
  '#a577b8',
  '#c34e3c',
]

const STATS_EMOJI = {
  matches: '🎮',
  wins: '🏆',
  goals: '⚽',
  assists: '🤝',
  saves: '🧤',
  passes: '📤',
  shots: '🎯',
  tackles: '⚔️',
  mvps: '👑',
  level: '📊',
  rank: '🏅',
  time: '⏰',
}

const PLATFORM_NAMES = {
  steam: 'Steam',
  xbox: 'Xbox',
  psn: 'PlayStation',
}

const LEADERBOARD_CATEGORY_NAMES: Record<string, string> = {
  global: '🌐 General',
  goal: '⚽ Goals',
  assist: '🤝 Assists',
  pass: '📤 Passes',
  goalkeeper_save: '🧤 Saves',
  tackle_success: '⚔️ Tackles',
  mvp_titles: '🏅 MVPs',
}

const LEAGUE_NAMES = [
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
  'Master',
  'Elite',
]

function formatNumber(num: number) {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

function formatPercentage(decimal: number) {
  return `${(decimal * 100).toFixed(2)}%`
}

function getRankDisplay(league: number, division: number) {
  const leagueName = LEAGUE_NAMES[league]
  if (!leagueName) return 'Unknown League'
  return `${leagueName} ${3 - division}`
}

function getRankImage(league: number, division: number) {
  const leagueName = LEAGUE_NAMES[league]
  if (!leagueName) return null
  if (league === 6) return `https://www.rematchtracker.com/ranks/League_${LEAGUE_NAMES[league]}.png`
  return `https://www.rematchtracker.com/ranks/League_${leagueName}_Div_${3 - division}.png`
}

export function createPlayerInfoEmbed(profile: ProfileResponse) {
  const { player, rank } = profile
  const leagueColor = LEAGUE_COLORS[rank.current_league] || null
  const stats = profile.lifetime_stats.All
  const rankedStats = profile.lifetime_stats.Ranked

  const winRate = stats.matches_played > 0 ? (stats.wins / stats.matches_played) : 0
  const rankedWinRate = rankedStats.matches_played > 0 ? (rankedStats.wins / rankedStats.matches_played) : 0

  const embed = new EmbedBuilder()
    .setAuthor({ name: player.display_name, iconURL: `https://www.rematchtracker.com/profile_pics/${player.avatar_asset}.png` })
    .setTitle(player.title)
    .setColor(leagueColor)
    .setThumbnail(getRankImage(rank.current_league, rank.current_division))
    .addFields(
      {
        name: `Level ${STATS_EMOJI.level}`,
        value: `**${player.level}**`,
        inline: true,
      },
      {
        name: `Current Rank ${STATS_EMOJI.rank}`,
        value: `**${getRankDisplay(rank.current_league, rank.current_division)}**`,
        inline: true,
      },
      {
        name: `Total Matches ${STATS_EMOJI.matches}`,
        value: `**${formatNumber(stats.matches_played)}**`,
        inline: true,
      },
      {
        name: `Wins ${STATS_EMOJI.wins}`,
        value: `**${formatNumber(stats.wins)}** (${formatPercentage(winRate)})`,
        inline: true,
      },
      {
        name: `Goals ${STATS_EMOJI.goals}`,
        value: `**${formatNumber(stats.goals)}**`,
        inline: true,
      },
      {
        name: `Assists ${STATS_EMOJI.assists}`,
        value: `**${formatNumber(stats.assists)}**`,
        inline: true,
      },
      {
        name: `Saves ${STATS_EMOJI.saves}`,
        value: `**${formatNumber(stats.saves)}**`,
        inline: true,
      },
      {
        name: `MVPs ${STATS_EMOJI.mvps}`,
        value: `**${formatNumber(stats.mvps)}**`,
        inline: true,
      },
      {
        name: 'Ranked Stats 📈',
        value: `**${formatNumber(rankedStats.matches_played)}** matches\n**${formatNumber(rankedStats.wins)}** wins (${formatPercentage(rankedWinRate)})`,
        inline: true,
      },
    )
    .setTimestamp(new Date(player.last_updated_at))

  return embed
}

export function createLeaderboardEmbed(profile: ProfileResponse) {
  const { leaderboard_positions, player } = profile

  const embed = new EmbedBuilder()
    .setAuthor({ name: player.display_name, iconURL: `https://www.rematchtracker.com/profile_pics/${player.avatar_asset}.png` })
    .setTitle('🏆 Leaderboard Positions')
    .setColor('#FFD700')
    .setTimestamp(new Date(player.last_updated_at))

  leaderboard_positions.forEach((pos) => {
    const categoryName = LEADERBOARD_CATEGORY_NAMES[pos.leaderboard] || (pos.leaderboard.charAt(0).toUpperCase() + pos.leaderboard.slice(1))

    let globalRank = `Top ${formatPercentage(pos.global_percentile)}`

    if (pos.global_rank === 1) globalRank = '#1 🥇'
    else if (pos.global_rank === 2) globalRank = '#2 🥈'
    else if (pos.global_rank === 3) globalRank = '#3 🥉'
    else if (pos.global_rank <= 10) globalRank = `#${pos.global_rank} 🏅`

    let platformRank = `Top ${formatPercentage(pos.platform_percentile)}`
    if (pos.platform_rank === 1) platformRank = '#1 🥇'
    else if (pos.platform_rank === 2) platformRank = '#2 🥈'
    else if (pos.platform_rank === 3) platformRank = '#3 🥉'
    else if (pos.platform_rank <= 10) platformRank = `#${pos.global_rank} 🏅`

    embed.addFields({
      name: `${categoryName}`,
      value: `**Global:** ${globalRank}\n**${PLATFORM_NAMES[player.platform]}:** ${platformRank}`,
      inline: true,
    })
  })

  return embed
}

export function createRecentMatchesEmbed(profile: ProfileResponse) {
  const { match_history, player, rank } = profile
  const recentMatches = match_history.items.slice(0, 5)
  const leagueColor = LEAGUE_COLORS[rank.current_league] || null

  const embed = new EmbedBuilder()
    .setAuthor({ name: player.display_name, iconURL: `https://www.rematchtracker.com/profile_pics/${player.avatar_asset}.png` })
    .setTitle('📜 Recent Matches')
    .setColor(leagueColor)
    .setTimestamp(new Date(player.last_updated_at))

  if (recentMatches.length === 0) {
    embed.setDescription('No recent matches found.')
    return embed
  }

  let description = ''
  recentMatches.forEach((match, index) => {
    const result = match.wins > 0 ? '🟢 W' : '🔴 L'
    const time = new Date(match.timestamp).toLocaleString('en-GB', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    description += `**${index + 1}.** ${result} | ${match.playlist} | ${time}\n`
    description += `   ⚽ ${match.goals} | 🤝 ${match.assists} | 🧤 ${match.goalkeeper_saves} | 🎯 ${match.shots}\n\n`
  })

  embed.setDescription(description)
  return embed
}

export function createRankProgressEmbed(profile: ProfileResponse) {
  const { rank_history, rank, player } = profile
  const recentHistory = rank_history.slice(-10)

  const embed = new EmbedBuilder()
    .setAuthor({
      name: player.display_name,
      iconURL: `https://www.rematchtracker.com/profile_pics/${player.avatar_asset}.png`,
    })
    .setTitle('📈 Rank Progress')
    .setColor(LEAGUE_COLORS[rank.current_league] || null)

  if (recentHistory.length === 0) {
    embed.setDescription('No rank progress data available.')
    return embed
  }

  const latestEntry = recentHistory[recentHistory.length - 1]
  const previousEntry = recentHistory.length > 1 ? recentHistory[recentHistory.length - 2] : null

  let winLossChange = ''
  if (previousEntry) {
    const winDiff = latestEntry.wins - previousEntry.wins
    const lossDiff = latestEntry.losses - previousEntry.losses
    winLossChange = `(${winDiff > 0 ? '+' : ''}${winDiff}W ${lossDiff > 0 ? '+' : ''}${lossDiff}L)`
  }

  embed.addFields(
    {
      name: 'Current Rank',
      value: `**${getRankDisplay(rank.current_league, rank.current_division)}**`,
      inline: true,
    },
    {
      name: 'Current Record',
      value: `**${latestEntry.wins}W - ${latestEntry.losses}L** ${winLossChange}`,
      inline: true,
    },
    {
      name: 'Win Rate',
      value: `**${((latestEntry.wins / (latestEntry.wins + latestEntry.losses)) * 100).toFixed(1)}%**`,
      inline: true,
    },
  )

  let trendText = 'Recent updates:\n'

  for (let i = Math.max(0, recentHistory.length - 5); i < recentHistory.length; i++) {
    const entry = recentHistory[i]
    const date = new Date(entry.date * 1000).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })
    trendText += `**${date}:** ${entry.wins}W-${entry.losses}L\n`
  }

  embed.addFields({
    name: 'Recent Trend',
    value: trendText,
    inline: false,
  })

  return embed
}

function createBar(score: number) {
  const filled = Math.round(score / 5)
  const empty = 20 - filled
  return '█'.repeat(filled) + '░'.repeat(empty)
}

export function createPlayingStyleEmbed(profile: ProfileResponse): EmbedBuilder {
  const allStats = profile.lifetime_stats.All

  const analysis = {
    attack: 0,
    playmaking: 0,
    finishing: 0,
    defense: 0,
    passing: 0,
    impact: 0,
    average: 0,
    grade: 'D',
  }

  if (allStats.matches_played > 0) {
    const goalsPerMatch = allStats.goals / allStats.matches_played
    const assistsPerMatch = allStats.assists / allStats.matches_played
    const savesPerMatch = allStats.saves / allStats.matches_played
    const passesPerMatch = allStats.passes / allStats.matches_played
    const tacklesPerMatch = allStats.tackles / allStats.matches_played
    const interceptsPerMatch = allStats.intercepted_passes / allStats.matches_played
    const mvpRate = (allStats.mvps / allStats.matches_played) * 100
    const winRate = (allStats.wins / allStats.matches_played) * 100

    analysis.attack = Math.min(100, Math.round((goalsPerMatch * 50) + (allStats.shot_ratio * 30) + 20))
    analysis.playmaking = Math.min(100, Math.round((assistsPerMatch * 40) + (passesPerMatch * 5) + 15))
    analysis.finishing = Math.min(100, Math.round(allStats.shot_ratio * 100))
    analysis.defense = Math.min(100, Math.round((savesPerMatch * 20) + (tacklesPerMatch * 10) + (interceptsPerMatch * 5)))
    analysis.passing = Math.min(100, Math.round((passesPerMatch * 5) + (assistsPerMatch * 15) + 10))
    analysis.impact = Math.min(100, Math.round((mvpRate * 2) + (winRate * 0.5) + 10))

    analysis.average = (analysis.attack + analysis.playmaking + analysis.finishing + analysis.defense + analysis.passing + analysis.impact) / 6

    if (analysis.average >= 90) analysis.grade = 'S+'
    else if (analysis.average >= 85) analysis.grade = 'S'
    else if (analysis.average >= 80) analysis.grade = 'A+'
    else if (analysis.average >= 75) analysis.grade = 'A'
    else if (analysis.average >= 70) analysis.grade = 'B+'
    else if (analysis.average >= 65) analysis.grade = 'B'
    else if (analysis.average >= 60) analysis.grade = 'C+'
    else if (analysis.average >= 55) analysis.grade = 'C'
    else if (analysis.average >= 45) analysis.grade = 'D+'
  }

  const { player } = profile

  return new EmbedBuilder()
    .setAuthor({
      name: player.display_name,
      iconURL: `https://www.rematchtracker.com/profile_pics/${player.avatar_asset}.png`,
    })
    .setTitle('📊 Playing Style Analysis')
    .setColor('#4ECDC4')
    .addFields(
      {
        name: '⚔️ Attack',
        value: `${createBar(analysis.attack)} **${analysis.attack}/100**`,
        inline: false,
      },
      {
        name: '🎯 Playmaking',
        value: `${createBar(analysis.playmaking)} **${analysis.playmaking}/100**`,
        inline: false,
      },
      {
        name: '🏹 Finishing',
        value: `${createBar(analysis.finishing)} **${analysis.finishing}/100**`,
        inline: false,
      },
      {
        name: '🛡️ Defense',
        value: `${createBar(analysis.defense)} **${analysis.defense}/100**`,
        inline: false,
      },
      {
        name: '📤 Passing',
        value: `${createBar(analysis.passing)} **${analysis.passing}/100**`,
        inline: false,
      },
      {
        name: '⭐ Impact',
        value: `${createBar(analysis.impact)} **${analysis.impact}/100**`,
        inline: false,
      },
    )
    .addFields({
      name: '🏆 Overall Grade',
      value: `**${analysis.grade}** (${analysis.average.toFixed(0)}/100)`,
      inline: false,
    })
    .setTimestamp(new Date(player.last_updated_at))
}
