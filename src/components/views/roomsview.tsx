import type { Room } from '../../types';
import { GearIcon, ChevronLeftIcon, PowerIcon } from '../icons';
import './roomsview.css';

interface RoomsViewProps {
  rooms: Room[];
  onRoomSelect: (roomId: string) => void;
  onRoomPowerToggle: (room: Room) => void;
  onBack: () => void;
  onSettingsClick: () => void;
}

export function RoomsView({ rooms, onRoomSelect, onRoomPowerToggle, onBack, onSettingsClick }: RoomsViewProps) {
  const list = rooms.filter((r) => r.id !== 'living-room');
  const activeCount = rooms.filter((r) => r.power).length;

  return (
    <div className="rooms-view">
      <header className="rooms-view__header">
        <button className="icon-btn icon-btn--bordered" onClick={onBack} aria-label="返回">
          <ChevronLeftIcon />
        </button>
        <div className="rooms-view__title">
          <h1>房间</h1>
          <span className="label">{activeCount} / {rooms.length} 运行中</span>
        </div>
        <button className="icon-btn" onClick={onSettingsClick} aria-label="设置">
          <GearIcon />
        </button>
      </header>

      <ul className="rooms-view__list">
        {list.map((room, i) => (
          <li
            key={room.id}
            className={`rooms-view__row ${room.power ? '' : 'rooms-view__row--off'}`}
            style={{ animationDelay: `${i * 60}ms` }}
            onClick={() => onRoomSelect(room.id)}
          >
            <div className="rooms-view__info">
              <div className="rooms-view__name-row">
                <span className="rooms-view__name">{room.name}</span>
                {!room.power && <span className="rooms-view__off-badge">已关闭</span>}
              </div>
              <span className="rooms-view__sub">
                室内 {room.indoorTemp}° · 湿度 {room.humidity}%
              </span>
            </div>
            {room.power && (
              <span className="rooms-view__temp num">
                {room.acTemp}
                <small>°</small>
              </span>
            )}
            <button
              className={`rooms-view__switch ${room.power ? 'rooms-view__switch--on' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onRoomPowerToggle(room);
              }}
              aria-label={room.power ? `关闭${room.name}` : `开启${room.name}`}
            >
              <PowerIcon size={15} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
