/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Camera,
  Scissors,
  MapPin,
  Plus,
  Trash2,
  X,
  Check,
  Upload,
  Mountain,
  Zap,
  Flame,
  Flag,
} from 'lucide-react';
import { ActivityMetadata, GeotaggedPhoto, Milestone, SportType, MilestoneType } from '../types';

interface EditAdventureModalProps {
  isOpen: boolean;
  activity: ActivityMetadata;
  onClose: () => void;
  onSave: (updatedActivity: ActivityMetadata) => void;
}

export const EditAdventureModal: React.FC<EditAdventureModalProps> = ({
  isOpen,
  activity,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<'photos' | 'trim' | 'milestones' | 'details'>('photos');
  const [title, setTitle] = useState(activity.title);
  const [sport, setSport] = useState<SportType>(activity.sport);
  const [description, setDescription] = useState(activity.description || '');
  const [photos, setPhotos] = useState<GeotaggedPhoto[]>([...activity.photos]);
  const [milestones, setMilestones] = useState<Milestone[]>([...activity.milestones]);

  // Route Trimming (Free feature that Relive charges for!)
  const [trimStartPercent, setTrimStartPercent] = useState(0);
  const [trimEndPercent, setTrimEndPercent] = useState(100);

  // New photo input state
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoPosPercent, setNewPhotoPosPercent] = useState(50);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  // New milestone input state
  const [newMsTitle, setNewMsTitle] = useState('');
  const [newMsSubtitle, setNewMsSubtitle] = useState('');
  const [newMsType, setNewMsType] = useState<MilestoneType>('custom');
  const [newMsPosPercent, setNewMsPosPercent] = useState(50);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (uploadEv) => {
        if (uploadEv.target?.result) {
          setNewPhotoUrl(uploadEv.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPhoto = () => {
    if (!newPhotoUrl) return;
    const ptIdx = Math.floor((newPhotoPosPercent / 100) * (activity.points.length - 1));
    const targetPoint = activity.points[ptIdx];

    const newPhoto: GeotaggedPhoto = {
      id: 'photo-' + Date.now(),
      title: newPhotoTitle || 'Adventure Moment',
      caption: newPhotoCaption,
      imageUrl: newPhotoUrl,
      pointIndex: ptIdx,
      distanceKm: targetPoint ? Math.round((targetPoint.dist / 1000) * 10) / 10 : undefined,
      elevationM: targetPoint ? Math.round(targetPoint.ele) : undefined,
    };

    setPhotos([...photos, newPhoto]);
    setNewPhotoTitle('');
    setNewPhotoCaption('');
    setNewPhotoUrl('');
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos(photos.filter((p) => p.id !== id));
  };

  const handleAddMilestone = () => {
    if (!newMsTitle) return;
    const ptIdx = Math.floor((newMsPosPercent / 100) * (activity.points.length - 1));
    const targetPoint = activity.points[ptIdx];

    const newMs: Milestone = {
      id: 'ms-' + Date.now(),
      type: newMsType,
      title: newMsTitle,
      subtitle: newMsSubtitle || `${targetPoint ? Math.round(targetPoint.ele) : 0}m elevation`,
      pointIndex: ptIdx,
      value: `${targetPoint ? (targetPoint.dist / 1000).toFixed(1) : '0'} km`,
      icon: newMsType === 'summit' ? 'Mountain' : newMsType === 'max_speed' ? 'Zap' : 'Flag',
    };

    setMilestones([...milestones, newMs]);
    setNewMsTitle('');
    setNewMsSubtitle('');
  };

  const handleRemoveMilestone = (id: string) => {
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  const handleSaveAll = () => {
    // Apply trimming if modified
    let trimmedPoints = [...activity.points];
    if (trimStartPercent > 0 || trimEndPercent < 100) {
      const startIdx = Math.floor((trimStartPercent / 100) * (activity.points.length - 1));
      const endIdx = Math.ceil((trimEndPercent / 100) * (activity.points.length - 1));
      trimmedPoints = trimmedPoints.slice(startIdx, endIdx + 1);
    }

    onSave({
      ...activity,
      title,
      sport,
      description,
      photos,
      milestones,
      points: trimmedPoints,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-white shadow-2xl max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800 shrink-0">
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white tracking-tight">Edit Replay & Moments</h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Add photos, milestones, and trim route — 100% free with no subscription locks
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mt-4 pb-2 border-b border-slate-800 shrink-0">
          <button
            onClick={() => setActiveTab('photos')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'photos' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Photos ({photos.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('milestones')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'milestones' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Milestones ({milestones.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('trim')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'trim' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Scissors className="w-4 h-4" />
            <span>Free Route Trim</span>
          </button>
          <button
            onClick={() => setActiveTab('details')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'details' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Activity Info</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto py-4">
          {activeTab === 'photos' && (
            <div className="space-y-4">
              {/* Add New Photo Box */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
                  Upload & Pin Photo to Route
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Select Photo File</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="text-xs text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Photo Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Mountain Pass View"
                      value={newPhotoTitle}
                      onChange={(e) => setNewPhotoTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Placement along route:</span>
                    <span className="font-mono text-amber-300">{newPhotoPosPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={newPhotoPosPercent}
                    onChange={(e) => setNewPhotoPosPercent(parseInt(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                {newPhotoUrl && (
                  <div className="mb-3 flex items-center gap-3">
                    <img src={newPhotoUrl} alt="Preview" className="w-16 h-12 object-cover rounded border border-slate-700" />
                    <span className="text-xs text-emerald-400">Photo loaded ready to pin!</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAddPhoto}
                  disabled={!newPhotoUrl}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Pin Photo to 3D Replay</span>
                </button>
              </div>

              {/* Photo List */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-400">Pinned Route Photos:</div>
                {photos.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 bg-slate-950/40 rounded-xl">
                    No photos added yet. Upload your photos above to see them pop up during your 3D flight!
                  </div>
                ) : (
                  photos.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          className="w-12 h-10 object-cover rounded-lg border border-slate-700 shrink-0"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">{p.title}</div>
                          <div className="text-[10px] text-slate-400">
                            {p.distanceKm ? `At ${p.distanceKm} km` : 'Along route'}
                            {p.elevationM ? ` · ${p.elevationM}m` : ''}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemovePhoto(p.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'milestones' && (
            <div className="space-y-4">
              {/* Add Milestone Form */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
                  Add Milestone / POI Banner
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Type</label>
                    <select
                      value={newMsType}
                      onChange={(e) => setNewMsType(e.target.value as MilestoneType)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    >
                      <option value="summit">Summit / High Point</option>
                      <option value="max_speed">Sprint / Top Speed</option>
                      <option value="steep_climb">Steep Incline</option>
                      <option value="halfway">Halfway Mark</option>
                      <option value="custom">Custom Checkpoint</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Alpine Pass Ridge"
                      value={newMsTitle}
                      onChange={(e) => setNewMsTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Subtitle</label>
                    <input
                      type="text"
                      placeholder="e.g. 2,190m elevation"
                      value={newMsSubtitle}
                      onChange={(e) => setNewMsSubtitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Route progress placement:</span>
                    <span className="font-mono text-amber-300">{newMsPosPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={newMsPosPercent}
                    onChange={(e) => setNewMsPosPercent(parseInt(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddMilestone}
                  disabled={!newMsTitle}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Milestone</span>
                </button>
              </div>

              {/* Milestones List */}
              <div className="space-y-2">
                {milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="flex items-center justify-between p-2.5 bg-slate-950 border border-slate-800 rounded-xl"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                        {ms.type === 'summit' ? <Mountain className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{ms.title}</div>
                        <div className="text-[10px] text-slate-400">{ms.subtitle}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveMilestone(ms.id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'trim' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-2">
                  <Scissors className="w-4 h-4" />
                  <span>Free Route Trimming</span>
                </div>
                <p className="text-xs text-slate-400 mb-4">
                  Did your GPS track include driving home at the end, or waiting around at the start? Trim the unwanted parts for free!
                </p>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Trim Start:</span>
                      <span className="font-mono text-cyan-300">{trimStartPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={trimEndPercent - 5}
                      value={trimStartPercent}
                      onChange={(e) => setTrimStartPercent(parseInt(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Trim Finish:</span>
                      <span className="font-mono text-orange-300">{trimEndPercent}%</span>
                    </div>
                    <input
                      type="range"
                      min={trimStartPercent + 5}
                      max="100"
                      value={trimEndPercent}
                      onChange={(e) => setTrimEndPercent(parseInt(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Adventure Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Activity Sport</label>
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value as SportType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="cycling">Cycling / Road Bike</option>
                  <option value="mountain_biking">Mountain Biking</option>
                  <option value="running">Running / Trail Run</option>
                  <option value="hiking">Hiking / Backpacking</option>
                  <option value="skiing">Skiing / Snowboarding</option>
                  <option value="motorcycling">Motorcycling</option>
                  <option value="driving">Scenic Drive</option>
                  <option value="walking">Walking</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Description / Notes</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveAll}
            className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Check className="w-4 h-4" />
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
