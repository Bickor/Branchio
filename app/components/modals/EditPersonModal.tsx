import React, { useState } from 'react';
import type { Person, Relationship, ModalTab, PersonFormData, RelFormData } from '@/app/types';
import { EMPTY_REL_FORM } from '@/app/constants';
import { getPersonRelationships } from '@/app/utils/treeHelpers';
import PersonModal from './PersonModal';
import PersonDetailsForm from './PersonDetailsForm';
import RelationshipForm from './RelationshipForm';
import RelationshipList from './RelationshipList';
import { Save, Trash2, ChevronRight } from 'lucide-react';

interface EditPersonModalProps {
  person: Person;
  people: Person[];
  relationships: Relationship[];
  onUpdatePerson: (personId: string, form: PersonFormData) => Promise<Person | null>;
  onDeletePerson: (personId: string) => Promise<void>;
  onAddRelationship: (personAId: string, form: RelFormData) => Promise<boolean>;
  onUpdateRelationship: (relId: string, personAId: string, form: RelFormData) => Promise<boolean>;
  onDeleteRelationship: (relId: string) => Promise<void>;
  onClose: () => void;
}

export default function EditPersonModal({
  person,
  people,
  relationships,
  onUpdatePerson,
  onDeletePerson,
  onAddRelationship,
  onUpdateRelationship,
  onDeleteRelationship,
  onClose,
}: EditPersonModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('details');
  const [detailsForm, setDetailsForm] = useState<PersonFormData>({
    name: person.name,
    birthYear: person.birthYear,
    deathYear: person.deathYear,
    notes: person.notes,
  });
  const [relForm, setRelForm] = useState<RelFormData>(EMPTY_REL_FORM);
  const [editingRelId, setEditingRelId] = useState<string | null>(null);
  const [currentPerson, setCurrentPerson] = useState<Person>(person);

  const personRels = getPersonRelationships(currentPerson.id, relationships);
  const otherPeople = people.filter(p => p.id !== currentPerson.id);

  const handleDetailsSubmit = async () => {
    const updated = await onUpdatePerson(currentPerson.id, detailsForm);
    if (updated) {
      setCurrentPerson(updated);
    }
  };

  const handleDeletePerson = async () => {
    if (!confirm(`Delete ${currentPerson.name}? Their relationships will also be removed.`)) {
      return;
    }
    await onDeletePerson(currentPerson.id);
    onClose();
  };

  const handleRelSubmit = async () => {
    let success: boolean;

    // When inverse, the selected person is the actor (personA) and the current person is the target (personB)
    const personAId = relForm.inverse ? relForm.personBId : currentPerson.id;
    const adjustedForm: RelFormData = relForm.inverse
      ? { ...relForm, personBId: currentPerson.id, inverse: false }
      : relForm;

    if (editingRelId) {
      success = await onUpdateRelationship(editingRelId, personAId, adjustedForm);
    } else {
      success = await onAddRelationship(personAId, adjustedForm);
    }
    if (success) {
      setRelForm(EMPTY_REL_FORM);
      setEditingRelId(null);
    }
  };

  const startEditRel = (rel: Relationship) => {
    // Determine if this relationship is stored with the current person as personA (normal)
    // or personB (inverse — current person is the child/target).
    const isPersonA = rel.personAId === currentPerson.id;
    const otherPersonId = isPersonA ? rel.personBId : rel.personAId;

    setRelForm({
      personBId: otherPersonId,
      type: rel.type,
      inverse: !isPersonA,
      year: rel.year,
      notes: rel.notes,
    });
    setEditingRelId(rel.id);
  };

  const handleDeleteRel = async (relId: string) => {
    await onDeleteRelationship(relId);
    if (editingRelId === relId) {
      setRelForm(EMPTY_REL_FORM);
      setEditingRelId(null);
    }
  };

  const cancelEditRel = () => {
    setRelForm(EMPTY_REL_FORM);
    setEditingRelId(null);
  };

  const footer =
    activeTab === 'details' ? (
      <div className="px-6 pb-4">
        <button
          onClick={() => setActiveTab('relationships')}
          className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
        >
          <span>Manage relationships</span>
          <ChevronRight size={16} />
        </button>
      </div>
    ) : undefined;

  return (
    <PersonModal
      title={currentPerson.name}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onClose={onClose}
      relCount={personRels.length}
      footer={footer}
    >
      {/* Details tab */}
      {activeTab === 'details' && (
        <div className="space-y-4">
          <PersonDetailsForm form={detailsForm} onChange={setDetailsForm} />

          <div className="flex gap-3 pt-1">
            <button
              onClick={handleDetailsSubmit}
              disabled={!detailsForm.name.trim()}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Save size={16} /> Save
            </button>
            <button
              onClick={handleDeletePerson}
              className="flex items-center gap-2 px-4 py-2 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition"
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      )}

      {/* Relationships tab */}
      {activeTab === 'relationships' && (
        <div className="space-y-4">
          <RelationshipList
            relationships={personRels}
            perspectivePersonId={currentPerson.id}
            people={people}
            editingRelId={editingRelId}
            onEdit={startEditRel}
            onDelete={handleDeleteRel}
          />

          <RelationshipForm
            form={relForm}
            onChange={setRelForm}
            onSubmit={handleRelSubmit}
            availablePeople={otherPeople}
            isEditing={!!editingRelId}
            onCancelEdit={cancelEditRel}
          />
        </div>
      )}
    </PersonModal>
  );
}
