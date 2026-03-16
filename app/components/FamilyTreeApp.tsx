'use client';

import React, { useState } from 'react';
import { Users, Plus, GitBranch, List, Loader2, AlertTriangle, Moon, Sun } from 'lucide-react';
import type { Person } from '@/app/types';
import { useFamilyTree } from '@/app/hooks/useFamilyTree';
import { useTheme } from '@/app/hooks/useTheme';
import { getRootPeople } from '@/app/utils/treeHelpers';
import PersonCard from './PersonCard';
import GraphView from './graph/GraphView';
import AddPersonModal from './modals/AddPersonModal';
import EditPersonModal from './modals/EditPersonModal';

export default function FamilyTreeApp() {
  const {
    people,
    relationships,
    loading,
    loadError,
    addPerson,
    updatePerson,
    deletePerson,
    addRelationship,
    updateRelationship,
    deleteRelationship,
  } = useFamilyTree();

  const { theme, toggleTheme } = useTheme();
  const [viewMode, setViewMode] = useState<'list' | 'graph'>('graph');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);

  const roots = getRootPeople(people, relationships);

  return (
    <div className="relative h-screen overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-950">
      {/* Graph — full-screen background layer */}
      {viewMode === 'graph' && !loading && people.length > 0 && (
        <div className="absolute inset-0">
          <GraphView
            people={people}
            relationships={relationships}
            onEditPerson={setEditingPerson}
          />
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="animate-spin text-blue-600 dark:text-blue-400" size={40} />
        </div>
      )}

      {/* Load error state */}
      {!loading && loadError && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 max-w-md text-center">
            <AlertTriangle className="mx-auto text-amber-500 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Connection Error</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{loadError}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Floating header */}
      <div className="relative z-10 px-4 pt-4">
        <div className={`${viewMode === 'list' ? 'max-w-4xl' : ''} mx-auto`}>
          <div className={`rounded-xl shadow-lg p-4 flex items-center justify-between ${
            viewMode === 'graph'
              ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-md'
              : 'bg-white dark:bg-gray-900'
          }`}>
            <div className="flex items-center gap-3">
              <Users className="text-blue-600 dark:text-blue-400" size={28} />
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Family Tree</h1>
            </div>
            <div className="flex items-center gap-3">
              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('graph')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition ${
                    viewMode === 'graph'
                      ? 'bg-white dark:bg-gray-700 shadow text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <GitBranch size={16} /> Graph
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-700 shadow text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <List size={16} /> List
                </button>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition text-sm"
              >
                <Plus size={18} /> Add Person
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* List view / empty state — scrollable below header */}
      {!loading && (viewMode === 'list' || people.length === 0) && (
        <div className="relative z-10 px-4 pt-4 pb-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 80px)' }}>
          <div className="max-w-4xl mx-auto space-y-4">
            {people.length === 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                <Users className="mx-auto text-gray-400 dark:text-gray-500 mb-4" size={64} />
                <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">
                  Start Your Family Tree
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Click &quot;Add Person&quot; to begin documenting your family history
                </p>
              </div>
            ) : (
              roots.map(person => (
                <PersonCard
                  key={person.id}
                  person={person}
                  people={people}
                  relationships={relationships}
                  onEdit={setEditingPerson}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* Add person modal */}
      {showAddModal && (
        <AddPersonModal
          people={people}
          relationships={relationships}
          onAddPerson={addPerson}
          onAddRelationship={addRelationship}
          onDeleteRelationship={deleteRelationship}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* Edit person modal */}
      {editingPerson && (
        <EditPersonModal
          key={editingPerson.id}
          person={editingPerson}
          people={people}
          relationships={relationships}
          onUpdatePerson={updatePerson}
          onDeletePerson={deletePerson}
          onAddRelationship={addRelationship}
          onUpdateRelationship={updateRelationship}
          onDeleteRelationship={deleteRelationship}
          onClose={() => setEditingPerson(null)}
        />
      )}
    </div>
  );
}
