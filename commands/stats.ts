import type { BotCommand, Platform } from '../interfaces'
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js'
import { fetchProfile } from '../api'
import { createLeaderboardEmbed, createPlayerInfoEmbed, createPlayingStyleEmbed, createRankProgressEmbed, createRecentMatchesEmbed } from '../embeds'

export default <BotCommand>{
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Fetches player stats')
    .addStringOption(option =>
      option.setName('platform')
        .setDescription('The platform of the player')
        .setRequired(true)
        .addChoices(
          { name: 'Steam', value: 'steam' },
          { name: 'Xbox', value: 'xbox' },
          { name: 'PlayStation', value: 'psn' },
        ),
    )
    .addStringOption(option =>
      option.setName('platform_id')
        .setDescription('The platform ID of the player')
        .setRequired(true),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages),
  async execute(interaction) {
    const platform = interaction.options.getString('platform', true) as Platform
    const platformId = interaction.options.getString('platform_id', true)

    await interaction.deferReply()

    try {
      const profile = await fetchProfile(platform, platformId)

      if (!profile) return interaction.editReply({ content: 'Profile not found.' })

      const leaderboard = new ButtonBuilder()
        .setCustomId('leaderboard')
        .setLabel('Leaderboard Positions')
        .setStyle(ButtonStyle.Primary)

      const matches = new ButtonBuilder()
        .setCustomId('matches')
        .setLabel('Recent Matches')
        .setStyle(ButtonStyle.Primary)

      const progress = new ButtonBuilder()
        .setCustomId('progress')
        .setLabel('Ranked Progress')
        .setStyle(ButtonStyle.Primary)

      const style = new ButtonBuilder()
        .setCustomId('style')
        .setLabel('Playing Style')
        .setStyle(ButtonStyle.Primary)

      const row = new ActionRowBuilder().addComponents(leaderboard, matches, progress, style)

      const statsEmbed = createPlayerInfoEmbed(profile)

      const reply = await interaction.editReply({ embeds: [statsEmbed], components: [row.toJSON()] })
      const collector = reply.createMessageComponentCollector({ componentType: ComponentType.Button, time: 3_600_000 })

      collector.on('collect', async (i) => {
        const id = i.customId
        if (id === 'leaderboard') {
          const leaderboardEmbed = createLeaderboardEmbed(profile)
          await i.reply({ embeds: [leaderboardEmbed] })
        }
        else if (id === 'matches') {
          const matchesEmbed = createRecentMatchesEmbed(profile)
          await i.reply({ embeds: [matchesEmbed] })
        }
        else if (id === 'progress') {
          const progressEmbed = createRankProgressEmbed(profile)
          await i.reply({ embeds: [progressEmbed] })
        }
        else if (id === 'style') {
          const styleEmbed = createPlayingStyleEmbed(profile)
          await i.reply({ embeds: [styleEmbed] })
        }
      })
    }
    catch (error) {
      console.error('Error fetching profile:', error)
      interaction.editReply({ content: 'An error occurred while fetching the profile.' })
    }
  },
}
