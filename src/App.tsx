/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RideHornDashboard } from './components/RideHornDashboard';

export default function App() {
  return (
    <div className="w-full h-dvh max-h-dvh overflow-hidden bg-slate-950 flex flex-col items-center justify-center">
      {/* Mobile-Dimensioned Kid-Friendly RideHorn Phone Frame */}
      <div className="w-full max-w-md h-full sm:h-[95dvh] sm:rounded-3xl sm:border-2 sm:border-purple-500/30 sm:shadow-[0_0_50px_rgba(124,58,237,0.25)] overflow-hidden flex flex-col bg-slate-950">
        <RideHornDashboard />
      </div>
    </div>
  );
}
