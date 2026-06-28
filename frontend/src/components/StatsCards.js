import React from 'react';

const StatsCards = ({ stats, loading }) => {
  const cards = [
    { label: 'Total Tasks', value: stats?.total ?? 0, icon: '📋', cls: 'total' },
    { label: 'Pending', value: stats?.pending ?? 0, icon: '⏳', cls: 'pending' },
    { label: 'In Progress', value: stats?.inProgress ?? 0, icon: '🔄', cls: 'inprogress' },
    { label: 'Completed', value: stats?.completed ?? 0, icon: '✅', cls: 'completed' },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <div className={`stat-icon ${card.cls}`}>{card.icon}</div>
          <div className="stat-info">
            <p>{card.label}</p>
            <h2>{loading ? '—' : card.value}</h2>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
