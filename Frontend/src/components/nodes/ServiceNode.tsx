import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Server, Activity } from 'lucide-react';

export const ServiceNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`relative min-w-[180px] rounded-xl border bg-neutral-900/80 backdrop-blur-md p-4 shadow-2xl transition-all duration-300 ${
        selected ? 'border-indigo-500 shadow-indigo-500/20 ring-1 ring-indigo-500' : 'border-neutral-700/50 hover:border-neutral-500'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-indigo-500 border-2 border-neutral-900" />
      
      <div className="flex items-center space-x-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
          <Server size={18} />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-neutral-200 leading-tight">
            {data.label || 'Microservice'}
          </h3>
          <p className="text-xs text-neutral-500 font-medium">Node.js / Express</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-neutral-800 pt-2">
        <div className="flex items-center space-x-1 text-xs text-emerald-400">
          <Activity size={12} />
          <span>Healthy</span>
        </div>
        <span className="text-[10px] text-neutral-500 bg-neutral-800 px-2 py-0.5 rounded-full">
          v1.2.0
        </span>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-indigo-500 border-2 border-neutral-900" />
    </div>
  );
});

ServiceNode.displayName = 'ServiceNode';
