import type { BotCommand } from '../interfaces'
import { join } from 'node:path'
import { MessageFlags, PermissionFlagsBits, SlashCommandBuilder } from 'discord.js'

export default <BotCommand>{
  data: new SlashCommandBuilder()
    .setName('reload')
    .setDescription('Reloads a command.')
    .addStringOption(option =>
      option.setName('command')
        .setDescription('The command to reload.')
        .setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    const commandName = interaction.options.getString('command', true).toLowerCase()
    const command = interaction.client.commands.get(commandName)

    if (!command) return interaction.reply({ content: `No command matching \`${commandName}\` was found.`, flags: MessageFlags.Ephemeral })

    console.log(`Reloading command: ${command.data.name}`)

    const cacheKey = Object.keys(require.cache).find(key => key.includes(`commands/${command.data.name}.ts`))
    if (cacheKey) delete require.cache[cacheKey]

    try {
      const filePath = join(__dirname, `${command.data.name}.ts`)
      const newCommand = (await import(filePath)).default as BotCommand
      interaction.client.commands.set(newCommand.data.name, newCommand)
      await interaction.reply({ content: `Command \`${newCommand.data.name}\` reloaded successfully!`, flags: MessageFlags.Ephemeral })
    }
    catch (error) {
      console.error(error)
      await interaction.reply({ content: `There was an error while reloading a command \`${command.data.name}\``, flags: MessageFlags.Ephemeral })
    }
  },
}
