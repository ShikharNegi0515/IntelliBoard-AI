import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Database, ShieldCheck } from 'lucide-react';

export const DatabaseNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`relative min-w-[180px] rounded-xl border bg-neutral-900/90 backdrop-blur-md p-4 shadow-2xl transition-all duration-300 ${
        selected ? 'border-amber-500 shadow-amber-500/20 ring-1 ring-amber-500' : 'border-neutral-700/50 hover:border-neutral-500'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-amber-500 border-2 border-neutral-900" />
      
      <div className="flex items-center space-x-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
          <Database size={18} />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-neutral-200 leading-tight">
            {data.label || 'PostgreSQL'}
          </h3>
          <p className="text-xs text-neutral-500 font-medium">Primary DB</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-neutral-800 pt-2">
        <div className="flex items-center space-x-1 text-xs text-neutral-400">
          <ShieldCheck size={12} className="text-amber-500" />
          <span>Encrypted</span>
        </div>
        <span className="text-[10px] text-neutral-500 bg-neutral-800 px-2 py-0.5 rounded-full">
          250GB
        </span>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-amber-500 border-2 border-neutral-900" />
    </div>
  );
});

DatabaseNode.displayName = 'DatabaseNode';
