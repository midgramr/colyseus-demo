import { useEffect, useRef, useState } from 'react'
import { Callbacks, Client, Room } from '@colyseus/sdk'
import type server from '../../server/src/app.config.ts'
import './App.css'

const client = new Client<typeof server>('http://localhost:2567');
const playerInfo = {
  name: 'Kevin',
  age: 21,
};

interface Player {
  id: string,
  name: string,
  age: number,
  connected: boolean,
}

function App() {
  // Stable reference to the room object
  // This is necessary because the callbacks need to persist between renders
  const roomRef = useRef<Room>(null);

  const [connecting, setConnecting] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [players, setPlayers] = useState<Player[]>([]);
  const [count, setCount] = useState(0);

  // Calling this effect very quickly in succession leads to state synchronization issues
  // namely when using React.StrictMode
  // This is probably because the `onRemove` callback isn't getting handled correctly
  // during a re-render
  useEffect(() => {
    const promise = client.joinOrCreate('my_room', playerInfo);
    promise
      .then(room => {
        roomRef.current = room;

        const callbacks = Callbacks.get(room);

        callbacks.onAdd('players', (player, sessionId) => {
          console.log('New player added: ', sessionId, player);
          const clientPlayer: Player = {
            id: '',
            name: '',
            age: 0,
            connected: false,
          };
          callbacks.bindTo(player, clientPlayer);
          setPlayers(p => [...p, clientPlayer]);
        });

        callbacks.onRemove('players', (player, sessionId) => {
          console.log('Player removed: ', sessionId, player);
          setPlayers(p => p.filter(p => p.id !== player.id));
        });

        callbacks.listen('count', count => setCount(count));
      })
      .catch(err => setError(err))
      .finally(() => setConnecting(false));

    // Automatically leave the room when component unmounts
    // NOTE: I don't think this gets called when hot-reloading a component
    // during development, which results in duplicate players getting added;
    // It's fixed by simply reloading the page
    return () => {
      promise
        .then(room => room.leave())
        .catch(err => alert(err));
      roomRef.current = null;
    };
  }, []);

  function handleClick() {
    const room = roomRef.current;
    if (room !== null) {
      room.send('updateCount');
    } else {
      setError('Client not connected!');
    }
  }

  const connectedPlayers = players.filter(p => p.connected);

  return (
    <>
      {connecting ? (
        <div>Connecting...</div>
      ) : (
        <div>
          {error && <span style={{ color: 'red' }}>Error: {error}</span>}
          Hello world! Count is {count}
          <ul>
            {connectedPlayers.map(p => <li key={p.id}>{p.id}: {p.name}</li>)}
          </ul>
          <button onClick={handleClick}>Click me!</button>
        </div>
      )}
    </>
  )
}

export default App
