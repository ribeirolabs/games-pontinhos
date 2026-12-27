import { useEffect, useState } from 'react'
import { otherPlayer, type PlayerIndex } from './game/engine.ts'
import { loadPlayers, savePlayers } from './game/storage.ts'
import { HAS_ONLINE, roomInAddress } from './online/link.ts'
import { LocalGameScreen } from './screens/LocalGameScreen.tsx'
import { OnlineScreen } from './screens/OnlineScreen.tsx'
import { PlayersScreen } from './screens/PlayersScreen.tsx'
import { PodiumScreen } from './screens/PodiumScreen.tsx'
import { StartScreen } from './screens/StartScreen.tsx'
import { playSound } from './sound.ts'

type Screen =
  | { name: 'start' }
  | { name: 'players' }
  | { name: 'online' }
  | { name: 'game'; starter: PlayerIndex }
  | { name: 'podium'; starter: PlayerIndex; scores: readonly [number, number] }

export function App() {
  const [screen, setScreen] = useState<Screen>(() => ({ name: HAS_ONLINE && roomInAddress() ? 'online' : 'start' }))
  const [players, setPlayers] = useState(loadPlayers)

  useEffect(() => savePlayers(players), [players])

  switch (screen.name) {
    case 'start':
      return (
        <StartScreen
          onStart={() => setScreen({ name: 'players' })}
          onOnline={HAS_ONLINE ? () => setScreen({ name: 'online' }) : undefined}
        />
      )
    case 'online':
      return <OnlineScreen onExit={() => setScreen({ name: 'start' })} />
    case 'players':
      return (
        <PlayersScreen
          players={players}
          onChange={setPlayers}
          onBack={() => setScreen({ name: 'start' })}
          onPlay={() => setScreen({ name: 'game', starter: 0 })}
        />
      )
    case 'game':
      return (
        <LocalGameScreen
          players={players}
          starter={screen.starter}
          onExit={() => setScreen({ name: 'start' })}
          onFinish={(scores) => {
            playSound('end')
            setScreen({ name: 'podium', starter: screen.starter, scores })
          }}
        />
      )
    case 'podium':
      return (
        <PodiumScreen
          players={players}
          scores={screen.scores}
          leaveLabel="Trocar jogadores"
          onLeave={() => setScreen({ name: 'players' })}
          onPlayAgain={() => setScreen({ name: 'game', starter: otherPlayer(screen.starter) })}
        />
      )
  }
}
