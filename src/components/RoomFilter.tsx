import { Home } from 'lucide-react';

interface Props {
    rooms: { id: string; name: string }[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
}

export function RoomFilter({ rooms, selectedId, onSelect }: Props) {
    return (
        <div className="mb-8 overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex gap-2">
                <button
                    onClick={() => onSelect(null)}
                    className={`
                    px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap
                    ${!selectedId 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' 
                        : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}
                    `}
                >
                    All Rooms
                </button>
                {rooms.map(room => (
                    <button
                        key={room.id}
                        onClick={() => onSelect(room.id)}
                        className={`
                        px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2
                        ${selectedId === room.id 
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' 
                            : 'bg-white/30 hover:bg-white/50 text-slate-700 border border-white/30 backdrop-blur-md transition-all font-semibold'}
                        `}
                    >
                        <Home className="w-3.5 h-3.5" />
                        {room.name}
                    </button>
                ))}
            </div>
        </div>
    );
}
