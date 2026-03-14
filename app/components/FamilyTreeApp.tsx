'use client';

import React, { useState } from 'react';
import { Users, Plus, GitBranch, List } from 'lucide-react';
import type { Person } from '@/app/types';
import { useFamilyTree } from '@/app/hooks/useFamilyTree';
import { getRootPeople } from '@/app/utils/treeHelpers';
import PersonCard from './PersonCard';
import GraphView from './graph/GraphView';
import AddPersonModal from './modals/AddPersonModal';
import EditPersonModal from './modals/EditPersonModal';

export default function FamilyTreeApp() {
  const {
    people,
    relationships,
    addPerson,
    updatePerson,
    deletePerson,
    addRelationship,
    updateRelationship,
    deleteRelationship,
  } = useFamilyTree();

  const [viewMode, setViewMode] = useState<'list' | 'graph'>('graph');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);

  const roots = getRootPeople(people, relationships);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
      {/* Header */}
      <div className="px-6 pt-6 pb-3">
        <div className={`${viewMode === 'list' ? 'max-w-4xl' : ''} mx-auto`}>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="text-blue-600" size={32} />
                <h1 className="text-3xl font-bold text-gray-800">Family Tree</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('graph')}
                    className={`flex items-center gap-2 px-3 py-2 rounded transition ${
                      viewMode === 'graph'
                        ? 'bg-white shadow text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <GitBranch size={18} /> Graph
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-2 px-3 py-2 rounded transition ${
                      viewMode === 'list'
                        ? 'bg-white shadow text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <List size={18} /> List
                  </button>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  <Plus size={20} /> Add Person
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={`flex-1 px-6 pb-6 ${viewMode === 'list' ? '' : 'flex flex-col'}`}>
        <div className={`${viewMode === 'list' ? 'max-w-4xl mx-auto space-y-4' : 'flex-1 flex flex-col'}`}>
          {people.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center">
              <Users className="mx-auto text-gray-400 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Start Your Family Tree
              </h3>
              <p className="text-gray-500">
                Click &quot;Add Person&quot; to begin documenting your family history
              </p>
            </div>
          ) : viewMode === 'graph' ? (
            <GraphView
              people={people}
              relationships={relationships}
              onEditPerson={setEditingPerson}
            />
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
