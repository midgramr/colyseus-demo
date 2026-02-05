import { MapSchema, Schema, type } from '@colyseus/schema';

export class Player extends Schema {
  @type('string') id: string;
  @type('string') name: string;
  @type('number') age: number;
  @type('boolean') connected: boolean = true;
}

export class MyRoomState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  @type('number') count: number = 0;
}
