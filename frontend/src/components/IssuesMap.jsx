import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { SLACountdown } from './SLACountdown';
import { MapPin, ThumbsUp, AlertCircle, Wrench, CheckCircle } from 'lucide-react';

const createCategoryIcon = (category, status, isEscalated) => {
  let bgColor = '#3b82f6'; // Blue for Reported
  let emoji = '📍';

  if (isEscalated || status === 'ESCALATED') {
    bgColor = '#ef4444'; // Red
    emoji = '🚨';
  } else if (status === 'RESOLVED' || status === 'VERIFIED') {
    bgColor = '#10b981'; // Green
    emoji = '✅';
  } else if (status === 'IN_PROGRESS') {
    bgColor = '#f59e0b'; // Amber
    emoji = '⚡';
  } else if (status === 'ASSIGNED') {
    bgColor = '#8b5cf6'; // Purple
    emoji = '👷';
  }

  if (category === 'Pothole') emoji = '🕳️';
  else if (category === 'Streetlight') emoji = '💡';
  else if (category === 'Garbage') emoji = '🗑️';
  else if (category === 'Water Leakage') emoji = '💧';
  else if (category === 'Drain Blockage') emoji = '🌊';
  else if (category === 'Traffic Signal') emoji = '🚦';

  return L.divIcon({
    className: 'custom-civic-marker',
    html: `
      <div style="
        background: ${bgColor};
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        border: 2px solid white;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      ">
        ${emoji}
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20]
  });
};

export const IssuesMap = ({ issues = [], height = '500px', center = [12.9750, 77.6400], zoom = 14 }) => {
  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-md relative z-0">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {issues.map((issue) => {
          if (!issue.location?.coordinates || issue.location.coordinates.length < 2) return null;
          const [lng, lat] = issue.location.coordinates;
          const icon = createCategoryIcon(issue.category, issue.status, issue.isEscalated);

          return (
            <Marker key={issue._id} position={[lat, lng]} icon={icon}>
              <Popup className="custom-popup" maxWidth={300}>
                <div className="p-1 space-y-2">
                  <div className="h-28 w-full rounded-lg overflow-hidden relative">
                    <img
                      src={issue.images?.before?.[0] || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=400&q=80'}
                      alt={issue.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 left-1">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-900/80 text-white backdrop-blur">
                        {issue.category}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-1">
                      {issue.title}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                      {issue.description}
                    </p>
                  </div>

                  <div className="pt-1 border-t border-slate-100 flex items-center justify-between">
                    <SLACountdown slaExpiresAt={issue.slaExpiresAt} status={issue.status} size="small" />
                    <span className="text-[11px] font-medium text-slate-500">
                      👍 {issue.upvoteCount || 0}
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
