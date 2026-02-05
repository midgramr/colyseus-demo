import { Client, Room } from '@colyseus/sdk';
import { cli, Options } from '@colyseus/loadtest';
import type { MyRoomState } from '../src/rooms/schema/MyRoomState'

const players = [
  {
    name: 'Kevin',
    age: 21,
  },
  {
    name: 'Job',
    age: 33,
  },
];

export async function main(options: Options) {
  const client = new Client(options.endpoint);
  const player = players[Math.floor(Math.random() * 2)];
  const room: Room = await client.joinOrCreate(options.roomName, player);

  console.log('joined successfully!');
  room.send('clientMessage', 'I sent a message!');

  room.onMessage('welcome', (payload: any) => {
    console.log(`Received message: ${payload}`);
  });

  room.onMessage('joinMessage', (payload: any) => {
    console.log(`Received broadcast: ${payload}`);
  })

  room.onStateChange((state: MyRoomState) => {
    console.log('State changed!');
    console.log('Players: ', state.players);
  });

  room.onLeave((_code: number) => {
    console.log('left');
  });
}

cli(main);
