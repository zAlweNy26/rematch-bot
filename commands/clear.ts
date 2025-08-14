import type { TextChannel } from 'discord.js'
import type { BotCommand } from '../interfaces'
import { EmbedBuilder, InteractionContextType, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js'

export default <BotCommand>{
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Clears an amount of messages from the channel.')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('The number of messages to delete.')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .setContexts(InteractionContextType.Guild),
  async execute(interaction) {
    const channel = interaction.channel
    let amount = interaction.options.getInteger('amount', true)

    if (!channel || !channel.isTextBased()) return interaction.reply({ content: 'This command can only be used in text channels.', flags: MessageFlags.Ephemeral })

    if (amount < 1 || amount > 100)
      return interaction.reply({ content: 'You can only delete between 1 and 100 messages.', flags: MessageFlags.Ephemeral })

    try {
      const messages = await channel.messages.fetch({ limit: amount })

      if (!messages || messages.size === 0)
        return interaction.reply({ content: 'No messages found to delete.', flags: MessageFlags.Ephemeral })

      if (amount > messages.size) amount = messages.size

      await interaction.deferReply({ flags: MessageFlags.Ephemeral })

      await (channel as TextChannel).bulkDelete(messages, true)

      const clearEmbed = new EmbedBuilder()
        .setColor('#00FF00')
        .setDescription(`✅ Successfully deleted \`${amount}\` message(s).`)
        .setTimestamp()

      await interaction.editReply({ embeds: [clearEmbed] })
    }
    catch (error) {
      console.error(error)
      return interaction.followUp({ content: 'An error occurred while trying to clear messages.', flags: MessageFlags.Ephemeral })
    }
  },
}
