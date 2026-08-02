import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Panel,
} from 'reactflow';
import type {
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Pen, MousePointer2, Type, Square, Circle } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { ServiceNode } from './components/nodes/ServiceNode';
import { DatabaseNode } from './components/nodes/DatabaseNode';

const nodeTypes = {
  service: ServiceNode,
  database: DatabaseNode,
};

const initialNodes: Node[] = [
  { id: '1', type: 'service', data: { label: 'Auth Service' }, position: { x: 100, y: 100 } },
  { id: '2', type: 'database', data: { label: 'Users DB' }, position: { x: 100, y: 300 } },
];

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#6366f1' } }
];

export default function BoardCanvas() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const [activeTool, setActiveTool] = useState('select');
  const [cursors, setCursors] = useState<Record<string, { x: number, y: number, username: string }>>({});
  
  const socketRef = useRef<Socket | null>(null);
  const boardId = 'test-board-1'; // Hardcoded for now
  const username = `User_${Math.floor(Math.random() * 1000)}`;

  useEffect(() => {
    // Connect to the NestJS Backend Socket Gateway
    socketRef.current = io('http://localhost:3000');

    socketRef.current.on('connect', () => {
      socketRef.current?.emit('joinBoard', { boardId, username });
    });

    socketRef.current.on('activeCursors', (activeCursors: [string, any][]) => {
      const cursorMap: Record<string, any> = {};
      activeCursors.forEach(([id, data]) => {
        if (id !== socketRef.current?.id) cursorMap[id] = data;
      });
      setCursors(cursorMap);
    });

    socketRef.current.on('cursorUpdate', (data) => {
      if (data.clientId === socketRef.current?.id) return;
      setCursors((prev) => ({
        ...prev,
        [data.clientId]: { x: data.x, y: data.y, username: data.username },
      }));
    });

    socketRef.current.on('userLeft', (data) => {
      setCursors((prev) => {
        const newCursors = { ...prev };
        delete newCursors[data.clientId];
        return newCursors;
      });
    });

    socketRef.current.on('nodeUpdate', (updatedNodes) => {
      setNodes(updatedNodes);
    });

    socketRef.current.on('edgeUpdate', (updatedEdges) => {
      setEdges(updatedEdges);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      const newNodes = applyNodeChanges(changes, nodes);
      setNodes(newNodes);
      socketRef.current?.emit('nodeUpdate', { boardId, nodes: newNodes });
    },
    [nodes]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const newEdges = applyEdgeChanges(changes, edges);
      setEdges(newEdges);
      socketRef.current?.emit('edgeUpdate', { boardId, edges: newEdges });
    },
    [edges]
  );

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdges = addEdge({ ...params, animated: true, style: { stroke: '#6366f1' } }, edges);
      setEdges(newEdges);
      socketRef.current?.emit('edgeUpdate', { boardId, edges: newEdges });
    },
    [edges]
  );

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!socketRef.current) return;
    // Debounce or throttle this in a real production app to avoid flooding the websocket!
    socketRef.current.emit('cursorMove', {
      boardId,
      username,
      x: e.clientX,
      y: e.clientY,
    });
  };

  return (
    <div className="w-full h-screen bg-neutral-950 flex flex-col font-sans relative overflow-hidden" onPointerMove={handlePointerMove}>
      {/* Top Navbar */}
      <header className="h-14 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between px-6 z-10">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-lg">IB</span>
          </div>
          <h1 className="text-neutral-200 font-bold text-lg tracking-wide">IntelliBoard<span className="text-indigo-400">AI</span></h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex -space-x-2 mr-4">
            {Object.values(cursors).slice(0, 3).map((c, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-neutral-700 border-2 border-neutral-900 flex items-center justify-center text-xs text-white uppercase" title={c.username}>
                {c.username.substring(0, 2)}
              </div>
            ))}
          </div>
          <button className="px-4 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors shadow-lg shadow-indigo-900/20">
            Generate with AI
          </button>
          <div className="w-8 h-8 rounded-full bg-neutral-700 border-2 border-indigo-500 flex items-center justify-center text-xs text-white">
            ME
          </div>
        </div>
      </header>

      {/* Main Canvas Area */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          className="bg-neutral-950"
        >
          <Background color="#333" gap={16} size={1} />
          <Controls className="bg-neutral-800 border-neutral-700 fill-neutral-300" />
          
          {/* Floating Toolbar */}
          <Panel position="bottom-center" className="mb-6">
            <div className="bg-neutral-900/90 backdrop-blur-md border border-neutral-800 rounded-xl p-2 flex items-center space-x-2 shadow-2xl">
              <ToolButton icon={<MousePointer2 size={20} />} active={activeTool === 'select'} onClick={() => setActiveTool('select')} tooltip="Select" />
              <ToolButton icon={<Pen size={20} />} active={activeTool === 'draw'} onClick={() => setActiveTool('draw')} tooltip="Draw" />
              <ToolButton icon={<Type size={20} />} active={activeTool === 'text'} onClick={() => setActiveTool('text')} tooltip="Text" />
              <div className="w-px h-6 bg-neutral-700 mx-1" />
              <ToolButton icon={<Square size={20} />} active={activeTool === 'rect'} onClick={() => setActiveTool('rect')} tooltip="Rectangle" />
              <ToolButton icon={<Circle size={20} />} active={activeTool === 'circle'} onClick={() => setActiveTool('circle')} tooltip="Circle" />
            </div>
          </Panel>
        </ReactFlow>

        {/* Live Multiplayer Cursors */}
        {Object.entries(cursors).map(([id, cursor]) => (
          <div
            key={id}
            className="absolute pointer-events-none z-50 transition-transform duration-75"
            style={{ transform: `translate(${cursor.x}px, ${cursor.y - 56}px)` }} // Offset for header height
          >
            <svg width="24" height="36" viewBox="0 0 24 36" fill="none" stroke="white" strokeWidth="2" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-md">
              <path d="M5.65376 2.15376C5.40182 1.48202 4.46467 1.46555 4.18731 2.1281L0.187313 11.6837C-0.0811802 12.325 0.395155 13 1.08779 13H4V18.1756C4 18.7279 4.44772 19.1756 5 19.1756C5.55228 19.1756 6 18.7279 6 18.1756V13H8.38466C9.07221 13 9.5522 12.3338 9.29415 11.6886L5.65376 2.15376Z" fill="#6366f1"/>
            </svg>
            <div className="ml-4 -mt-2 bg-indigo-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg whitespace-nowrap">
              {cursor.username}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolButton({ icon, active, onClick, tooltip }: { icon: React.ReactNode, active: boolean, onClick: () => void, tooltip: string }) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      className={`p-2.5 rounded-lg transition-all duration-200 flex items-center justify-center ${
        active 
          ? 'bg-indigo-600 text-white shadow-md' 
          : 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100'
      }`}
    >
      {icon}
    </button>
  );
}
