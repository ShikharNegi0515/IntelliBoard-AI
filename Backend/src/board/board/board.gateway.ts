import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class BoardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userCursors: Map<string, { x: number; y: number; username: string }> = new Map();

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    this.userCursors.delete(client.id);
    // Broadcast to all that a user disconnected
    this.server.emit('userLeft', { clientId: client.id });
  }

  @SubscribeMessage('joinBoard')
  handleJoinBoard(
    @MessageBody() data: { boardId: string; username: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(data.boardId);
    console.log(`${data.username} (${client.id}) joined board: ${data.boardId}`);
    
    // Send current active cursors to the new user
    client.emit('activeCursors', Array.from(this.userCursors.entries()));
  }

  @SubscribeMessage('cursorMove')
  handleCursorMove(
    @MessageBody() data: { boardId: string; x: number; y: number; username: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.userCursors.set(client.id, { x: data.x, y: data.y, username: data.username });
    
    // Broadcast cursor position to everyone else in the same board
    client.to(data.boardId).emit('cursorUpdate', {
      clientId: client.id,
      username: data.username,
      x: data.x,
      y: data.y,
    });
  }

  @SubscribeMessage('nodeUpdate')
  handleNodeUpdate(
    @MessageBody() data: { boardId: string; nodes: any[] },
    @ConnectedSocket() client: Socket,
  ) {
    // Broadcast updated nodes to other users in the board
    client.to(data.boardId).emit('nodeUpdate', data.nodes);
  }

  @SubscribeMessage('edgeUpdate')
  handleEdgeUpdate(
    @MessageBody() data: { boardId: string; edges: any[] },
    @ConnectedSocket() client: Socket,
  ) {
    // Broadcast updated edges to other users in the board
    client.to(data.boardId).emit('edgeUpdate', data.edges);
  }
}
