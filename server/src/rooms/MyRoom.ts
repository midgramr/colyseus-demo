import { Room, Client, CloseCode } from "colyseus";
import { MyRoomState, Player } from "./schema/MyRoomState.js";

export class MyRoom extends Room {
  maxClients = 4;
  state = new MyRoomState();

  messages = {
    'updateCount': (client: Client) => {
      console.log('Received increment request from client', client.sessionId);
      this.state.count++;
    },

    '*': (client: Client, message: any) => {
      console.log(client.sessionId, 'sent some other type of message:', message);
    }
  }

  onCreate(options: any) {
    setInterval(() => {
      const players: string[] = [];
      this.state.players
        .forEach((_, sessionId) => players.push(sessionId));
      console.log(players);
    }, 5000);
  }

  onJoin(client: Client, options: any) {
    let player = new Player();
    player.id = client.sessionId;
    player.name = options.name;
    player.age = options.age;
    this.state.players.set(client.sessionId, player);

    console.log(client.sessionId, "joined!");
  }

  onDispose() {
    console.log("room", this.roomId, "disposing...");
    this.state.players.clear();
  }

  async onDrop(client: Client, _code: number) {
    this.state.players.get(client.sessionId).connected = false;
    await this.allowReconnection(client, 2);
  }

  onReconnect(client: Client) {
    this.state.players.get(client.sessionId).connected = true;
  }

  onLeave(client: Client, code: CloseCode) {
    this.state.players.delete(client.sessionId);
    console.log(client.sessionId, "left!", code);
  }
}
