import React from 'react';

export const Skeleton = ({ type = 'product' }) => {
  if (type === 'product') {
    return (
      <div className="rounded-4xl border border-brand-clay-dark p-6 bg-brand-clay-bg/30 animate-pulse space-y-6">
        <div className="w-full aspect-square bg-brand-clay-dark/50 rounded-3xl" />
        <div className="space-y-3">
          <div className="h-6 w-3/4 bg-brand-clay-dark/50 rounded-lg" />
          <div className="h-4 w-1/2 bg-brand-clay-dark/50 rounded-lg" />
        </div>
        <div className="flex justify-between items-center">
          <div className="h-8 w-1/3 bg-brand-clay-dark/50 rounded-lg" />
          <div className="h-10 w-1/4 bg-brand-clay-dark/50 rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-8 bg-brand-clay-dark/50 rounded-lg animate-pulse" />
  );
};

export default Skeleton;
