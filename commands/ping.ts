import type { BotCommand } from '../interfaces'
import { EmbedBuilder, MessageFlags, SlashCommandBuilder } from 'discord.js'

function colorByNumber(num: number) {
  if (num < 100) return '#00DC00'
  else if (num < 400) return '#FFDC00'
  else if (num < 700) return '#FF6400'
  else if (num < 1000) return '#C80000'
  else return '#000000'
}

export default <BotCommand>{
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Checks the bot\'s latency.'),
  async execute(interaction) {
    await interaction.reply({ content: '***Pinging***', flags: MessageFlags.Ephemeral })
    for (let i = 0; i < 3; i++) {
      await Bun.sleep(500)
      await interaction.editReply({ content: `***Pinging${'.'.repeat(i + 1)}***` })
    }
    const ping = new EmbedBuilder()
      .setColor(colorByNumber(Math.round(interaction.client.ws.ping)))
      .setTitle('***Pong !***')
      .setDescription(`:ping_pong: \`${Math.round(interaction.client.ws.ping)} ms !\``)
    await interaction.editReply({ content: '', embeds: [ping] })
  },
}
