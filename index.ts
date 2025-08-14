import type { BotCommand } from './interfaces'
import { join } from 'node:path'
import { Glob } from 'bun'
import { Client, Collection, Events, GatewayIntentBits, MessageFlags, REST, Routes } from 'discord.js'

declare module 'discord.js' {
  export interface Client {
    commands: Collection<string, BotCommand>
    cooldowns: Collection<string, Collection<string, number>>
  }
}

const { BOT_TOKEN, APP_ID } = Bun.env

if (!BOT_TOKEN) throw new Error('A Bot Token must be set to make it work!')

if (!APP_ID) throw new Error('A Bot Client ID must be set to make it work!')

const client = new Client({ intents: [GatewayIntentBits.Guilds] })
client.cooldowns = new Collection()
client.commands = new Collection()

const glob = new Glob('commands/*.ts')

for await (const file of glob.scan('.')) {
  const filePath = join(__dirname, file)
  const command = (await import(filePath)).default as BotCommand
  if ('data' in command && 'execute' in command) client.commands.set(command.data.name, command)
  else console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`)
}

const rest = new REST({ version: '10' }).setToken(BOT_TOKEN)

try {
  console.log(`Started refreshing ${client.commands.size} application (/) commands.`)

  await rest.put(Routes.applicationCommands(APP_ID), { body: client.commands.map(({ data }) => data) })

  console.log(`Successfully reloaded ${client.commands.size} application (/) commands.`)
}
catch (error) {
  console.error(error)
}

client.on(Events.ClientReady, (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}!`)
})

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return

  const command = interaction.client.commands.get(interaction.commandName)

  if (!command) {
    console.error(`No command matching ${interaction.commandName} was found.`)
    return
  }

  const { cooldowns } = interaction.client

  if (!cooldowns.has(command.data.name)) cooldowns.set(command.data.name, new Collection())

  const now = Date.now()
  const timestamps = cooldowns.get(command.data.name)!
  const defaultCooldownDuration = 3
  const cooldownAmount = (command.cooldown ?? defaultCooldownDuration) * 1_000

  if (timestamps.has(interaction.user.id)) {
    const expirationTime = timestamps.get(interaction.user.id)! + cooldownAmount

    if (now < expirationTime) {
      const expiredTimestamp = Math.round(expirationTime / 1_000)
      return interaction.reply({ content: `Please wait, you are on a cooldown for \`${command.data.name}\`. You can use it again <t:${expiredTimestamp}:R>.`, flags: MessageFlags.Ephemeral })
    }
  }

  timestamps.set(interaction.user.id, now)
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount)

  try {
    await command.execute(interaction)
  }
  catch (error) {
    console.error(error)
    if (interaction.replied || interaction.deferred)
      await interaction.followUp({ content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral })
    else await interaction.reply({ content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral })
  }
})

client.login(BOT_TOKEN)
