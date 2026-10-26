/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RideHornDashboard } from './components/RideHornDashboard';

export default function App() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-slate-100 flex flex-col items-center justify-center">
      {/* Mobile-Dimensioned Phone Frame matching Unihorn template */}
      <div className="w-full max-w-md h-full sm:h-[96dvh] sm:rounded-3xl sm:border border-slate-200/90 sm:shadow-xl overflow-hidden flex flex-col bg-white">
        <RideHornDashboard />
      </div>
    </div>
  );
}
